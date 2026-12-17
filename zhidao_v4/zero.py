"""PROJECT ZERO, ядро (черновик 2026-12-17; тексты и правила — ZERO_*.md в корне репозитория).

Что делает ядро и чего нет:
- каждому участнику сезона скрытно и ровно назначается допуск (1 из 5) и метка-значок; метка нужна для
  ключа-фразы «две из трёх» (общение между детьми обязательно, но любой пары хватает);
- личные выборы хранятся по событию: ответ можно менять, пока итог не записан;
- общее решение считается по допускам, а не по головам (tally): один голос на допуск, минимум двое ответивших,
  меньше 40% допуска — половина голоса, меньше трёх допусков с голосом — нейтральный исход, ничью решают
  заранее записанные правила;
- итог записывается один раз и больше не меняется; индивидуальные ответы наружу не отдаются, видны только
  свой выбор и числа не меньше min_public_count.
Сюжетных текстов и ответов в базе нет: они лежат в zero_scenario.json вне статики. Записи — в BEGIN IMMEDIATE."""
from __future__ import annotations

import json
import random
from collections import Counter, defaultdict
from datetime import datetime
from functools import lru_cache
from pathlib import Path

from . import shop
from .cases import CaseError, authorize, can_manage
from .story import normalize

SCENARIO_PATH = Path(__file__).parent / "zero_scenario.json"
FACTIONS = ("agent", "engineer", "netrunner", "liaison", "observer")
HIDDEN_BLOCK = (2, 0, 1)  # какой из трёх блоков скрыт у держателя 0, 1, 2: пары покрывают все блоки


def utcnow() -> datetime:
    return shop.utcnow()


def iso(now: datetime) -> str:
    return now.isoformat()


@lru_cache(maxsize=1)
def scenario() -> dict:
    data = json.loads(SCENARIO_PATH.read_text(encoding="utf-8"))
    if set(data["factions"]) != set(FACTIONS):
        raise ValueError("zero_scenario.json: допуски должны быть ровно пять")
    if not 3 <= data["labels"] <= 20:
        raise ValueError("zero_scenario.json: меток от 3 до 20")
    for key in ("min_voters", "full_share_pct", "min_factions", "min_public_count"):
        if type(data.get(key)) is not int or data[key] < 1:
            raise ValueError(f"zero_scenario.json: {key} — целое от 1")
    for code, puzzle in data["puzzles"].items():
        if len(puzzle["blocks"]) != 3 or not puzzle["accept"]:
            raise ValueError(f"zero_scenario.json: ключ {code} — три блока и ответы")
        if not any(normalize(answer) == normalize(puzzle["accept"][0]) for answer in puzzle["accept"]):
            raise ValueError(f"zero_scenario.json: ключ {code} задан неверно")
    for code, event in data["events"].items():
        if event["kind"] not in ("personal", "vote"):
            raise ValueError(f"zero_scenario.json: событие {code} — personal или vote")
        for faction, options in event["options"].items():
            if faction != "all" and faction not in FACTIONS:
                raise ValueError(f"zero_scenario.json: у {code} неизвестный допуск {faction}")
            codes = [option["code"] for option in options]
            if len(codes) != len(set(codes)) or not codes:
                raise ValueError(f"zero_scenario.json: у {code} повтор или пустой список вариантов")
        if event["kind"] == "vote" and not any(
                option.get("axis") for options in event["options"].values() for option in options):
            raise ValueError(f"zero_scenario.json: у голосования {code} нет ни одной оси")
    return data


# --- календарь ----------------------------------------------------------------------------------

def campaign_day(conn, season, now: datetime | None = None) -> int:
    """День кампании: принудительный от режиссёра, иначе по календарю сценария (последняя дата не позже сегодня)."""
    row = conn.execute("SELECT forced_day FROM v4_zero_season WHERE season_id=?", (season["id"],)).fetchone()
    if row and row["forced_day"] is not None:
        return int(row["forced_day"])
    today = shop.shop_day(season, now or utcnow())
    day = 0
    for date_key, days in sorted(scenario()["calendar"].items()):
        if date_key <= today:
            day = max(days)
    return day


# --- назначение допуска и метки ---------------------------------------------------------------

def assign(conn, season_id: int, account_id: int, now: datetime | None = None):
    """Допуск и метка назначаются один раз: допуск — самый малочисленный, метка — самая пустая без такого допуска."""
    row = conn.execute("SELECT * FROM v4_zero_players WHERE season_id=? AND account_id=?",
                       (season_id, account_id)).fetchone()
    if row:
        return row
    rng = random.Random(f"zero:{season_id}:{account_id}")
    counts = Counter(r["faction"] for r in conn.execute(
        "SELECT faction FROM v4_zero_players WHERE season_id=?", (season_id,)))
    low = min(counts.get(f, 0) for f in FACTIONS)
    faction = rng.choice([f for f in FACTIONS if counts.get(f, 0) == low])
    labels = range(1, scenario()["labels"] + 1)
    per_label = Counter()
    factions_on_label = defaultdict(set)
    holders_on_label = defaultdict(set)
    for r in conn.execute("SELECT label, faction, holder FROM v4_zero_players WHERE season_id=?", (season_id,)):
        per_label[r["label"]] += 1
        factions_on_label[r["label"]].add(r["faction"])
        holders_on_label[r["label"]].add(r["holder"])
    least = min(per_label.get(label, 0) for label in labels)
    emptiest = [label for label in labels if per_label.get(label, 0) == least]
    fresh = [label for label in emptiest if faction not in factions_on_label[label]]
    label = rng.choice(fresh or emptiest)
    free = [h for h in range(3) if h not in holders_on_label[label]]
    holder = free[0] if free else per_label[label] % 3
    conn.execute(
        "INSERT INTO v4_zero_players(season_id, account_id, faction, label, holder, assigned_at) VALUES (?,?,?,?,?,?)",
        (season_id, account_id, faction, label, holder, iso(now or utcnow())))
    return conn.execute("SELECT * FROM v4_zero_players WHERE season_id=? AND account_id=?",
                        (season_id, account_id)).fetchone()


# --- общее решение по допускам --------------------------------------------------------------------

def tally(votes: dict[str, list[str]], sizes: dict[str, int], *, min_voters: int, full_share_pct: int,
          min_factions: int) -> dict:
    """Чистая функция. votes — допуск → список осей (по одному на ответившего); sizes — численность допусков.

    Один допуск — один голос. Допуск голосует, если ответили не меньше min_voters; самый частый ответ
    берётся, ничья внутри допуска — воздержание; если ответило меньше full_share_pct допуска, голос
    весит половину. Меньше min_factions голосующих допусков — нейтральный исход."""
    weights: Counter = Counter()
    detail = {}
    for faction, axes in votes.items():
        if len(axes) < min_voters:
            detail[faction] = {"answered": len(axes), "voted": None}
            continue
        ranked = Counter(axes).most_common()
        if len(ranked) > 1 and ranked[0][1] == ranked[1][1]:
            detail[faction] = {"answered": len(axes), "voted": None, "split": True}
            continue
        full = len(axes) * 100 >= full_share_pct * max(1, sizes.get(faction, 0))
        weight = 1.0 if full else 0.5
        weights[ranked[0][0]] += weight
        detail[faction] = {"answered": len(axes), "voted": ranked[0][0], "weight": weight}
    voting = sum(1 for d in detail.values() if d.get("voted"))
    return {"weights": dict(weights), "voting_factions": voting, "neutral": voting < min_factions, "detail": detail}


def _top(weights: dict[str, float]) -> list[str]:
    if not weights:
        return []
    best = max(weights.values())
    return sorted(code for code, w in weights.items() if w == best)


def decide(event: dict, outcome: dict, flags: set[str], results: dict[str, str]) -> str:
    """Итог события: нейтральный, победитель по весу или ничья по правилам tie_break, иначе «mixed»."""
    if outcome["neutral"]:
        return event.get("neutral_result", "neutral")
    leaders = _top(outcome["weights"])
    if len(leaders) == 1:
        return leaders[0]
    for rule in event.get("tie_break", []):
        if "if_flag" in rule and rule["if_flag"] not in flags:
            continue
        if "by_result" in rule:
            prefer = rule["prefer"].get(results.get(rule["by_result"], ""), [])
        else:
            prefer = rule["prefer"]
        for candidate in prefer:
            if candidate in leaders:
                return candidate
    return "mixed"


# --- события и ответы -------------------------------------------------------------------------------

def event_options(event: dict, faction: str) -> list[dict]:
    options = event["options"]
    return options.get(faction) or options.get("all") or []


def _sizes(conn, season_id: int) -> dict[str, int]:
    return dict(Counter(r["faction"] for r in conn.execute(
        "SELECT faction FROM v4_zero_players WHERE season_id=?", (season_id,))))


def _results(conn, season_id: int) -> dict[str, str]:
    return {r["event_code"]: r["result"] for r in conn.execute(
        "SELECT event_code, result FROM v4_zero_results WHERE season_id=?", (season_id,))}


def compute(conn, season_id: int, code: str) -> tuple[dict, str]:
    """Расчёт итога события по ответам сейчас (ничего не пишет)."""
    event = scenario()["events"][code]
    config = scenario()
    players = {r["account_id"]: r["faction"] for r in conn.execute(
        "SELECT account_id, faction FROM v4_zero_players WHERE season_id=?", (season_id,))}
    votes: dict[str, list[str]] = defaultdict(list)
    flags: set[str] = set()
    for row in conn.execute("SELECT account_id, option_code FROM v4_zero_answers WHERE season_id=? AND event_code=?",
                            (season_id, code)):
        faction = players.get(row["account_id"])
        if faction is None:
            continue
        option = next((o for o in event_options(event, faction) if o["code"] == row["option_code"]), None)
        if option is None:
            continue
        if option.get("flag"):
            flags.add(option["flag"])
        if option.get("axis"):
            votes[faction].append(option["axis"])
    outcome = tally(votes, _sizes(conn, season_id), min_voters=config["min_voters"],
                    full_share_pct=config["full_share_pct"], min_factions=config["min_factions"])
    return outcome, decide(event, outcome, flags, _results(conn, season_id))


def resolve(conn, season_id: int, code: str, now: datetime | None = None) -> str:
    """Записывает итог голосования один раз; повторный вызов возвращает уже записанный."""
    existing = conn.execute("SELECT result FROM v4_zero_results WHERE season_id=? AND event_code=?",
                            (season_id, code)).fetchone()
    if existing:
        return existing["result"]
    outcome, result = compute(conn, season_id, code)
    conn.execute("INSERT INTO v4_zero_results(season_id, event_code, result, detail_json, resolved_at) VALUES (?,?,?,?,?)",
                 (season_id, code, result, json.dumps(outcome, ensure_ascii=False), iso(now or utcnow())))
    return result


def resolve_due(conn, season, day: int, now: datetime | None = None) -> None:
    """Голосование закрывается, когда день кампании ушёл дальше дня события."""
    for code, event in scenario()["events"].items():
        if event["kind"] == "vote" and event["day"] < day:
            resolve(conn, season["id"], code, now)


def answer(conn, account_id: int, season_id: int, code: str, option: str, now: datetime | None = None) -> dict:
    season = authorize(conn, account_id, season_id, write=True)
    events = scenario()["events"]
    if code not in events:
        raise CaseError("Такого события нет.", 404)
    event = events[code]
    day = campaign_day(conn, season, now)
    if event["day"] > day:
        raise CaseError("Это событие ещё не наступило.", 409)
    resolve_due(conn, season, day, now)
    player = assign(conn, season_id, account_id, now)
    if conn.execute("SELECT 1 FROM v4_zero_results WHERE season_id=? AND event_code=?", (season_id, code)).fetchone():
        # Не исключение: итог только что мог быть записан этой же транзакцией, и откат стёр бы его.
        return {"event": code, "closed": True}
    if not any(o["code"] == option for o in event_options(event, player["faction"])):
        raise CaseError("Такого варианта нет.", 400)
    conn.execute(
        """INSERT INTO v4_zero_answers(season_id, account_id, event_code, option_code, answered_at) VALUES (?,?,?,?,?)
           ON CONFLICT(season_id, account_id, event_code) DO UPDATE SET option_code=excluded.option_code,
           answered_at=excluded.answered_at""",
        (season_id, account_id, code, option, iso(now or utcnow())))
    return {"event": code, "option": option}


# --- ключ-фраза --------------------------------------------------------------------------------------------

def puzzle_view(player, puzzle: dict, solved: bool) -> dict:
    hidden = HIDDEN_BLOCK[player["holder"]]
    blocks = [None if index == hidden else dict(block) for index, block in enumerate(puzzle["blocks"])]
    return {"label": player["label"], "blocks": blocks, "solved": solved,
            "find_hint_ru": "Спроси вслух: у кого такой же значок?"}


def solve(conn, account_id: int, season_id: int, code: str, phrase: str, now: datetime | None = None) -> dict:
    season = authorize(conn, account_id, season_id, write=True)
    puzzle = scenario()["puzzles"].get(code)
    if puzzle is None:
        raise CaseError("Такого ключа нет.", 404)
    if puzzle["day"] > campaign_day(conn, season, now):
        raise CaseError("Этот ключ ещё не появился.", 409)
    assign(conn, season_id, account_id, now)
    if normalize(phrase) not in {normalize(answer_) for answer_ in puzzle["accept"]}:
        return {"solved": False}
    conn.execute("INSERT OR IGNORE INTO v4_zero_solved(season_id, account_id, puzzle_code, solved_at) VALUES (?,?,?,?)",
                 (season_id, account_id, code, iso(now or utcnow())))
    return {"solved": True}


def hint(conn, account_id: int, season_id: int, code: str, now: datetime | None = None) -> dict:
    """Запасной вход: после дня ключа или по кнопке режиссёра Сяочжи показывает скрытый блок. Ничего не ухудшает."""
    season = authorize(conn, account_id, season_id, write=True)
    puzzle = scenario()["puzzles"].get(code)
    if puzzle is None:
        raise CaseError("Такого ключа нет.", 404)
    flag = conn.execute("SELECT hints_open FROM v4_zero_season WHERE season_id=?", (season_id,)).fetchone()
    if not (flag and flag["hints_open"]) and campaign_day(conn, season, now) <= puzzle["day"]:
        raise CaseError("Подсказка появится вечером.", 409)
    player = assign(conn, season_id, account_id, now)
    return {"block": puzzle["blocks"][HIDDEN_BLOCK[player["holder"]]]}


# --- сводка для участника -----------------------------------------------------------------------------------

def view(conn, account_id: int, season_id: int, now: datetime | None = None) -> dict:
    season = authorize(conn, account_id, season_id)
    data = scenario()
    day = campaign_day(conn, season, now)
    player = assign(conn, season_id, account_id, now)
    resolve_due(conn, season, day, now)
    results = _results(conn, season_id)
    mine = {r["event_code"]: r["option_code"] for r in conn.execute(
        "SELECT event_code, option_code FROM v4_zero_answers WHERE season_id=? AND account_id=?", (season_id, account_id))}
    solved = {r["puzzle_code"] for r in conn.execute(
        "SELECT puzzle_code FROM v4_zero_solved WHERE season_id=? AND account_id=?", (season_id, account_id))}
    faction = data["factions"][player["faction"]]
    events = []
    for code, event in data["events"].items():
        if event["day"] > day:
            continue
        item = {"code": code, "day": event["day"], "kind": event["kind"], "title_ru": event["title_ru"],
                "options": [{"code": o["code"], "label_ru": o["label_ru"]} for o in event_options(event, player["faction"])],
                "my_option": mine.get(code), "closed": code in results}
        if code in results:
            item["result"] = results[code]
        events.append(item)
    puzzles = {code: puzzle_view(player, puzzle, code in solved)
               for code, puzzle in data["puzzles"].items() if puzzle["day"] <= day}
    body = {"season_id": season_id, "day": day,
            "faction": {"code": player["faction"], "name_ru": faction["name_ru"], "icon": faction["icon"]},
            "events": events, "puzzles": puzzles}
    key_result = results.get("d11_key")
    if key_result and day >= 12:
        body["cause"] = data["causes"].get(key_result, "c4_plan")
    return body


# --- режиссёр ----------------------------------------------------------------------------------------------

def director_view(conn, account_id: int, season_id: int, now: datetime | None = None) -> dict:
    season = authorize(conn, account_id, season_id, manage=True)
    data = scenario()
    sizes = _sizes(conn, season_id)
    results = _results(conn, season_id)
    flag = conn.execute("SELECT forced_day, hints_open FROM v4_zero_season WHERE season_id=?", (season_id,)).fetchone()
    solved = Counter(r["puzzle_code"] for r in conn.execute(
        "SELECT puzzle_code FROM v4_zero_solved WHERE season_id=?", (season_id,)))
    events = []
    for code, event in data["events"].items():
        answered = Counter()
        for r in conn.execute(
                """SELECT p.faction FROM v4_zero_answers a JOIN v4_zero_players p
                   ON p.season_id=a.season_id AND p.account_id=a.account_id
                   WHERE a.season_id=? AND a.event_code=?""", (season_id, code)):
            answered[r["faction"]] += 1
        item = {"code": code, "day": event["day"], "kind": event["kind"], "answered": dict(answered),
                "closed": code in results, "result": results.get(code)}
        if event["kind"] == "vote" and code not in results:
            outcome, provisional = compute(conn, season_id, code)
            item["provisional"] = {"result": provisional, "voting_factions": outcome["voting_factions"],
                                   "neutral": outcome["neutral"], "weights": outcome["weights"]}
        events.append(item)
    return {"day": campaign_day(conn, season, now), "forced_day": flag["forced_day"] if flag else None,
            "hints_open": bool(flag["hints_open"]) if flag else False, "players": sizes,
            "keys_solved": dict(solved), "events": events}


def _season_row(conn, season_id: int, now: datetime):
    conn.execute("INSERT OR IGNORE INTO v4_zero_season(season_id, forced_day, hints_open, updated_at) VALUES (?,NULL,0,?)",
                 (season_id, iso(now)))


def director_set_day(conn, account_id: int, season_id: int, day: int | None, now: datetime | None = None) -> dict:
    authorize(conn, account_id, season_id, manage=True, write=True)
    now = now or utcnow()
    _season_row(conn, season_id, now)
    conn.execute("UPDATE v4_zero_season SET forced_day=?, updated_at=? WHERE season_id=?", (day, iso(now), season_id))
    return {"forced_day": day}


def director_hints(conn, account_id: int, season_id: int, open_: bool, now: datetime | None = None) -> dict:
    authorize(conn, account_id, season_id, manage=True, write=True)
    now = now or utcnow()
    _season_row(conn, season_id, now)
    conn.execute("UPDATE v4_zero_season SET hints_open=?, updated_at=? WHERE season_id=?",
                 (1 if open_ else 0, iso(now), season_id))
    return {"hints_open": open_}


def director_resolve(conn, account_id: int, season_id: int, code: str, now: datetime | None = None) -> dict:
    authorize(conn, account_id, season_id, manage=True, write=True)
    event = scenario()["events"].get(code)
    if event is None or event["kind"] != "vote":
        raise CaseError("Это не голосование.", 404)
    return {"event": code, "result": resolve(conn, season_id, code, now)}

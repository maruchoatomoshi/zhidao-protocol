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
    for memory in data.get("memories", []):
        if memory["hero"] not in data["senders"] or not memory["lines"] or len(memory["reactions"]) != 2 \
                or any(line["who"] not in data["senders"] for line in memory["lines"]) \
                or sorted(i for p in memory["panels"] for i in p["lines"]) != list(range(len(memory["lines"]))):
            raise ValueError(f"zero_scenario.json: воспоминание {memory['code']} описано неверно")
    if not 3 <= data["labels"] <= 20:
        raise ValueError("zero_scenario.json: меток от 3 до 20")
    for key in ("min_voters", "full_share_pct", "min_factions", "min_public_count"):
        if type(data.get(key)) is not int or data[key] < 1:
            raise ValueError(f"zero_scenario.json: {key} — целое от 1")
    for code, puzzle in data["puzzles"].items():
        if len(puzzle["blocks"]) != 3:
            raise ValueError(f"zero_scenario.json: ключ {code} — три блока")
        if "solve_by" in puzzle:
            target = data["events"].get(puzzle["solve_by"]["event"])
            if not target or not any(o["code"] == puzzle["solve_by"]["option"] for opts in target["options"].values()
                                     for o in opts):
                raise ValueError(f"zero_scenario.json: ключ {code} решается несуществующим ответом")
        elif not puzzle.get("accept") or not any(
                normalize(answer) == normalize(puzzle["accept"][0]) for answer in puzzle["accept"]):
            raise ValueError(f"zero_scenario.json: ключ {code} задан неверно")
    days = {day for values in data["calendar"].values() for day in values}
    if days != set(range(1, 19)):
        raise ValueError("zero_scenario.json: календарь должен покрыть дни 1–18 ровно по разу")
    for code, event in data["events"].items():
        if event["kind"] not in ("personal", "vote", "poll"):
            raise ValueError(f"zero_scenario.json: событие {code} — personal, vote или poll")
        for faction, options in event["options"].items():
            if faction != "all" and faction not in FACTIONS:
                raise ValueError(f"zero_scenario.json: у {code} неизвестный допуск {faction}")
            codes = [option["code"] for option in options]
            if len(codes) != len(set(codes)) or not codes:
                raise ValueError(f"zero_scenario.json: у {code} повтор или пустой список вариантов")
        if event["kind"] == "vote" and not any(
                option.get("axis") for options in event["options"].values() for option in options):
            raise ValueError(f"zero_scenario.json: у голосования {code} нет ни одной оси")
    for code, decision in data["decisions"].items():
        advice = data["events"].get(decision["advice"])
        if not advice or advice["kind"] != "vote" or decision["default"] not in decision["values"]:
            raise ValueError(f"zero_scenario.json: решение {code} задано неверно")
    return data


def option_flags(option: dict) -> list[str]:
    flag = option.get("flag")
    if not flag:
        return []
    return [flag] if isinstance(flag, str) else list(flag)


# --- календарь ----------------------------------------------------------------------------------

def slot_of(day: int) -> float:
    """Номер календарной даты, на которую приходится день кампании (дни 6+7 и др. делят одну дату)."""
    for index, (_, days) in enumerate(sorted(scenario()["calendar"].items())):
        if day in days:
            return index
    return -1


def clock(conn, season, now: datetime | None = None) -> tuple[int, float]:
    """(день кампании, слот). Слот — индекс даты; после последней даты +0.5, чтобы всё последнее считалось прошедшим.

    Режиссёр может принудительно поставить день: тогда слот берётся по этому дню."""
    row = conn.execute("SELECT forced_day FROM v4_zero_season WHERE season_id=?", (season["id"],)).fetchone()
    if row and row["forced_day"] is not None:
        return int(row["forced_day"]), slot_of(int(row["forced_day"]))
    today = shop.shop_day(season, now or utcnow())
    day, slot = 0, -1.0
    for index, (date_key, days) in enumerate(sorted(scenario()["calendar"].items())):
        if date_key <= today:
            day, slot = max(days), index + (0.5 if date_key < today else 0)
    return day, slot


def campaign_day(conn, season, now: datetime | None = None) -> int:
    """День кампании: принудительный от режиссёра, иначе по календарю сценария (последняя дата не позже сегодня)."""
    return clock(conn, season, now)[0]


def is_past(conn, season, day: int, now: datetime | None = None, hour: int | None = None) -> bool:
    """Прошла ли дата дня `day`; с `hour` — наступил ли в эту дату вечерний срок (до 07:00 ещё тот же игровой день)."""
    now = now or utcnow()
    _, current = clock(conn, season, now)
    target = slot_of(day)
    if current > target:
        return True
    if current == target and hour is not None:
        local_hour = now.astimezone(shop._zone(season)).hour
        return local_hour >= hour or local_hour < 7
    return False


# --- назначение допуска и метки ---------------------------------------------------------------

SMALL_SEASON = 20       # меньше участников: «малая смена» (тестовый сезон, репетиция), правила масштабируются


def small_size(conn, season_id: int) -> int | None:
    """Число участников сезона без вожатых, если смена малая (< SMALL_SEASON); для обычной смены None.
    Считается по членствам, а не по тем, кто уже открыл игру: размер не прыгает в течение кампании."""
    n = conn.execute(
        """SELECT COUNT(*) FROM v4_season_memberships m WHERE m.season_id=? AND m.status IN ('active','completed')
           AND NOT EXISTS (SELECT 1 FROM v4_role_assignments r WHERE r.account_id=m.account_id
               AND r.role_code IN ('operator','architect','system_admin') AND r.revoked_at IS NULL
               AND (r.season_id IS NULL OR r.season_id=m.season_id))""", (season_id,)).fetchone()[0]
    return n if 0 < n < SMALL_SEASON else None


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
    small = small_size(conn, season_id)
    # В малой смене метка — это тройка: меток ровно столько, сколько троек, иначе ключ и история встречей не решаются.
    labels = range(1, (max(1, small // 3) if small else scenario()["labels"]) + 1)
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


# --- события, следы и ответы ------------------------------------------------------------------------

def event_options(event: dict, faction: str) -> list[dict]:
    options = event["options"]
    return options.get(faction) or options.get("all") or []


def _option(event: dict, faction: str, code: str) -> dict | None:
    return next((o for o in event_options(event, faction) if o["code"] == code), None)


def _players(conn, season_id: int) -> dict[int, dict]:
    return {r["account_id"]: dict(r) for r in conn.execute("SELECT * FROM v4_zero_players WHERE season_id=?", (season_id,))}


def _sizes(conn, season_id: int) -> dict[str, int]:
    return dict(Counter(r["faction"] for r in conn.execute(
        "SELECT faction FROM v4_zero_players WHERE season_id=?", (season_id,))))


def _results(conn, season_id: int) -> dict[str, str]:
    results = {r["event_code"]: r["result"] for r in conn.execute(
        "SELECT event_code, result FROM v4_zero_results WHERE season_id=?", (season_id,))}
    if "d11_key" in results:
        results["_cause"] = scenario()["causes"].get(results["d11_key"], "c4_plan")
    return results


def all_traces(conn, season_id: int) -> dict[int, set[str]]:
    """Личные следы всех игроков: флаги выбранных вариантов и решённые ключи. Ничего не пишет."""
    events = scenario()["events"]
    players = _players(conn, season_id)
    traces: dict[int, set[str]] = {account_id: set() for account_id in players}
    for row in conn.execute("SELECT account_id, event_code, option_code FROM v4_zero_answers WHERE season_id=?",
                            (season_id,)):
        player = players.get(row["account_id"])
        event = events.get(row["event_code"])
        if player is None or event is None:
            continue
        option = _option(event, player["faction"], row["option_code"])
        if option is not None:
            traces[row["account_id"]].update(option_flags(option))
    for row in conn.execute("SELECT account_id, puzzle_code FROM v4_zero_solved WHERE season_id=?", (season_id,)):
        if row["account_id"] in traces:
            traces[row["account_id"]].add("solved:" + row["puzzle_code"])
    return traces


MEMORY_PREFIX = "memory:"


def memory_react(conn, account_id: int, season_id: int, code: str, reaction: str,
                 now: datetime | None = None) -> dict:
    """Сцена-воспоминание героя: ребёнок выбрал реакцию. Первая реакция остаётся, повтор безвреден. Голоса,
    итоги и печати это не трогает: запись лежит под ключом memory:<код>, которого нет среди событий сценария."""
    season = authorize(conn, account_id, season_id, write=True)
    item = next((m for m in scenario()["memories"] if m["code"] == code), None)
    if item is None:
        raise CaseError("Такого воспоминания нет.", 404)
    if not _memory_open(item, campaign_day(conn, season, now), _results(conn, season_id)):
        raise CaseError("Это воспоминание ещё не открылось.", 409)
    chosen = next((r for r in item["reactions"] if r["code"] == reaction), None)
    if chosen is None:
        raise CaseError("Такой реакции нет.", 400)
    assign(conn, season_id, account_id, now)
    conn.execute(
        """INSERT INTO v4_zero_answers(season_id, account_id, event_code, option_code, answered_at) VALUES (?,?,?,?,?)
           ON CONFLICT(season_id, account_id, event_code) DO NOTHING""",
        (season_id, account_id, MEMORY_PREFIX + code, reaction, iso(now or utcnow())))
    mine = conn.execute("SELECT option_code FROM v4_zero_answers WHERE season_id=? AND account_id=? AND event_code=?",
                        (season_id, account_id, MEMORY_PREFIX + code)).fetchone()["option_code"]
    return {"code": code, "reaction": mine,
            "reply_ru": next(r["reply_ru"] for r in item["reactions"] if r["code"] == mine)}


def _memory_open(memory: dict, day: int, results: dict[str, str]) -> bool:
    """Сцена открыта с своего дня; у сцен «по итогу» (when) ещё и итог должен совпасть: причина BLACKOUT, решения героев."""
    return memory["day"] <= day and all(results.get(k) == v for k, v in memory.get("when", {}).items())


def memories_view(conn, season_id: int, account_id: int, day: int) -> list[dict]:
    mine = {r["event_code"][len(MEMORY_PREFIX):]: r["option_code"] for r in conn.execute(
        "SELECT event_code, option_code FROM v4_zero_answers WHERE season_id=? AND account_id=? AND event_code LIKE ?",
        (season_id, account_id, MEMORY_PREFIX + "%"))}
    out = []
    results = _results(conn, season_id)
    for m in scenario()["memories"]:
        if not _memory_open(m, day, results):
            continue
        item = {k: m[k] for k in ("code", "day", "hero", "title_ru", "lines", "panels")}
        item["reactions"] = [{"code": r["code"], "label_ru": r["label_ru"]} for r in m["reactions"]]
        reaction = mine.get(m["code"])
        if reaction:
            item["my_reaction"] = reaction
            item["reply_ru"] = next((r["reply_ru"] for r in m["reactions"] if r["code"] == reaction), None)
        out.append(item)
    return out


def _memory_answers(conn, season_id: int, account_id: int) -> list[tuple[dict, dict, str]]:
    """Ответы ребёнка в сценах: (сцена, выбранная реакция, когда), в порядке ответов."""
    found = {m["code"]: m for m in scenario()["memories"]}
    out = []
    for row in conn.execute(
            "SELECT event_code, option_code, answered_at FROM v4_zero_answers WHERE season_id=? AND account_id=?"
            " AND event_code LIKE ? ORDER BY answered_at, event_code", (season_id, account_id, MEMORY_PREFIX + "%")):
        memory = found.get(row["event_code"][len(MEMORY_PREFIX):])
        chosen = next((r for r in memory["reactions"] if r["code"] == row["option_code"]), None) if memory else None
        if chosen:
            out.append((memory, chosen, row["answered_at"]))
    return out


def followups_view(conn, season, account_id: int, day: int) -> list[dict]:
    """Строка героя в ответ на реакцию: приходит на следующий день сюжета после ответа."""
    row = conn.execute("SELECT forced_day FROM v4_zero_season WHERE season_id=?", (season["id"],)).fetchone()
    forced = bool(row and row["forced_day"] is not None)
    out = []
    for memory, chosen, answered_at in _memory_answers(conn, season["id"], account_id):
        # режиссёр выставил день вручную: «день ответа» неизвестен, считаем от дня сцены
        said = memory["day"] if forced else campaign_day(conn, season, datetime.fromisoformat(answered_at))
        if day > said:
            out.append({"code": memory["code"], "hero": memory["hero"], "day": said + 1, "ru": chosen["next_ru"]})
    return out


def farewell(conn, season_id: int, account_id: int, ending: str) -> dict:
    """Прощальное письмо: пишет герой, которому отвечали чаще всего (при равенстве — последнему)."""
    data = scenario()
    answers = _memory_answers(conn, season_id, account_id)
    hero, chosen = data["farewell"]["default"], None
    if answers:
        count: dict[str, int] = {}
        last: dict[str, int] = {}
        for index, (memory, _, _) in enumerate(answers):
            count[memory["hero"]] = count.get(memory["hero"], 0) + 1
            last[memory["hero"]] = index
        hero = max(count, key=lambda name: (count[name], last[name]))
        chosen = answers[last[hero]][1]
    letter = data["farewell"]["heroes"][hero]
    body = {"hero": hero, "speaker_ru": data["senders"][hero]}
    if chosen is None:
        return {**body, "parts": [letter["silent"]["ru"]], **{k: letter["silent"][k] for k in ("zh", "pinyin", "tail")}}
    if ending == "reboot" and "reboot" in letter:
        parts = [letter["reboot"]]
    else:
        parts = [letter["start"], letter["quotes"][chosen["code"]], letter["end"]]
    return {**body, "parts": [p for p in parts if p], **{k: letter[k] for k in ("zh", "pinyin", "tail")}}


def traces_of(conn, season_id: int, account_id: int) -> set[str]:
    return all_traces(conn, season_id).get(account_id, set())


def _visible(event: dict, faction: str, traces: set[str]) -> bool:
    return bool(event_options(event, faction)) and (not event.get("requires") or event["requires"] in traces)


def compute(conn, season_id: int, code: str) -> tuple[dict, str]:
    """Расчёт итога события по ответам сейчас (ничего не пишет). vote — по допускам, poll — по головам."""
    event = scenario()["events"][code]
    config = scenario()
    players = _players(conn, season_id)
    answers = [(players[r["account_id"]]["faction"], r["option_code"]) for r in conn.execute(
        "SELECT account_id, option_code FROM v4_zero_answers WHERE season_id=? AND event_code=?", (season_id, code))
        if r["account_id"] in players]
    if event["kind"] == "poll":
        counts = Counter(option for faction, option in answers if _option(event, faction, option))
        order = [o["code"] for o in event_options(event, "all")]
        best = max(counts.values(), default=0)
        leader = next((c for c in order if counts.get(c) == best), None)
        small = small_size(conn, season_id)
        need = max(2, -(-small // 3)) if small else event.get("min_count", config["min_public_count"])
        result = leader if best >= need else event.get("neutral_result", "none")
        return {"counts": dict(counts)}, result
    votes: dict[str, list[str]] = defaultdict(list)
    flags: set[str] = set()
    for faction, option_code in answers:
        option = _option(event, faction, option_code)
        if option is None:
            continue
        flags.update(option_flags(option))
        if option.get("axis"):
            votes[faction].append(option["axis"])
    small = small_size(conn, season_id)
    if small:
        # Малая смена: допусков по 1–2 человека, «один допуск — один голос» ничего не набирает. Каждый ответ — отдельный голос.
        flat = {f"{faction}#{i}": [axis] for faction, axes in votes.items() for i, axis in enumerate(axes)}
        outcome = tally(flat, {key: 1 for key in flat}, min_voters=1, full_share_pct=config["full_share_pct"],
                        min_factions=max(2, -(-small * 3 // 10)))
    else:
        outcome = tally(votes, _sizes(conn, season_id), min_voters=event.get("min_voters", config["min_voters"]),
                        full_share_pct=config["full_share_pct"], min_factions=config["min_factions"])
    return outcome, decide(event, outcome, flags, _results(conn, season_id))


def _write_result(conn, season_id: int, code: str, result: str, detail: dict, now: datetime | None) -> None:
    conn.execute("INSERT INTO v4_zero_results(season_id, event_code, result, detail_json, resolved_at) VALUES (?,?,?,?,?)",
                 (season_id, code, result, json.dumps(detail, ensure_ascii=False), iso(now or utcnow())))


def resolve(conn, season_id: int, code: str, now: datetime | None = None) -> str:
    """Записывает итог голосования один раз; повторный вызов возвращает уже записанный."""
    existing = conn.execute("SELECT result FROM v4_zero_results WHERE season_id=? AND event_code=?",
                            (season_id, code)).fetchone()
    if existing:
        return existing["result"]
    outcome, result = compute(conn, season_id, code)
    _write_result(conn, season_id, code, result, outcome, now)
    return result


def _decide_now(conn, season_id: int, code: str, value: str | None, now: datetime | None,
                actor: int | None = None) -> str:
    """Решение героя: кнопкой (value) или по совету смены. По сроку совет закрывается тоже; кнопкой, раньше
    срока, совет остаётся открытым: поздние голоса детей не теряются (в решение идёт его текущий итог)."""
    decision = scenario()["decisions"][code]
    if value is None:
        advice = resolve(conn, season_id, decision["advice"], now)
        by, value = "advice", advice if advice in decision["values"] else decision["default"]
    else:
        advice = _results(conn, season_id).get(decision["advice"]) or compute(conn, season_id, decision["advice"])[1]
        by = "staff"
    detail = {"by": by, "advice": advice}
    if actor is not None:
        detail["actor_account_id"] = actor
    _write_result(conn, season_id, code, value, detail, now)
    if actor is not None:
        conn.execute(
            """INSERT INTO v4_audit_log(actor_account_id, season_id, action, entity_type, entity_id, after_json)
               VALUES (?, ?, 'zero.decide', 'season', ?, ?)""",
            (actor, season_id, str(season_id), json.dumps({"decision": code, "value": value}, ensure_ascii=False)))
    return value


def resolve_due(conn, season, day: int, now: datetime | None = None) -> None:
    """Голосование закрывается, когда прошла его дата (или наступил его вечерний срок); решение героя без нажатия
    к 21:00 принимается по совету смены."""
    data = scenario()
    forced = conn.execute("SELECT forced_day FROM v4_zero_season WHERE season_id=?", (season["id"],)).fetchone()
    if forced and forced["forced_day"] is not None:
        return          # репетиция: ручной день ничего не закрывает сам, иначе возврат к календарю не откатит итоги
    results = _results(conn, season["id"])
    for code, event in data["events"].items():
        if event["kind"] in ("vote", "poll") and code not in results and is_past(
                conn, season, event["day"], now, event.get("closes_hour")):
            resolve(conn, season["id"], code, now)
    for code, decision in data["decisions"].items():
        if code not in results and is_past(conn, season, decision["day"], now, decision["deadline_hour"]):
            _decide_now(conn, season["id"], code, None, now)


def _event_open(conn, season, event: dict, day: int, now: datetime | None) -> bool:
    """Событие с `open_hour` приходит вечером своей даты, а не утром вместе с остальными."""
    hour = event.get("open_hour")
    if hour is None or event["day"] < day:
        return True
    return is_past(conn, season, event["day"], now, hour)


def _personal_closed(conn, season, event: dict, now: datetime | None) -> bool:
    return is_past(conn, season, event.get("closes_day", event["day"]), now)


def _check_switch(conn, season, season_id: int, account_id: int, event: dict, target: str, now: datetime | None) -> None:
    """Смена допуска необратима и меняет вес детей в голосованиях, поэтому у неё три замка.
    1) Календарь настоящий, а не режиссёрский: после даты задания допуск не меняется, даже если режиссёр вернул день назад.
    2) Нельзя менять, если ребёнок уже отвечал на задания более поздних дат: его следы пересчитались бы под новый допуск.
    3) В новый допуск пускают, пока он не вырос выше ceil(N/5)+2: иначе смена всех в один допуск ломает голосования."""
    date_key = next((d for d, days in sorted(scenario()["calendar"].items()) if event["day"] in days), None)
    if date_key and shop.shop_day(season, now or utcnow()) > date_key:
        raise CaseError("Допуск уже нельзя сменить: дата выбора прошла.", 409)
    events = scenario()["events"]
    later = [r["event_code"] for r in conn.execute(
        "SELECT event_code FROM v4_zero_answers WHERE season_id=? AND account_id=?", (season_id, account_id))
        if r["event_code"] in events and events[r["event_code"]]["day"] > event["day"]]
    if later:
        raise CaseError("Допуск уже нельзя сменить: ты ответил на задания следующих дней.", 409)
    sizes = _sizes(conn, season_id)
    cap = -(-sum(sizes.values()) // len(FACTIONS)) + 2
    if sizes.get(target, 0) + 1 > cap:
        raise CaseError("В этот допуск пока нет места. Выбери другой.", 409)


def answer(conn, account_id: int, season_id: int, code: str, option: str, now: datetime | None = None) -> dict:
    season = authorize(conn, account_id, season_id, write=True)
    events = scenario()["events"]
    if code not in events:
        raise CaseError("Такого события нет.", 404)
    event = events[code]
    day = campaign_day(conn, season, now)
    if event["day"] > day or not _event_open(conn, season, event, day, now):
        raise CaseError("Это событие ещё не наступило.", 409)
    resolve_due(conn, season, day, now)
    player = assign(conn, season_id, account_id, now)
    # Закрытое — не исключение: итог только что мог быть записан этой же транзакцией, и откат стёр бы его.
    if event["kind"] == "personal":
        if _personal_closed(conn, season, event, now):
            return {"event": code, "closed": True}
    elif conn.execute("SELECT 1 FROM v4_zero_results WHERE season_id=? AND event_code=?", (season_id, code)).fetchone():
        return {"event": code, "closed": True}
    if not _visible(event, player["faction"], traces_of(conn, season_id, account_id)):
        raise CaseError("Это событие не для тебя.", 404)
    chosen = _option(event, player["faction"], option)
    if chosen is None:
        raise CaseError("Такого варианта нет.", 400)
    if event.get("effect") == "switch_faction":
        before = conn.execute("SELECT option_code FROM v4_zero_answers WHERE season_id=? AND account_id=? AND event_code=?",
                              (season_id, account_id, code)).fetchone()
        if before and before["option_code"] in FACTIONS:
            return {"event": code, "closed": True}          # допуск меняется один раз
        if option in FACTIONS and option != player["faction"]:
            _check_switch(conn, season, season_id, account_id, event, option, now)
        if option == player["faction"]:
            option = "stay"
        elif option in FACTIONS:
            conn.execute("UPDATE v4_zero_players SET faction=? WHERE season_id=? AND account_id=?",
                         (option, season_id, account_id))
    conn.execute(
        """INSERT INTO v4_zero_answers(season_id, account_id, event_code, option_code, answered_at) VALUES (?,?,?,?,?)
           ON CONFLICT(season_id, account_id, event_code) DO UPDATE SET option_code=excluded.option_code,
           answered_at=excluded.answered_at""",
        (season_id, account_id, code, option, iso(now or utcnow())))
    body = {"event": code, "option": option}
    reply = _reply(chosen, player["faction"])
    if reply:
        body["reply_ru"] = reply
    if chosen.get("reply"):
        body["reply"] = dict(chosen["reply"])
    return body


def _reply(option: dict, faction: str) -> str | None:
    reply = option.get("reply_ru")
    return reply.get(faction) if isinstance(reply, dict) else reply


# --- ключи «две из трёх» и призраки -------------------------------------------------------------------------

def _story_solved(conn, season_id: int, puzzle: dict) -> set[int]:
    rule = puzzle["solve_by"]
    return {r["account_id"] for r in conn.execute(
        "SELECT account_id FROM v4_zero_answers WHERE season_id=? AND event_code=? AND option_code=?",
        (season_id, rule["event"], rule["option"]))}


def puzzle_view(player, puzzle: dict, solved: bool) -> dict:
    hidden = HIDDEN_BLOCK[player["holder"]]
    blocks = [None if index == hidden else dict(block) for index, block in enumerate(puzzle["blocks"])]
    body = {"label": player["label"], "blocks": blocks, "solved": solved,
            "find_hint_ru": "Спроси вслух: у кого такой же значок?"}
    if "solve_by" in puzzle:
        body["solve_by"] = dict(puzzle["solve_by"])
    return body


def solve(conn, account_id: int, season_id: int, code: str, phrase: str, now: datetime | None = None) -> dict:
    season = authorize(conn, account_id, season_id, write=True)
    puzzle = scenario()["puzzles"].get(code)
    if puzzle is None:
        raise CaseError("Такого ключа нет.", 404)
    if "solve_by" in puzzle:
        raise CaseError("Этот ключ решается выводом, а не фразой.", 400)
    if puzzle["day"] > campaign_day(conn, season, now):
        raise CaseError("Этот ключ ещё не появился.", 409)
    assign(conn, season_id, account_id, now)
    if normalize(phrase) not in {normalize(answer_) for answer_ in puzzle["accept"]}:
        return {"solved": False}
    conn.execute("INSERT OR IGNORE INTO v4_zero_solved(season_id, account_id, puzzle_code, solved_at) VALUES (?,?,?,?)",
                 (season_id, account_id, code, iso(now or utcnow())))
    return {"solved": True}


HINT_HOUR = 19          # подсказка Сяочжи открывается сама вечером даты ключа, режиссёр может открыть раньше
DECIDE_HOUR = 18        # кнопка решения Анастасии Дмитриевны/Сунь Тяньхао открывается вечером даты решения


def _hints_open(conn, season_id: int) -> bool:
    flag = conn.execute("SELECT hints_open FROM v4_zero_season WHERE season_id=?", (season_id,)).fetchone()
    return bool(flag and flag["hints_open"])


def hint(conn, account_id: int, season_id: int, code: str, now: datetime | None = None) -> dict:
    """Запасной вход: после дня ключа или по кнопке режиссёра Сяочжи показывает скрытый блок. Ничего не ухудшает."""
    season = authorize(conn, account_id, season_id, write=True)
    puzzle = scenario()["puzzles"].get(code)
    if puzzle is None:
        raise CaseError("Такого ключа нет.", 404)
    if not _hints_open(conn, season_id) and not is_past(conn, season, puzzle["day"], now, HINT_HOUR):
        raise CaseError("Подсказка появится вечером.", 409)
    player = assign(conn, season_id, account_id, now)
    return {"block": puzzle["blocks"][HIDDEN_BLOCK[player["holder"]]]}


def ghost(conn, account_id: int, season_id: int, tab: str, now: datetime | None = None) -> dict:
    """День 6: окно-призрак в разделе приложения. Найденное слово хранится как решённый «ключ» ghost:<раздел>."""
    season = authorize(conn, account_id, season_id, write=True)
    config = scenario()["ghosts"]
    if tab not in config["tabs"]:
        raise CaseError("Здесь призраков нет.", 404)
    _, slot = clock(conn, season, now)
    if slot != slot_of(config["day"]):
        raise CaseError("Призраки появляются только в свой день.", 409)
    assign(conn, season_id, account_id, now)
    conn.execute("INSERT OR IGNORE INTO v4_zero_solved(season_id, account_id, puzzle_code, solved_at) VALUES (?,?,?,?)",
                 (season_id, account_id, "ghost:" + tab, iso(now or utcnow())))
    return {"tab": tab, "word": config["tabs"][tab]}


# --- финал ---------------------------------------------------------------------------------------------------

ENDINGS = ("control", "balance", "freedom", "reboot")


def ending_for(results: dict[str, str]) -> str:
    """Главный финал по голосу D15; mixed — по причине BLACKOUT; FREEDOM без памяти о детях превращается в REBOOT."""
    config = scenario()["finale"]
    ending = config["by_stand"].get(results.get("d15_stand", ""))
    if ending is None:
        ending = config["by_cause"].get(results.get("_cause", ""), "balance")
    if ending == "freedom" and results.get("asya_anchor") == "restore" and results.get("d8_copy") == "destroyed":
        ending = "reboot"
    return ending


def modifiers_for(ending: str, results: dict[str, str], genesis: bool) -> list[str]:
    modifiers = []
    if results.get("asya_anchor") == "hide" and ending in ("freedom", "balance"):
        modifiers.append("butterfly")
    if results.get("tianhao_archive") == "publish":
        modifiers.append("white_tiger")
        if ending == "control":
            modifiers.append("new_order")
    if genesis:
        modifiers.append("genesis")
    return modifiers


def after_credits(ending: str, modifiers: list[str]) -> dict:
    """Сцена после титров: версия B при WHITE TIGER, иначе A; тизер — если ZERO сохранился без WHITE TIGER."""
    tiger = "white_tiger" in modifiers
    return {"version": "B" if tiger else "A",
            "teaser": not tiger and ending in ("freedom", "balance"),
            "genesis": "genesis" in modifiers}


def epilogue_for(ending: str, traces: set[str]) -> dict:
    """Первая подходящая строка таблицы эпилогов; последняя строка — тёплое «иначе» для всех."""
    rows = scenario()["finale"]["epilogues"][ending]
    for index, row in enumerate(rows):
        if "any" in row and not traces.intersection(row["any"]):
            continue
        if "all" in row and not set(row["all"]) <= traces:
            continue
        return {"row": index, "speaker_ru": row["speaker_ru"], "text_ru": row["text_ru"]}
    raise ValueError("в таблице эпилогов нет строки «иначе»")


def genesis_reached(conn, season_id: int, results: dict[str, str]) -> bool:
    """GENESIS: ключ D3 и история D9 собраны минимум в `genesis_share_pct` % меток, где есть игроки, и фраза о друге
    выбрана ≥5 раз. Одна молчащая метка больше не закрывает секрет для всех. Когда финал открыт, итог записан
    (`_genesis`) и не пересчитывается: ключ без срока не должен менять уже показанный финал."""
    if "_genesis" in results:
        return results["_genesis"] == "yes"
    if results.get("d7_friend") in (None, scenario()["events"]["d7_friend"].get("neutral_result", "none")):
        return False
    players = _players(conn, season_id)
    labels = {p["label"] for p in players.values()}
    if not labels:
        return False
    key = {players[r["account_id"]]["label"] for r in conn.execute(
        "SELECT account_id FROM v4_zero_solved WHERE season_id=? AND puzzle_code='d3_key'", (season_id,))
        if r["account_id"] in players}
    story = {players[a]["label"] for a in _story_solved(conn, season_id, scenario()["puzzles"]["d9_story"])
             if a in players}
    need = -(-len(labels) * scenario()["genesis_share_pct"] // 100)
    return len(labels & key) >= need and len(labels & story) >= need


def freeze_genesis(conn, season_id: int, now: datetime | None = None) -> None:
    """Один раз, когда финал открыт: записать, достигнут ли GENESIS."""
    results = _results(conn, season_id)
    if "_genesis" in results:
        return
    value = "yes" if genesis_reached(conn, season_id, results) else "no"
    conn.execute("INSERT OR IGNORE INTO v4_zero_results(season_id, event_code, result, detail_json, resolved_at) VALUES (?,?,?,?,?)",
                 (season_id, "_genesis", value, "{}", iso(now or utcnow())))


def public_counts(conn, season_id: int, names: dict[str, str]) -> dict[str, int]:
    """Только числа не меньше min_public_count; меньшие группы прячутся."""
    limit = scenario()["min_public_count"]
    values = {}
    traces = all_traces(conn, season_id)
    for key in names:
        if key == "keys":
            count = sum(1 for t in traces.values() if "solved:d3_key" in t) + len(
                _story_solved(conn, season_id, scenario()["puzzles"]["d9_story"]))
        elif key == "votes":
            votes = [c for c, e in scenario()["events"].items() if e["kind"] == "vote"]
            count = conn.execute(f"SELECT COUNT(*) FROM v4_zero_answers WHERE season_id=? AND event_code IN "
                                 f"({','.join('?' * len(votes))})", (season_id, *votes)).fetchone()[0]
        elif key == "copies":
            count = sum(1 for t in traces.values() if "copy_saved" in t)
        else:
            count = sum(1 for t in traces.values() if key in t)
        if count >= limit:
            values[key] = count
    return values


def finale(conn, season_id: int, account_id: int) -> dict:
    results = _results(conn, season_id)
    ending = ending_for(results)
    modifiers = modifiers_for(ending, results, genesis_reached(conn, season_id, results))
    config = scenario()["finale"]
    return {"ending": ending, "modifiers": modifiers, "after_credits": after_credits(ending, modifiers),
            "texts": {"ending": config["endings"][ending],
                      "title": config["new_order"]["title"] if "new_order" in modifiers else config["endings"][ending]["title"],
                      "modifiers": {m: config["modifier_names"][m] for m in modifiers},
                      "after_credits": config["after_credits"]},
            "epilogue": epilogue_for(ending, traces_of(conn, season_id, account_id) | {
                "anchor_restore" if results.get("asya_anchor") == "restore" else "anchor_hide"}),
            "counts": public_counts(conn, season_id, config["public_counts"]),
            "count_names_ru": dict(config["public_counts"])}


# --- сводка для участника -----------------------------------------------------------------------------------

def _summary(conn, season_id: int, code: str) -> dict:
    counts = Counter(r["option_code"] for r in conn.execute(
        "SELECT option_code FROM v4_zero_answers WHERE season_id=? AND event_code=?", (season_id, code)))
    total = sum(counts.values())
    limit = scenario()["min_public_count"]
    return {option: round(count * 100 / total) for option, count in counts.items() if count >= limit}


def view(conn, account_id: int, season_id: int, now: datetime | None = None) -> dict:
    season = authorize(conn, account_id, season_id)
    data = scenario()
    day, slot = clock(conn, season, now)
    resolve_due(conn, season, day, now)       # до assign: новичок не должен менять вес голосов, которые уже подводят
    player = assign(conn, season_id, account_id, now)
    results = _results(conn, season_id)
    traces = traces_of(conn, season_id, account_id)
    mine = {r["event_code"]: r["option_code"] for r in conn.execute(
        "SELECT event_code, option_code FROM v4_zero_answers WHERE season_id=? AND account_id=?", (season_id, account_id))}
    faction_code = player["faction"]
    faction = data["factions"][faction_code]
    neutral_codes = set()
    for r in conn.execute("SELECT event_code, detail_json FROM v4_zero_results WHERE season_id=?", (season_id,)):
        try:
            if json.loads(r["detail_json"]).get("neutral"):
                neutral_codes.add(r["event_code"])
        except ValueError:
            continue
    events = []
    for code, event in data["events"].items():
        if event["day"] > day or not _event_open(conn, season, event, day, now) \
                or not _visible(event, faction_code, traces):
            continue
        options = event_options(event, faction_code)
        closed = code in results if event["kind"] != "personal" else _personal_closed(conn, season, event, now)
        item = {"code": code, "day": event["day"], "kind": event["kind"], "title_ru": event["title_ru"],
                "options": [{k: o[k] for k in ("code", "label_ru", "pinyin", "gloss_ru", "mood") if k in o} for o in options],
                "my_option": mine.get(code), "closed": closed}
        intro = event.get("intro")
        if intro:
            item["intro"] = intro if "sender" in intro else (intro.get(faction_code) or intro.get("all"))
        prelude = event.get("prelude")
        if prelude:         # утро дня: голос зависит от общего итога прошлого голосования (d3 → день 4)
            texts = prelude["texts"]
            item["prelude"] = texts.get(results.get(prelude["by_result"], "neutral")) or texts.get("neutral")
        if code in results and event.get("result_texts"):
            texts = event["result_texts"]
            item["result_card"] = texts.get(results[code]) or texts.get("quarantine")
        if event.get("effect") == "switch_faction" and mine.get(code) in FACTIONS:
            item["closed"] = True
        note = event.get("note_ru")
        if note:
            item["note_ru"] = note.get(faction_code) if isinstance(note, dict) else note
        chosen = _option(event, faction_code, mine.get(code, ""))
        if chosen and _reply(chosen, faction_code):
            item["reply_ru"] = _reply(chosen, faction_code)
        if chosen and chosen.get("reply"):
            item["reply"] = dict(chosen["reply"])
        if code in results:
            item["result"] = results[code]
            if event["kind"] in ("vote", "poll") and (code in neutral_codes or (
                    event["kind"] == "poll" and results[code] == event.get("neutral_result"))):
                item["neutral"] = True              # итог набрался «по умолчанию», а не голосами
                if event.get("neutral_ru"):
                    item["neutral_ru"] = event["neutral_ru"]
        if event.get("public_summary"):
            item["summary"] = _summary(conn, season_id, code)
        events.append(item)
    puzzles = {}
    for code, puzzle in data["puzzles"].items():
        if puzzle["day"] > day:
            continue
        solved = (account_id in _story_solved(conn, season_id, puzzle)) if "solve_by" in puzzle else (
            "solved:" + code in traces)
        puzzles[code] = puzzle_view(player, puzzle, solved)
    body = {"season_id": season_id, "day": day,
            "faction": {"code": faction_code, "name_ru": faction["name_ru"], "icon": faction["icon"]},
            "events": events, "puzzles": puzzles}
    body["memories"] = memories_view(conn, season_id, account_id, day)
    body["followups"] = followups_view(conn, season, account_id, day)
    if day >= data["letters_day"]:
        body["letter"] = dict(data["letters"][faction_code])
    body["senders"] = data["senders"]
    body["stamps"] = [{"code": st["code"], "name_ru": st["name_ru"]} for st in data["stamps"]
                      if traces.intersection(st["any"])]
    keys = public_counts(conn, season_id, {"solved:d3_key": "Ключей собрано"})
    if keys:
        body["keys_solved"] = keys["solved:d3_key"]
    blackout = data["blackout"]
    if day >= blackout["day"]:
        cause = results.get("_cause", "c4_plan")
        body["blackout"] = {"open": _evening_open(conn, season, blackout, now), "cause": cause,
                            "texts": {"cause": blackout["causes"][cause], "common_ru": blackout["common_ru"],
                                      "xiaozhi_ru": blackout["xiaozhi_ru"], "seconds": blackout["seconds"]}}
    if day >= data["ghosts"]["day"]:
        body["ghosts"] = _ghosts_view(conn, season_id, traces, slot)
    documents = {}
    for code, doc in data["documents"].items():
        if doc["day"] > day:
            continue
        colour = "red" if (player["label"] + player["holder"]) % 2 == 0 else "blue"
        other = "blue" if colour == "red" else "red"
        items = {colour: doc["items"][colour]}
        if "compared" in traces or _hints_open(conn, season_id) or is_past(conn, season, doc["day"], now):
            items[other] = doc["items"][other]
        documents[code] = {"mine": colour, "items": items}
    if documents:
        body["documents"] = documents
    if day >= data["voices"]["day"]:
        own = data["voices"]["own"][faction_code]
        rng = random.Random(f"zero:voices:{season_id}:{account_id}")
        other = rng.choice(sorted(k for k in data["voices"]["items"] if k != own))
        body["voices"] = [dict(data["voices"]["items"][key], code=key) for key in (own, other)]
    if day >= data["friend_phrase_day"]:
        phrase = _option(data["events"]["d7_friend"], "all", results.get("d7_friend", ""))
        if phrase:
            body["friend_phrase_ru"] = phrase["label_ru"]
    if "_cause" in results and day >= 12:
        body["cause"] = results["_cause"]
    if day >= data["blackout_counts"]["day"]:
        body["blackout_counts"] = public_counts(conn, season_id, data["blackout_counts"]["flags"])
    decisions = {code: results[code] for code in data["decisions"] if code in results}
    if decisions:
        body["decisions"] = decisions
        body["decision_cards"] = [
            {"code": code, "day": data["decisions"][code]["day"], "title_ru": data["decisions"][code]["title_ru"],
             **data["decisions"][code]["cards"][value]}
            for code, value in decisions.items() if value in data["decisions"][code].get("cards", {})]
    if day >= data["echoes"]["day"]:
        echoes = [{"speaker_ru": e["speaker_ru"], "text_ru": e["text_ru"]} for e in data["echoes"]["items"]
                  if e["if"] in traces]
        body["echoes"] = echoes or [dict(data["echoes"]["none"])]
    if day >= data["experiment04"]["day"]:
        rule = data["experiment04"]
        body["experiment04"] = any(results.get(k) == v for k, v in rule["public_if"].items()) or bool(
            traces.intersection(rule["private_if"]))
    if day >= data["finale"]["day"] and _finale_open(conn, season, now):
        freeze_genesis(conn, season_id, now)
        body["finale"] = finale(conn, season_id, account_id)
        body["finale"]["farewell"] = farewell(conn, season_id, account_id, body["finale"]["ending"])
    return body


def _evening_open(conn, season, rule: dict, now: datetime | None) -> bool:
    row = conn.execute("SELECT forced_day FROM v4_zero_season WHERE season_id=?", (season["id"],)).fetchone()
    if row and row["forced_day"] is not None:
        return True         # режиссёр вручную выставил день: показываем сразу (репетиция)
    return is_past(conn, season, rule["day"], now, rule["open_hour"])


def passport_badge(conn, account_id: int, season_id: int, now: datetime | None = None) -> dict | None:
    """Значок допуска для паспорта: только после финала и только тому, кто сам играл сюжет. Ничего не пишет."""
    season = authorize(conn, account_id, season_id)
    config = scenario()["passport"]
    player = conn.execute("SELECT faction FROM v4_zero_players WHERE season_id=? AND account_id=?",
                          (season_id, account_id)).fetchone()
    badge = config["badges"].get(player["faction"]) if player else None
    if badge is None or not _finale_open(conn, season, now):
        return None
    events = scenario()["events"]
    answered = sum(1 for r in conn.execute("SELECT event_code FROM v4_zero_answers WHERE season_id=? AND account_id=?",
                                           (season_id, account_id)) if r["event_code"] in events)
    if answered < config["min_answers"]:
        return None
    return {"faction": player["faction"], **{k: v for k, v in badge.items() if k != "reviewed"}}


def _finale_open(conn, season, now: datetime | None) -> bool:
    return _evening_open(conn, season, scenario()["finale"], now)


def _ghosts_view(conn, season_id: int, traces: set[str], slot: float) -> dict:
    config = scenario()["ghosts"]
    found = {tab: word for tab, word in config["tabs"].items() if "solved:ghost:" + tab in traces}
    active = slot == slot_of(config["day"])
    body = {"active": active, "found": found, "total": len(config["tabs"]),
            "pending": [tab for tab in config["tabs"] if tab not in found] if active else []}
    complete = sum(1 for t in all_traces(conn, season_id).values()
                   if all("solved:ghost:" + tab in t for tab in config["tabs"]))
    if complete >= scenario()["min_public_count"]:
        body["complete_count"] = complete
    return body


def marks_view(conn, account_id: int, season_id: int, now: datetime | None = None) -> dict:
    """Для вожатых: метки, кто с кем в паре, у кого собран ключ. Без ответов детей: только да/нет."""
    season = authorize(conn, account_id, season_id, manage=True)
    data = scenario()
    now = now or utcnow()
    day = campaign_day(conn, season, now)
    today = shop.shop_day(season, now)
    names = {r["account_id"]: (r["profile_name"] or r["display_name"]) for r in conn.execute(
        """SELECT m.account_id, m.profile_name, a.display_name FROM v4_season_memberships m
           JOIN v4_accounts a ON a.id=m.account_id WHERE m.season_id=? AND m.status IN ('active','completed')""",
        (season_id,))}
    players = _players(conn, season_id)
    key = {r["account_id"] for r in conn.execute(
        "SELECT account_id FROM v4_zero_solved WHERE season_id=? AND puzzle_code='d3_key'", (season_id,))}
    story = _story_solved(conn, season_id, data["puzzles"]["d9_story"])
    active_today = set()
    for r in conn.execute("SELECT account_id, answered_at FROM v4_zero_answers WHERE season_id=?", (season_id,)):
        try:
            if shop.shop_day(season, datetime.fromisoformat(r["answered_at"].replace("Z", "+00:00"))) == today:
                active_today.add(r["account_id"])
        except ValueError:
            continue
    labels: dict[int, list[dict]] = defaultdict(list)
    for pid, player in players.items():
        if pid not in names:
            continue          # вожатые и выбывшие в метках не нужны
        labels[player["label"]].append({
            "account_id": pid, "name": names[pid], "faction": player["faction"],
            "part": "АБВ"[player["holder"]], "colour": "red" if (player["label"] + player["holder"]) % 2 == 0 else "blue",
            "key": pid in key, "story": pid in story, "today": pid in active_today})
    groups = []
    for label in sorted(labels):
        members = sorted(labels[label], key=lambda m: m["name"])
        groups.append({"label": label, "members": members, "lonely": len(members) < 2,
                       "key_done": any(m["key"] for m in members), "story_done": any(m["story"] for m in members)})
    not_started = sorted(name for pid, name in names.items()
                         if pid not in players and not can_manage(conn, pid, season_id))
    return {"day": day, "key_day": data["puzzles"]["d3_key"]["day"], "story_day": data["puzzles"]["d9_story"]["day"],
            "groups": groups, "not_started": not_started,
            "silent_today": sorted(m["name"] for g in groups for m in g["members"] if not m["today"])}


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
        if event["kind"] in ("vote", "poll") and code not in results:
            outcome, provisional = compute(conn, season_id, code)
            item["provisional"] = {"result": provisional, "voting_factions": outcome.get("voting_factions"),
                                   "neutral": outcome.get("neutral"), "weights": outcome.get("weights")}
        events.append(item)
    decisions = []
    for code, decision in data["decisions"].items():
        item = {"code": code, "day": decision["day"], "title_ru": decision["title_ru"], "values": decision["values"],
                "default": decision["default"], "deadline_hour": decision["deadline_hour"], "value": results.get(code)}
        if code in results:
            detail = conn.execute("SELECT detail_json FROM v4_zero_results WHERE season_id=? AND event_code=?",
                                  (season_id, code)).fetchone()
            item.update(json.loads(detail["detail_json"]))
        else:
            item["advice"] = results.get(decision["advice"]) or compute(conn, season_id, decision["advice"])[1]
        decisions.append(item)
    ending = ending_for(results)
    modifiers = modifiers_for(ending, results, genesis_reached(conn, season_id, results))
    preview = {"ending": ending, "modifiers": modifiers, "after_credits": after_credits(ending, modifiers),
               "settled": "d15_stand" in results,        # пока голосование не подведено, это только ожидание
               "open": _finale_open(conn, season, now)}
    return {"day": campaign_day(conn, season, now), "forced_day": flag["forced_day"] if flag else None,
            "hints_open": bool(flag["hints_open"]) if flag else False, "players": sizes,
            "keys_solved": dict(solved), "events": events, "decisions": decisions, "finale": preview}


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
    if event is None or event["kind"] not in ("vote", "poll"):
        raise CaseError("Это не голосование.", 404)
    season = authorize(conn, account_id, season_id, manage=True, write=True)
    _, slot = clock(conn, season, now)
    if slot < slot_of(event["day"]):
        raise CaseError("Это голосование ещё не началось: итог до его даты подвести нельзя.", 409)
    return {"event": code, "result": resolve(conn, season_id, code, now)}


def director_decide(conn, account_id: int, season_id: int, code: str, value: str, now: datetime | None = None) -> dict:
    """Необратимое решение героя (Анастасия Дмитриевна — якорь, Сунь Тяньхао — архив). Нажимает тот, кто играет героя; отменить нельзя.

    Возвращает {"closed": True}, если решение уже записано (в том числе только что — по сроку 21:00):
    исключение откатило бы эту запись."""
    season = authorize(conn, account_id, season_id, manage=True, write=True)
    decision = scenario()["decisions"].get(code)
    if decision is None:
        raise CaseError("Такого решения нет.", 404)
    if value not in decision["values"]:
        raise CaseError("Такого варианта нет.", 400)
    day = campaign_day(conn, season, now)
    if slot_of(day) < slot_of(decision["day"]) and day < decision["day"]:
        raise CaseError("Время этого решения ещё не пришло.", 409)
    if not _evening_open(conn, season, {"day": decision["day"], "open_hour": DECIDE_HOUR}, now):
        raise CaseError(f"Решение открывается в {DECIDE_HOUR}:00 даты события.", 409)
    resolve_due(conn, season, day, now)
    existing = conn.execute("SELECT result FROM v4_zero_results WHERE season_id=? AND event_code=?",
                            (season_id, code)).fetchone()
    if existing:
        return {"decision": code, "value": existing["result"], "closed": True}
    return {"decision": code, "value": _decide_now(conn, season_id, code, value, now, account_id)}

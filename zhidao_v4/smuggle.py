"""Контрабанда — игра за столом (V4_GAMES.md §4.12).

По мотивам «Шерифа Ноттингема», название не используем. Порт Хайнаня, таможня
BlueJoy. В каждом раунде один игрок — таможенник, остальные — купцы. Купец
тайно кладёт в сумку от одного до пяти товаров и заявляет вслух и в приложении
один разрешённый товар: «везу три манго». Количество всегда честное, тип — как
повезёт. К сумке можно приложить взятку (0, 2 или 5). Таможенник смотрит в
глаза, на весы и решает:

- пропустить — взятка его, все товары уходят купцу на прилавок;
- открыть — приложение само сверяет сумку с заявлением. Всё честно: таможенник
  платит купцу штрафы за каждый товар. Соврал: то, что не заявлено,
  конфискуется, купец платит за это штраф, остальное уходит на прилавок.

Победитель — у кого в конце больше «юани + стоимость товаров на прилавке».
Ролей, событий дня и бонусов за наборы нет: убраны 2026-12-27 по решению
пользователя после пробной игры («слишком много текста, непонятно, как
выиграть»).

Решения пользователя 2026-09-13: платят **игровыми юанями** — они живут в
комнате и сгорают, настоящие ★ получает только победитель (**10★, один раз в
день**, в партиях от четырёх игроков); сначала игра за столом, рынок на весь
кампус — вторым этапом. Свободного текста нет: торг идёт голосом за столом, в
приложение — только выбор и числа. Чужая рука, содержимое сумок и провезённая
запрещёнка не уходят на чужой телефон.
"""

from __future__ import annotations

import json
import random
from datetime import date, datetime, timedelta
from functools import lru_cache
from pathlib import Path

from . import chips, rooms, shop
from .cases import can_manage, encoded, ensure_wallet
from .diary import full_wallet
from .rooms import GameError


GAME = "smuggle"
CONTENT = Path(__file__).resolve().parent / "static" / "app" / "assets" / "games" / "smuggle.json"
MIN_PLAYERS = 3
DEFAULT_SETTINGS: dict = {}
PRIZE_OPERATION = "smuggle.prize"
PRIZES_PER_WEEK = 3       # за любые семь дней подряд (решение владельца 2026-12-24)
WIN_POINTS = 1

_rng = random.SystemRandom()


@lru_cache(maxsize=1)
def content() -> dict:
    data = json.loads(CONTENT.read_text(encoding="utf-8"))
    codes = set()
    for good in data["goods"]:
        for key in ("code", "zh", "pinyin", "ru"):
            if not str(good.get(key) or "").strip():
                raise RuntimeError(f"smuggle.json: у товара нет поля {key}")
        if good["code"] in codes:
            raise RuntimeError(f"smuggle.json: повтор товара {good['code']}")
        codes.add(good["code"])
        for key in ("value", "penalty", "count", "weight"):
            if type(good.get(key)) is not int or good[key] <= 0:
                raise RuntimeError(f"smuggle.json: {good['code']}.{key} — положительное целое")
    if sum(1 for g in data["goods"] if g["legal"]) < 3 or sum(1 for g in data["goods"] if not g["legal"]) < 2:
        raise RuntimeError("smuggle.json: нужно хотя бы 3 разрешённых и 2 запрещённых товара")
    for good in data["goods"]:
        # Фразу «везу три манго» приложение собирает из счётного слова.
        if good["legal"] and not all(str((good.get("counter") or {}).get(k) or "").strip() for k in ("zh", "pinyin", "one")):
            raise RuntimeError(f"smuggle.json: {good['code']}.counter — счётное слово (zh, pinyin, one)")
        if good["legal"] and len(good.get("ru_count") or []) != 3:
            raise RuntimeError(f"smuggle.json: {good['code']}.ru_count — три формы числа")
    options = data.get("bribe_options") or []
    if not options or options[0] != 0 or any(type(b) is not int or b < 0 for b in options):
        raise RuntimeError("smuggle.json: bribe_options — неотрицательные целые, первым 0")
    return data


def goods() -> dict[str, dict]:
    return {g["code"]: g for g in content()["goods"]}


def legal_codes() -> list[str]:
    return [g["code"] for g in content()["goods"] if g["legal"]]


def settings_from(body: dict | None) -> dict:
    del body
    raise GameError("В этой игре нет настроек.", 409)


def in_round(state: dict) -> bool:
    return state.get("phase") in ("pack", "inspect")


def joinable(status: str, state: dict) -> bool:
    return status == "lobby" or not in_round(state)


# --- колода и деньги ----------------------------------------------------------------

def _shipment() -> list[str]:
    return [g["code"] for g in content()["goods"] for _ in range(g["count"])]


def _draw(state: dict, count: int) -> list[str]:
    cards = []
    for _ in range(count):
        if not state["deck"]:
            # Товар уходит на прилавки и в колоду не возвращается: впятером и больше
            # она кончалась за раунд-два до конца, у купцов пустели руки и партия вставала.
            # Поэтому, когда пуст и сброс, в порт приходит новый корабль — такая же колода.
            state["deck"], state["discard"] = state["discard"] or _shipment(), []
            _rng.shuffle(state["deck"])
        cards.append(state["deck"].pop())
    return cards


def _pay(state: dict, payer: str, receiver: str, amount: int) -> int:
    paid = max(0, min(amount, state["players"][payer]["money"]))
    state["players"][payer]["money"] -= paid
    state["players"][receiver]["money"] += paid
    return paid


def _to_stall(state: dict, pid: str, code: str) -> None:
    state["players"][pid]["stall"].append({"code": code})


def _merchants(state: dict) -> list[str]:
    return [pid for pid in state["order"] if pid != state["officer"]]


# --- партия ---------------------------------------------------------------------------

def _start(state: dict, seated: set[int]) -> None:
    if len(seated) < MIN_PLAYERS:
        raise GameError(f"Нужно минимум {MIN_PLAYERS} игрока.", 409)
    data = content()
    order = [str(pid) for pid in sorted(seated)]
    _rng.shuffle(order)
    deck = _shipment()
    _rng.shuffle(deck)
    number = int(state.get("game") or 0) + 1
    state.clear()
    state.update({
        "game": number,
        "phase": "pack",
        "round": 0,
        "rounds": len(order) * (2 if len(order) == 3 else 1),
        "order": order,
        "starters": len(order),
        "deck": deck,
        "discard": [],
        "players": {pid: {"hand": [], "stall": [], "money": data["start_money"]} for pid in order},
        "last_round": None,
        "result": None,
    })
    _begin_round(state)


def _begin_round(state: dict) -> None:
    state["round"] += 1
    state["officer"] = state["order"][(state["round"] - 1) % len(state["order"])]
    for pid in state["order"]:
        hand = state["players"][pid]["hand"]
        hand.extend(_draw(state, content()["hand"] - len(hand)))
    state.update(phase="pack", bags={}, decisions={})


def _end_round(state: dict) -> dict[int, int]:
    # Если таможенник ушёл, неразобранные сумки проходят без взятки.
    for pid, bag in state["bags"].items():
        if pid not in state["decisions"] and pid in state["players"]:
            for code in bag["cards"]:
                _to_stall(state, pid, code)
            state["decisions"][pid] = {"kind": "pass", "count": len(bag["cards"]), "bribe": 0}
    state["last_round"] = {"round": state["round"], "officer": state["officer"],
                           "declared": {pid: {"declared": b["declared"], "count": len(b["cards"])} for pid, b in state["bags"].items()},
                           "decisions": state["decisions"]}
    if state["round"] >= state["rounds"]:
        return _finish(state, "done")
    _begin_round(state)
    return {}


def _scores(state: dict) -> dict[str, dict]:
    catalog = goods()
    table = {}
    for pid in state["order"]:
        player = state["players"][pid]
        value = _stall_value(player)
        table[pid] = {"money": player["money"], "goods": value, "total": player["money"] + value,
                      "contraband": sum(1 for item in player["stall"] if not catalog[item["code"]]["legal"])}
    return table


def _stall_value(player: dict) -> int:
    # «bonus» остался в партиях, начатых до 2026-12-27.
    return sum(goods()[item["code"]]["value"] + item.get("bonus", 0) for item in player["stall"])


def _finish(state: dict, reason: str) -> dict[int, int]:
    state["phase"] = "over"
    if reason != "done":
        state["result"] = {"reason": reason, "winners": [], "scores": {}, "prizes": {}}
        return {}
    table = _scores(state)
    top = max(row["total"] for row in table.values())
    winners = [pid for pid, row in table.items() if row["total"] == top]
    state["result"] = {"reason": reason, "winners": winners, "scores": table, "prizes": {}, "prized": False}
    return {int(pid): WIN_POINTS for pid in winners}


def tick(state: dict, seated: set[int], now: datetime) -> dict[int, int]:
    del now  # Таймеров нет: торг идёт голосом, раунд ждёт людей.
    if not in_round(state):
        return {}
    present = [pid for pid in state["order"] if int(pid) in seated]
    if len(present) < MIN_PLAYERS:
        return _finish(state, "too_few")
    if present == state["order"]:
        return {}
    gone = set(state["order"]) - set(present)
    state["order"] = present
    for pid in gone:
        state["bags"].pop(pid, None)
        state["decisions"].pop(pid, None)
    if state["officer"] in gone:
        return _end_round(state)
    return _advance(state)


# --- ходы --------------------------------------------------------------------------------

def _int_list(body: dict | None, key: str, max_len: int, high: int) -> list[int]:
    value = (body or {}).get(key)
    if (not isinstance(value, list) or len(value) > max_len or len(set(value)) != len(value)
            or any(type(v) is not int or not 0 <= v < high for v in value)):
        raise GameError(f"Поле {key} заполнено неверно.")
    return value


def _merchant_of(state: dict, body: dict | None) -> str:
    target = str(rooms.int_field(body, "merchant"))
    if target not in state["bags"] or target == state["officer"]:
        raise GameError("Такой сумки нет.", 404)
    return target


def _pack(state: dict, me: str, body: dict | None) -> None:
    data = content()
    if state["phase"] != "pack":
        raise GameError("Сумки уже на таможне.", 409)
    if me == state["officer"]:
        raise GameError("Таможенник в этом раунде товар не везёт.", 403)
    if me in state["bags"]:
        raise GameError("Сумка уже собрана.", 409)
    player = state["players"][me]
    cards = _int_list(body, "cards", data["max_bag"], len(player["hand"]))
    if not cards:
        raise GameError("Положите в сумку хотя бы один товар.")
    declared = rooms.text_field(body, "declared", 20)
    if declared not in goods() or not goods()[declared]["legal"]:
        raise GameError("Заявить можно только разрешённый товар.")
    bribe = rooms.int_field(body, "bribe", 0, 999)
    if bribe not in data["bribe_options"]:
        raise GameError("Такой взятки нет.")
    if bribe > player["money"]:
        raise GameError("Столько юаней у вас нет.", 409)
    chosen = set(cards)
    bag = [player["hand"][i] for i in cards]
    player["hand"] = [code for i, code in enumerate(player["hand"]) if i not in chosen]
    state["bags"][me] = {"cards": bag, "declared": declared, "bribe": bribe}


def _bag_weight(bag: dict) -> int:
    """Сколько показывают весы."""
    return sum(goods()[code]["weight"] for code in bag["cards"])


def _expected_weight(bag: dict) -> int:
    """Сколько должны показать весы, если сумка честная."""
    return len(bag["cards"]) * goods()[bag["declared"]]["weight"]


def _pass(state: dict, target: str) -> None:
    bag = state["bags"][target]
    paid = _pay(state, target, state["officer"], bag["bribe"])
    for code in bag["cards"]:
        _to_stall(state, target, code)
    state["decisions"][target] = {"kind": "pass", "count": len(bag["cards"]), "bribe": paid}


def _inspect(state: dict, target: str) -> None:
    """Открытая сумка: приложение само сверяет карты с заявлением."""
    bag = state["bags"][target]
    officer = state["officer"]
    mismatched = [code for code in bag["cards"] if code != bag["declared"]]
    decision = {"kind": "inspect", "count": len(bag["cards"]), "honest": not mismatched,
                "confiscated": mismatched, "fine": 0, "officer_paid": 0}
    if mismatched:
        state["discard"].extend(mismatched)
        decision["fine"] = _pay(state, target, officer, sum(goods()[code]["penalty"] for code in mismatched))
    else:
        decision["officer_paid"] = _pay(state, officer, target, sum(goods()[code]["penalty"] for code in bag["cards"]))
    for code in bag["cards"]:
        if code == bag["declared"]:
            _to_stall(state, target, code)
    state["decisions"][target] = decision


def _advance(state: dict) -> dict[int, int]:
    merchants = _merchants(state)
    if state["phase"] == "pack" and merchants and all(pid in state["bags"] for pid in merchants):
        state["phase"] = "inspect"
    if state["phase"] == "inspect" and all(pid in state["decisions"] for pid in merchants):
        return _end_round(state)
    return {}


def act(action: str, state: dict, actor: int, body: dict | None, *,
        seated: set[int], host: int, now: datetime, settings: dict) -> tuple[str | None, dict[int, int]]:
    del now, settings
    me = str(actor)
    if action == "start":
        if in_round(state):
            raise GameError("Партия уже идёт.", 409)
        if actor != host:
            raise GameError("Партию запускает ведущий.", 403)
        _start(state, seated)
        return "playing", {}
    if not in_round(state):
        raise GameError("Партия ещё не началась.", 409)
    if me not in state["order"]:
        raise GameError("Вы не участвуете в этой партии.", 403)
    if action == "pack":
        _pack(state, me, body)
    elif action == "unpack":
        if state["phase"] != "pack" or me not in state["bags"]:
            raise GameError("Нечего разбирать.", 409)
        bag = state["bags"].pop(me)
        state["players"][me]["hand"].extend(bag["cards"])
    elif action in ("pass", "open"):
        if state["phase"] != "inspect":
            raise GameError("Досмотр ещё не начался.", 409)
        if me != state["officer"]:
            raise GameError("Решает таможенник.", 403)
        target = _merchant_of(state, body)
        if target in state["decisions"]:
            raise GameError("По этой сумке уже решено.", 409)
        if action == "pass":
            _pass(state, target)
        else:
            _inspect(state, target)
    else:
        raise GameError("Такого действия в игре нет.", 404)
    return None, _advance(state)


# --- приз ------------------------------------------------------------------------------------

def award(conn, state: dict, now: datetime, season_id: int) -> None:
    """Приз победителю партии от четырёх игроков — не чаще раза в сезон-день.

    Вызывается маршрутом комнаты внутри той же транзакции, что и последний ход:
    модуль правил базы не знает, а приз — это журнал экономики."""
    result = state.get("result")
    if not result or result.get("reason") != "done" or result.get("prized"):
        return
    result["prized"] = True
    if result.get("training"):  # за столом были боты
        result["stars"] = 0
        return
    rules = content()["prize"]
    stars = state.get("prize_stars", rules["stars"])
    result["stars"] = stars
    if not stars or state.get("starters", 0) < rules["min_players"]:
        return
    # Приз — только детям. Если лучший за столом вожатый, приз получает лучший из детей.
    kids = {pid: row["total"] for pid, row in result["scores"].items() if not can_manage(conn, int(pid), season_id)}
    best = max(kids.values(), default=None)
    for pid in [pid for pid, total in kids.items() if total == best]:
        season = conn.execute(
            """SELECT s.* FROM v4_seasons s JOIN v4_season_memberships m ON m.season_id = s.id
               WHERE s.status='active' AND m.account_id=? AND m.status='active' AND s.id=?""",
            (int(pid), season_id)).fetchone()
        if season is None:
            result["prizes"][pid] = "no_season"
            continue
        day = shop.shop_day(season, now)
        week_ago = (date.fromisoformat(day) - timedelta(days=7)).isoformat()
        won = conn.execute("""SELECT COUNT(*) FROM v4_smuggle_prize_days
            WHERE season_id=? AND account_id=? AND prize_day>? AND prize_day<?""",
                           (season["id"], int(pid), week_ago, day)).fetchone()[0]
        if won >= PRIZES_PER_WEEK:
            result["prizes"][pid] = "weekly"
            continue
        taken = conn.execute("INSERT OR IGNORE INTO v4_smuggle_prize_days(season_id, account_id, prize_day) VALUES (?,?,?)",
                             (season["id"], int(pid), day)).rowcount
        if not taken:
            result["prizes"][pid] = "limited"
            continue
        ensure_wallet(conn, int(pid), season["id"])
        before = full_wallet(conn, int(pid), season["id"])
        conn.execute("UPDATE v4_case_wallets SET stars = stars + ? WHERE season_id=? AND account_id=?",
                     (stars, season["id"], int(pid)))
        after = full_wallet(conn, int(pid), season["id"])
        conn.execute(
            """INSERT INTO v4_economy_operations(season_id, account_id, actor_account_id, operation,
                   stars_delta, scans_delta, rep_delta, stars_after, scans_after, rep_after, details_json)
               VALUES (?,?,?,?,?,0,0,?,?,?,?)""",
            (season["id"], int(pid), int(pid), PRIZE_OPERATION, after["stars"] - before["stars"], after["stars"],
             after["scans"], after["rep"], encoded({"day": day, "players": state["starters"]})))
        result["prizes"][pid] = "granted"
        chips.on_prize(conn, season["id"], int(pid), stars, "smuggle")


# --- что видит телефон ----------------------------------------------------------------------

def _card(code: str) -> dict:
    g = goods()[code]
    return {k: g[k] for k in ("code", "zh", "pinyin", "ru", "legal", "value", "penalty", "weight")}


def view(state: dict, viewer: int, settings: dict, seated: set[int], now: datetime) -> dict:
    del settings, seated, now
    phase = state.get("phase") or "lobby"
    out = {"phase": phase, "game": int(state.get("game") or 0), "round": state.get("round", 0),
           "rounds": state.get("rounds", 0)}
    if "players" not in state:
        return out
    me = str(viewer)
    officer = state.get("officer")
    out.update(officer=int(officer) if officer else None, order=[int(pid) for pid in state["order"]])
    out["table"] = {}
    for pid in state["order"]:
        stall = state["players"][pid]["stall"]
        legal = {}
        for item in stall:
            if goods()[item["code"]]["legal"]:
                legal[item["code"]] = legal.get(item["code"], 0) + 1
        out["table"][pid] = {"money": state["players"][pid]["money"], "legal": legal,
                             "hidden": sum(1 for item in stall if not goods()[item["code"]]["legal"])}
    if state.get("last_round"):
        last = state["last_round"]
        out["last_round"] = {k: last[k] for k in ("round", "officer", "declared", "decisions")}
    mine = state["players"].get(me)
    if mine is not None:
        # Стоимость своего прилавка — чтобы видеть, сколько набрано; чужая скрыта.
        out["worth"] = _stall_value(mine)
    if in_round(state):
        out["bags"] = {pid: {"declared": bag["declared"], "count": len(bag["cards"])} for pid, bag in state["bags"].items()}
        out["waiting"] = [int(pid) for pid in _merchants(state) if pid not in state["bags"]]
        out["decisions"] = state["decisions"]
        if mine is not None:
            you = {"hand": [_card(code) for code in mine["hand"]], "officer": me == officer}
            bag = state["bags"].get(me)
            if bag:
                you["bag"] = {"cards": [_card(code) for code in bag["cards"]], "declared": bag["declared"],
                              "bribe": bag["bribe"]}
            if me == officer and state["phase"] == "inspect":
                you["bribes"] = {pid: bag["bribe"] for pid, bag in state["bags"].items()}
                # Весы: показание и ожидаемый вес по заявлению — только таможеннику.
                you["manifest"] = {pid: {"weight": _bag_weight(bag), "expected": _expected_weight(bag)}
                                   for pid, bag in state["bags"].items()}
            out["you"] = you
    result = state.get("result")
    if result:
        out["result"] = {"reason": result["reason"], "winners": [int(pid) for pid in result["winners"]],
                         "scores": result["scores"], "stars": result.get("stars", 10), "prizes": result.get("prizes", {})}
    return out

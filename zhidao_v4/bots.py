"""Боты за столом: чтобы вожатый мог проверить игру, не собирая людей.

Бот — это учётка без логина и без роли: войти под ней нельзя, прав у неё нет,
в списках людей её не видно. Сажает ботов только ведущий из персонала, кнопкой
в комнате. Ходят они через те же `act()` модулей игр, что и люди, поэтому
правил обойти не могут. Отдельного процесса нет: очередной ход делается, когда
телефон человека спрашивает состояние комнаты, не чаще раза в несколько секунд.

Партия с ботами — тренировочная: без приза ★, без следа в заданиях (отметка
`result.training`, ставится в games_api).

Боты не говорят голосом, поэтому там, где живой игрок сказал бы слово, они
пишут его на экран человека (`say`): эксперты «Сбоя» диктуют, что нажать,
капитан «Шифровальщиков» называет первые буквы.
"""

from __future__ import annotations

import itertools
import json
import random
import secrets
import sqlite3
from datetime import datetime

from . import cipher, outage, rooms, smuggle, spy

NAMES = ("Ли", "Чжан", "Ван", "Лю", "Чэнь", "Ян", "Чжао", "Хуан")
# Пауза после последнего изменения в комнате, прежде чем бот сделает ход.
DELAY = {"spy": 1.5, "cipher": 2.5, "outage": 4.0, "smuggle": 1.5}
CHEAT, CLUMSY = 0.45, 0.3  # как часто бот-купец жульничает и как часто неловко
CLUE = 0.7        # как часто бот-житель проговаривается о месте
CHATTER = 6.0     # секунд на то, чтобы человек прочитал разговор двух ботов

_rng = random.SystemRandom()


def seated(conn: sqlite3.Connection, room_id: int) -> set[int]:
    return {int(row["account_id"]) for row in conn.execute(
        """SELECT p.account_id FROM v4_game_room_players p
           JOIN v4_bot_accounts b ON b.account_id = p.account_id WHERE p.room_id = ?""", (room_id,))}


def add(conn: sqlite3.Connection, room_id: int, now: datetime) -> None:
    """Сажает за стол свободного бота; нет свободных — заводит нового."""
    rooms.cleanup(conn, now)
    row = conn.execute(
        """SELECT b.account_id FROM v4_bot_accounts b
           WHERE NOT EXISTS (SELECT 1 FROM v4_game_room_players p WHERE p.account_id = b.account_id)
           ORDER BY b.account_id LIMIT 1""").fetchone()
    if row is not None:
        account_id = int(row["account_id"])
    else:
        number = conn.execute("SELECT COUNT(*) FROM v4_bot_accounts").fetchone()[0]
        name = f"Бот {NAMES[number % len(NAMES)]}"
        if number >= len(NAMES):
            name += f" {number // len(NAMES) + 1}"
        account_id = int(conn.execute(
            "INSERT INTO v4_accounts(public_id, display_name, status) VALUES (?, ?, 'active')",
            (f"bot-{secrets.token_hex(12)}", name)).lastrowid)
        conn.execute("INSERT INTO v4_bot_accounts(account_id) VALUES (?)", (account_id,))
    seat = 1 + max((int(p["seat"]) for p in rooms.players(conn, room_id)), default=0)
    conn.execute(
        "INSERT INTO v4_game_room_players(room_id, account_id, seat, joined_at) VALUES (?, ?, ?, ?)",
        (room_id, account_id, seat, rooms.iso(now)))


def remove(conn: sqlite3.Connection, room_id: int) -> None:
    """Убирает того бота, что сел последним."""
    row = conn.execute(
        """SELECT p.account_id FROM v4_game_room_players p
           JOIN v4_bot_accounts b ON b.account_id = p.account_id
           WHERE p.room_id = ? ORDER BY p.seat DESC LIMIT 1""", (room_id,)).fetchone()
    if row is None:
        raise rooms.GameError("За столом нет ботов.", 409)
    conn.execute("DELETE FROM v4_game_room_players WHERE room_id = ? AND account_id = ?",
                 (room_id, row["account_id"]))


def mark_training(state: dict, bots: set[int]) -> None:
    if bots and isinstance(state.get("result"), dict):
        state["result"]["training"] = True


# --- ход бота ----------------------------------------------------------------------------
# Каждая функция возвращает (кто, действие, тело, что дописать в состояние) или None
# и ничего не меняет в переданном состоянии.


def _spy(state, settings, bots, seats, now):
    phase = state.get("phase")
    if phase not in ("vote", "final_vote", "discussion"):
        return None
    table = [pid for pid in state["participants"] if pid in seats]
    mine = [pid for pid in table if pid in bots]
    spy_id = state["spy"]
    if phase == "vote":
        vote = state["vote"]
        for pid in mine:
            if pid != int(vote["target"]) and str(pid) not in vote["votes"]:
                return pid, "vote", {"yes": pid == spy_id or _rng.random() < 0.65}, {}
        return None
    if phase == "final_vote":
        for pid in mine:
            if str(pid) not in state["final_votes"]:
                others = [other for other in table if other != pid]
                if pid != spy_id and spy_id in others and _rng.random() < 0.4:
                    target = spy_id
                else:
                    target = _rng.choice(others)
                return pid, "final-vote", {"target_account_id": target}, {}
        return None
    turn = state.get("turn")
    total = int(settings.get("minutes", spy.DEFAULT_SETTINGS["minutes"])) * 60
    passed = 1 - (rooms.parse(state["ends_at"]) - now).total_seconds() / total
    # Один раз за раунд кто-то из ботов-жителей кого-нибудь обвиняет — в середине.
    if passed >= 0.5 and not bots & set(state["accusers"]):
        villagers = [pid for pid in mine if pid != spy_id]
        if villagers:
            actor = _rng.choice(villagers)
            others = [other for other in table if other != actor]
            target = spy_id if spy_id in others and _rng.random() < 0.4 else _rng.choice(others)
            return actor, "accuse", {"target_account_id": target}, {}
    # Бот-шпион под конец рискует назвать место.
    if passed >= 0.75 and spy_id in mine:
        places = state.get("places") or [item["id"] for item in spy.content()["locations"]]
        place = state["location"] if _rng.random() < 0.25 else _rng.choice(places)
        return spy_id, "guess", {"location_id": place}, {}
    # Два бота поговорили — передают очередь. Человеку «Ответил» нажимать самому.
    if (turn and turn["asker"] in mine and turn["target"] in mine
            and (now - rooms.parse(turn["since"])).total_seconds() >= CHATTER):
        return turn["asker"], "next", {"n": turn["n"]}, {}
    return None


def _cipher(state, settings, bots, seats, now):
    teams = state.get("teams") or {}
    captains = state.get("captains") or {}
    if not cipher.in_round(state):
        members = {team: sorted(p for p in seats if teams.get(str(p)) == team) for team in cipher.TEAMS}
        small, large = sorted(cipher.TEAMS, key=lambda team: len(members[team]))
        for pid in sorted(bots):
            if str(pid) not in teams:
                return pid, "team", {"team": small}, {}
        if len(members[large]) - len(members[small]) >= 2:
            for pid in members[large]:
                if pid in bots:
                    return pid, "team", {"team": small}, {}
        # Капитаном бот садится сам: человек тогда отгадывает, а кнопкой «капитан» забирает роль себе.
        for team in cipher.TEAMS:
            if captains.get(team) not in members[team]:
                for pid in members[team]:
                    if pid in bots:
                        return pid, "captain", {}, {}
        return None
    team = state["turn"]
    captain = captains.get(team)
    board = state["board"]
    own = [i for i, card in enumerate(board) if card["key"] == team and not card["revealed"]]
    if state["phase"] == "clue":
        if captain not in bots or not own:
            return None
        count = min(_rng.randint(1, 3), len(own))
        words = cipher.words_by_zh()
        letters = [words[board[i]["word"]]["ru"][0].upper() for i in _rng.sample(own, count)]
        return captain, "clue", {"count": count}, {"bot_hint": letters}
    operatives = [p for p in seats if teams.get(str(p)) == team and p != captain]
    if not operatives or any(p not in bots for p in operatives):
        return None  # отгадывает человек
    actor = _rng.choice(operatives)
    if state["guesses_made"] >= max(1, int(state["clue"])):
        return actor, "end-turn", {}, {}
    other = [i for i, card in enumerate(board)
             if not card["revealed"] and card["key"] != team and (card["key"] != "virus" or _rng.random() < 0.1)]
    pool = own if own and (_rng.random() < 0.65 or not other) else other
    return actor, "guess", {"index": _rng.choice(pool)}, {}


def _outage(state, settings, bots, seats, now):
    if not outage.in_round(state) or state["technician"] not in bots:
        return None
    index, module = next((i, m) for i, m in enumerate(state["modules"]) if not m["solved"])
    actor, kind, right = state["technician"], module["type"], _rng.random() < 0.85
    if kind == "wires":
        wrong = [i for i in range(len(module["wires"])) if i != module["answer"] and i not in module["cut"]]
        wire = module["answer"] if right or not wrong else _rng.choice(wrong)
        return actor, "cut", {"module": index, "wire": wire}, {}
    if kind == "keypad":
        good = module["shown"].index(module["order"][len(module["pressed"])])
        wrong = [i for i, zh in enumerate(module["shown"]) if i != good and zh not in module["pressed"]]
        symbol = good if right or not wrong else _rng.choice(wrong)
        return actor, "press", {"module": index, "symbol": symbol}, {}
    if kind == "compass":
        good = outage.DIRECTIONS[module["sequence"][module["progress"]]][1]
        direction = good if right else _rng.choice([d for d in outage.DIRECTION_RU if d != good])
        return actor, "direction", {"module": index, "direction": direction}, {}
    value = module["value"] if right else module["value"] + 1
    return actor, "number", {"module": index, "value": value}, {}


def _smuggle(state, settings, bots, seats, now):
    if not smuggle.in_round(state):
        return None
    for pid in sorted(bots):
        if str(pid) not in state["order"]:
            continue
        # Бот видит ровно то же, что увидел бы игрок на этом месте.
        copy = json.loads(json.dumps(state))
        game = json.loads(json.dumps(smuggle.view(copy, pid, settings, seats, now)))
        you = game.get("you")
        if not you:
            continue
        if game["phase"] == "pack" and not you["officer"] and "bag" not in you:
            move = _pack(game, str(pid))
            if move:
                return pid, "pack", move, {}
        elif game["phase"] == "inspect" and you["officer"]:
            choice = _inspect(game)
            if choice:
                return pid, choice[0], choice[1], {}
    return None


def _pack(game: dict, me: str) -> dict | None:
    content = smuggle.content()
    weights = {item["code"]: item["weight"] for item in content["goods"]}
    hand = game["you"]["hand"]
    limit = content["max_bag"]
    money = game["table"][me]["money"]
    bribes = [b for b in content["bribe_options"] if b <= money]
    legal = [i for i, card in enumerate(hand) if card["legal"]]
    if not legal:
        # Честно везти нечего: заявляет разрешённый товар, везёт что есть.
        declared = _rng.choice(sorted(item["code"] for item in content["goods"] if item["legal"]))
        return {"cards": list(range(min(2, limit, len(hand)))), "declared": declared, "bribe": 0} if hand else None
    by_code: dict[str, list[int]] = {}
    for i in legal:
        by_code.setdefault(hand[i]["code"], []).append(i)
    best = max(by_code.values(), key=len)
    declared = hand[best[0]]["code"]
    honest = {"cards": best[:min(len(best), limit, _rng.randint(2, 4))], "declared": declared, "bribe": 0}
    bad = [i for i, card in enumerate(hand) if not card["legal"]]
    if not bad or _rng.random() > CHEAT:
        return honest
    # Жулик ищет набор с запрещёнкой и тем же весом, что у честной сумки.
    options = []
    for size in range(2, min(limit, len(hand)) + 1):
        for combo in itertools.combinations(range(len(hand)), size):
            if any(i in bad for i in combo):
                options += [(list(combo), code) for code in sorted({hand[i]["code"] for i in legal})
                            if sum(hand[i]["weight"] for i in combo) == size * weights[code]]
    if options:
        cards, declared = _rng.choice(options)
    elif _rng.random() < CLUMSY:
        cards = _rng.sample(bad, 1) + best[:1]
    else:
        return honest
    return {"cards": cards, "declared": declared, "bribe": _rng.choice(bribes)}


def _inspect(game: dict) -> tuple[str, dict] | None:
    you = game["you"]
    decisions = game.get("decisions") or {}
    for pid in game["bags"]:
        if pid in decisions:
            continue
        manifest = (you.get("manifest") or {}).get(pid)
        if manifest and manifest["weight"] != manifest["expected"]:
            chance = 0.9
        else:
            chance = 0.15 if (you.get("bribes") or {}).get(pid, 0) >= 3 else 0.3
        action = "open" if _rng.random() < chance else "pass"
        return action, {"merchant": int(pid)}
    return None


_BRAINS = {"spy": _spy, "cipher": _cipher, "outage": _outage, "smuggle": _smuggle}


def next_move(game: str, state: dict, settings: dict, bots: set[int], seats: set[int], now: datetime):
    return _BRAINS[game](state, settings, bots, seats, now)


# --- что боты «говорят» человеку --------------------------------------------------------


def say(game: str, state: dict, viewer: int, bots: set[int], names: dict[int, str]) -> list[str]:
    if game == "outage":
        return _say_outage(state, viewer, bots, names)
    if game == "cipher":
        return _say_cipher(state, viewer, bots, names)
    if game == "spy":
        return _say_spy(state, viewer, bots)
    return []


def _say_outage(state, viewer, bots, names):
    if not outage.in_round(state) or state["technician"] != viewer:
        return []
    experts = [pid for pid in state["participants"] if pid != viewer]
    # Есть живой эксперт — боты молчат и не портят ему игру.
    if not experts or any(pid not in bots for pid in experts):
        return []
    lines = []
    for index, module in enumerate(state["modules"]):
        if module["solved"]:
            continue
        kind = module["type"]
        if kind == "wires":
            zh = outage.COLORS[module["wires"][module["answer"]]][0]
            text = f"режь провод номер {module['answer'] + 1} сверху ({zh})."
        elif kind == "keypad":
            text = "нажимай по порядку: " + " → ".join(module["order"][len(module["pressed"]):]) + "."
        elif kind == "compass":
            rest = module["sequence"][module["progress"]:]
            text = "жми стрелки: " + ", ".join(outage.DIRECTION_RU[outage.DIRECTIONS[zh][1]] for zh in rest) + "."
        else:
            text = f"вводи число {module['value']}."
        name = names.get(experts[len(lines) % len(experts)], "Бот")
        lines.append(f"{name}: модуль {index + 1} — {text}")
    return lines


def _say_cipher(state, viewer, bots, names):
    if state.get("phase") != "guess":
        return []
    team = state["turn"]
    captain = (state.get("captains") or {}).get(team)
    letters = state.get("bot_hint")
    if captain not in bots or captain == viewer or (state.get("teams") or {}).get(str(viewer)) != team or not letters:
        return []
    return [f"{names.get(captain, 'Бот')}: {len(letters)}. Перевод начинается на "
            + ", ".join(f"«{letter}»" for letter in letters) + "."]


def _bot_answer(state: dict, bot: int, question: int) -> str:
    """Ответ бота. Один и тот же при каждом опросе, поэтому жребий от хода."""
    dice = random.Random(f"{state['round']}:{state['location']}:{state['turn']['n']}:{bot}:{question}")
    if bot != state["spy"] and dice.random() < CLUE:
        return f"Ну… {dice.choice(spy.locations_by_id()[state['location']]['clues'])}."
    return dice.choice(spy.content()["questions"][question]["answers"])


def _say_spy(state, viewer, bots):
    turn = state.get("turn")
    if state.get("phase") != "discussion" or not turn:
        return []
    asker, target = turn["asker"], turn["target"]
    if asker == viewer and target in bots:
        return {"answers": [_bot_answer(state, target, q) for q in turn["q"]]}
    if asker not in bots:
        return []
    question = turn["q"][0]
    said = {"question": {k: spy.content()["questions"][question][k] for k in ("zh", "pinyin", "ru")}}
    if target in bots:
        said["answer"] = _bot_answer(state, target, question)
    return said

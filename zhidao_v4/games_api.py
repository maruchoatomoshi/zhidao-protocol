"""Маршруты игр за столом. Права и CSRF — те же зависимости, что у кейсов.

Маршруты не знают правил: каждая игра — модуль (`spy`, `cipher`) с одним и
тем же набором функций (`act`, `tick`, `view`, `settings_from`, `joinable`,
`in_round`). Здесь только общий путь: найти комнату, проверить, что человек за
столом, довести партию до «сейчас», выполнить ход, отдать каждому его экран.

Участникам комнаты открываются в активном сезоне; персонал может играть без
участия, в том числе в черновике (rooms.resolve_season). Чтобы проверить игру
одному, ведущий из персонала сажает ботов (bots.py).

Присутствие («кто сейчас смотрит на экран») держится в памяти процесса:
отметки идут на каждый опрос, и писать их в SQLite незачем. Решений оно не
принимает — только подсвечивает, кто на связи.
"""

from __future__ import annotations

import json
import logging
import threading
import time
from collections import defaultdict, deque
from contextlib import contextmanager
from typing import Any, Literal

from fastapi import Body, Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from . import games_admin, agent, bots, cipher, outage, rooms, shop, smuggle, spy
from .cases import can_manage
from .db import connect_database, immediate_transaction


log = logging.getLogger(__name__)
PRESENCE_SECONDS = 20
JOINS_PER_MINUTE = 20
MODULES = {spy.GAME: spy, cipher.GAME: cipher, outage.GAME: outage, smuggle.GAME: smuggle}
assert tuple(MODULES) == rooms.GAMES, "Список игр в rooms.GAMES и в маршрутах разошёлся"


class RoomCreatePayload(BaseModel):
    model_config = ConfigDict(extra="forbid")
    game: Literal["spy", "cipher", "outage", "smuggle"]


class RoomJoinPayload(BaseModel):
    model_config = ConfigDict(extra="forbid")
    code: str = Field(pattern=r"^\d{4}$")


class BotsPayload(BaseModel):
    model_config = ConfigDict(extra="forbid")
    add: bool = Field(strict=True)


class SwitchPayload(BaseModel):
    model_config = ConfigDict(extra="forbid")
    enabled: bool = Field(strict=True)


def register_games(app, current_principal, csrf_principal, architect_writer):
    for module in MODULES.values():
        module.content()  # Битые данные игры — ошибка старта, а не посреди вечера.

    app.state.game_presence = {}
    app.state.game_presence_lock = threading.Lock()
    app.state.game_joins = defaultdict(deque)
    app.state.game_joins_lock = threading.Lock()

    def mark_present(account_id: int) -> None:
        with app.state.game_presence_lock:
            app.state.game_presence[account_id] = time.monotonic()

    def present_among(ids) -> set[int]:
        now = time.monotonic()
        with app.state.game_presence_lock:
            return {
                pid for pid in ids
                if now - app.state.game_presence.get(pid, float("-inf")) < PRESENCE_SECONDS
            }

    def consume_join_slot(account_id: int) -> None:
        # Кодов всего десять тысяч. Без ограничения чужую комнату нашли бы
        # перебором за пару минут.
        now = time.monotonic()
        with app.state.game_joins_lock:
            marks = app.state.game_joins[account_id]
            while marks and now - marks[0] >= 60:
                marks.popleft()
            if len(marks) >= JOINS_PER_MINUTE:
                raise HTTPException(429, "Слишком много попыток входа. Подождите минуту.",
                                    headers={"Retry-After": "60"})
            marks.append(now)

    @contextmanager
    def database():
        conn = connect_database(app.state.db_path)
        try:
            yield conn
        except rooms.GameError as exc:
            raise HTTPException(exc.status_code, str(exc)) from exc
        finally:
            conn.close()

    games_admin.register(app, database, current_principal, architect_writer, MODULES)

    def seated_ids(conn, room_id: int) -> set[int]:
        return {int(p["account_id"]) for p in rooms.players(conn, room_id)}

    def bot_move(conn, room, state, seated, now):
        """Очередной ход бота, если за столом боты и они уже «подумали»."""
        present_bots = bots.seated(conn, int(room["id"]))
        if not present_bots or (now - rooms.parse(room["last_activity_at"])).total_seconds() < bots.DELAY[room["game"]]:
            return None
        if not rooms.game_enabled(conn, room["game"]):
            return None
        return bots.next_move(room["game"], state, json.loads(room["settings_json"]), present_bots, seated, now)

    def settle(conn, room) -> None:
        """Доводит партию до «сейчас» и пишет, только если что-то сдвинулось.

        Опросы идут от каждого телефона раз в пару секунд. Брать ради них
        блокировку на запись — значит толкаться с кейсами; поэтому сначала
        смотрим без блокировки и лишь при настоящем переходе перечитываем
        комнату уже внутри BEGIN IMMEDIATE.
        """
        module = MODULES[room["game"]]
        state = json.loads(room["state_json"])
        probe = json.loads(room["state_json"])
        seated = seated_ids(conn, int(room["id"]))
        module.tick(probe, seated, rooms.utcnow())
        if probe == state and bot_move(conn, room, probe, seated, rooms.utcnow()) is None:
            return
        with immediate_transaction(conn):
            fresh = conn.execute("SELECT * FROM v4_game_rooms WHERE id = ?", (room["id"],)).fetchone()
            if fresh is None:
                return
            state = json.loads(fresh["state_json"])
            before = json.loads(fresh["state_json"])
            now = rooms.utcnow()
            seated = seated_ids(conn, int(fresh["id"]))
            points = module.tick(state, seated, now)
            status = fresh["status"]
            move = bot_move(conn, fresh, state, seated, now)
            if move is not None:
                actor, action, body, extra = move
                try:
                    moved, more = module.act(
                        action, state, actor, body, seated=seated, host=int(fresh["host_account_id"]),
                        now=now, settings=json.loads(fresh["settings_json"]))
                except rooms.GameError as error:
                    # Бот ошибиться ходом не должен: это наш недосмотр, партию он не ломает.
                    log.warning("Ход бота отклонён: %s %s — %s", fresh["game"], action, error)
                else:
                    state.update(extra)
                    status = moved or status
                    for pid, amount in (more or {}).items():
                        points[pid] = points.get(pid, 0) + amount
                    if module.in_round(state):
                        agent.note_room(conn, seated)
            if state == before:
                return
            bots.mark_training(state, bots.seated(conn, int(fresh["id"])))
            if fresh["game"] == smuggle.GAME:
                # Партию может закончить и время, и чей-то уход — приз тот же, что после хода.
                smuggle.award(conn, state, now, fresh["season_id"])
            rooms.add_points(conn, int(fresh["id"]), points)
            rooms.save(conn, int(fresh["id"]), status=status, state=state, now=now)

    def room_view(conn, room, viewer: int) -> dict:
        module = MODULES[room["game"]]
        seats = rooms.players(conn, int(room["id"]))
        seated = {int(p["account_id"]) for p in seats}
        present = present_among(seated)
        settings = json.loads(room["settings_json"])
        state = json.loads(room["state_json"])
        frames = shop.frames_for(conn, seated)
        config = games_admin.config(conn, room["season_id"])
        maximum = games_admin.limit(config, room["game"])
        enabled = config.get("enabled", {}).get(room["game"], True)
        bot_ids = {int(p["account_id"]) for p in seats if p["bot"]}
        names = {int(p["account_id"]): p["display_name"] for p in seats}
        game = module.view(state, viewer, settings, seated, rooms.utcnow())
        said = bots.say(room["game"], state, viewer, bot_ids, names) if bot_ids else []
        if said:
            game["bot_say"] = said
        # Кнопки ботов — только ведущему из персонала и только между партиями.
        manage = None
        if int(room["host_account_id"]) == viewer and can_manage(conn, viewer, int(room["season_id"])):
            manage = {"count": len(bot_ids), "can_change": not module.in_round(state),
                      "full": len(seated) >= maximum}
        return {
            "room": {
                "code": room["code"],
                "game": room["game"],
                "status": room["status"],
                "revision": int(room["revision"]),
                "host_account_id": int(room["host_account_id"]),
                "is_host": int(room["host_account_id"]) == viewer,
                "settings": settings,
                "joinable": enabled and len(seated) < maximum and module.joinable(room["status"], state),
                "min_players": module.MIN_PLAYERS,
                "max_players": maximum,
                "prize_stars": config.get("stars", 10) if room["game"] == "smuggle" and not bot_ids else 0,
                "training": bool(bot_ids),
            },
            "bots": manage,
            "you": viewer,
            "players": [
                {
                    "account_id": int(p["account_id"]),
                    "display_name": p["display_name"],
                    "seat": int(p["seat"]),
                    "score": int(p["score"]),
                    "present": int(p["account_id"]) in present or bool(p["bot"]),
                    "frame": frames.get(int(p["account_id"])),
                }
                for p in seats
            ],
            "game": game,
        }

    def member_room(conn, code: str, account_id: int):
        room = rooms.load_room(conn, code)
        if room is None or account_id not in seated_ids(conn, int(room["id"])):
            # Одинаковый ответ «нет такой» и «не ваша»: по нему нельзя
            # узнать, что комната с этим кодом существует.
            raise rooms.GameError("Комната не найдена.", 404)
        return room

    def act(code: str, account_id: int, handler):
        """Общий путь хода: блокировка, доводка до «сейчас», ход, запись."""
        mark_present(account_id)
        with database() as conn:
            with immediate_transaction(conn):
                room = member_room(conn, code, account_id)
                module = MODULES[room["game"]]
                rooms.require_enabled(conn, room["game"])
                state = json.loads(room["state_json"])
                settings = json.loads(room["settings_json"])
                seated = seated_ids(conn, int(room["id"]))
                now = rooms.utcnow()
                points = module.tick(state, seated, now)
                status, new_settings, more = handler(conn, module, room, state, settings, seated, now)
                for pid, amount in (more or {}).items():
                    points[pid] = points.get(pid, 0) + amount
                bots.mark_training(state, bots.seated(conn, int(room["id"])))
                if room["game"] == smuggle.GAME:
                    # Приз Контрабанды — настоящие ★: пишется в той же транзакции, что последний ход.
                    smuggle.award(conn, state, now, room["season_id"])
                if module.in_round(state):
                    # Миссия Тайного агента «сыграйте с целью за одним столом».
                    agent.note_room(conn, seated)
                rooms.add_points(conn, int(room["id"]), points)
                rooms.save(conn, int(room["id"]), status=status or room["status"], state=state,
                           now=now, settings=new_settings)
            return room_view(conn, rooms.load_room(conn, code), account_id)

    # --- комнаты --------------------------------------------------------------

    @app.get("/api/v4/games/rooms/current")
    def current_room(principal=Depends(current_principal)):
        mark_present(principal.account_id)
        with database() as conn:
            room = rooms.room_for_account(conn, principal.account_id)
            if room is not None:
                settle(conn, room)
                room = rooms.room_for_account(conn, principal.account_id)
            if room is None:
                return {"room": None, "switches": games_admin.switches(conn, principal.account_id)}
            return room_view(conn, room, principal.account_id)

    @app.post("/api/v4/games/rooms")
    def create_room(payload: RoomCreatePayload, principal=Depends(csrf_principal)):
        mark_present(principal.account_id)
        module = MODULES[payload.game]
        with database() as conn:
            with immediate_transaction(conn):
                sid = rooms.resolve_season(conn, principal.account_id)
                games_admin.require_entry(games_admin.config(conn, sid), payload.game)
                room = rooms.create_room(conn, principal.account_id, payload.game,
                                         dict(module.DEFAULT_SETTINGS), rooms.utcnow())
            return room_view(conn, room, principal.account_id)

    @app.post("/api/v4/games/rooms/join")
    def join_room(payload: RoomJoinPayload, principal=Depends(csrf_principal)):
        consume_join_slot(principal.account_id)
        mark_present(principal.account_id)
        with database() as conn:
            with immediate_transaction(conn):
                existing = rooms.load_room(conn, payload.code)
                if existing and rooms.is_season_member(conn, principal.account_id, existing["season_id"]):
                    seats = seated_ids(conn, existing["id"])
                    if principal.account_id not in seats:
                        config = games_admin.config(conn, existing["season_id"])
                        games_admin.require_entry(config, existing["game"])
                        if len(seats) >= games_admin.limit(config, existing["game"]):
                            raise rooms.GameError("Все места за столом заняты.", 409)
                room = rooms.join_room(
                    conn, principal.account_id, payload.code, rooms.utcnow(),
                    joinable=lambda r: MODULES[r["game"]].joinable(r["status"], json.loads(r["state_json"])),
                )
            return room_view(conn, room, principal.account_id)

    @app.get("/api/v4/games/rooms/{code}")
    def get_room(code: str, principal=Depends(current_principal)):
        mark_present(principal.account_id)
        with database() as conn:
            settle(conn, member_room(conn, code, principal.account_id))
            return room_view(conn, member_room(conn, code, principal.account_id), principal.account_id)

    @app.post("/api/v4/games/rooms/{code}/leave")
    def leave_room(code: str, principal=Depends(csrf_principal)):
        with database() as conn:
            with immediate_transaction(conn):
                member_room(conn, code, principal.account_id)
                rooms.leave_current(conn, principal.account_id, rooms.utcnow())
            return {"room": None, "switches": games_admin.switches(conn, principal.account_id)}

    @app.post("/api/v4/games/rooms/{code}/settings")
    def room_settings(code: str, body: dict[str, Any] | None = Body(default=None),
                      principal=Depends(csrf_principal)):
        def handler(conn, module, room, state, settings, seated, now):
            if int(room["host_account_id"]) != principal.account_id:
                raise rooms.GameError("Настройки меняет ведущий.", 403)
            if module.in_round(state):
                raise rooms.GameError("Настройки меняются между партиями.", 409)
            return None, module.settings_from(body), None
        return act(code, principal.account_id, handler)

    @app.post("/api/v4/games/rooms/{code}/bots")
    def room_bots(code: str, payload: BotsPayload, principal=Depends(csrf_principal)):
        mark_present(principal.account_id)
        with database() as conn:
            with immediate_transaction(conn):
                room = member_room(conn, code, principal.account_id)
                if (int(room["host_account_id"]) != principal.account_id
                        or not can_manage(conn, principal.account_id, int(room["season_id"]))):
                    raise rooms.GameError("Ботов сажает вожатый, который ведёт комнату.", 403)
                rooms.require_enabled(conn, room["game"])
                if MODULES[room["game"]].in_round(json.loads(room["state_json"])):
                    raise rooms.GameError("Ботов меняют между партиями.", 409)
                now = rooms.utcnow()
                if payload.add:
                    config = games_admin.config(conn, room["season_id"])
                    if len(seated_ids(conn, int(room["id"]))) >= games_admin.limit(config, room["game"]):
                        raise rooms.GameError("Все места за столом заняты.", 409)
                    bots.add(conn, int(room["id"]), now)
                else:
                    bots.remove(conn, int(room["id"]))
                rooms.touch(conn, int(room["id"]), now)
            return room_view(conn, rooms.load_room(conn, code), principal.account_id)

    @app.post("/api/v4/games/rooms/{code}/{game}/{action}")
    def game_action(code: str, game: str, action: str,
                    body: dict[str, Any] | None = Body(default=None),
                    principal=Depends(csrf_principal)):
        def handler(conn, module, room, state, settings, seated, now):
            if room["game"] != game:
                raise rooms.GameError("В этой комнате другая игра.", 404)
            if action == "start":
                config = games_admin.config(conn, room["season_id"])
                games_admin.require_entry(config, game)
                if len(seated) > games_admin.limit(config, game):
                    raise rooms.GameError("Слишком много игроков для нового лимита мест.", 409)
            if (action == "start" and game == "outage" and bots.seated(conn, int(room["id"]))
                    and state.get("technician_choice") not in seated):
                # С ботами техник — ведущий: иначе очередь дойдёт до бота, а человеку нечего делать.
                state["technician_choice"] = principal.account_id
            status, points = module.act(
                action, state, principal.account_id, body,
                seated=seated, host=int(room["host_account_id"]), now=now, settings=settings,
            )
            if game == smuggle.GAME and action == "start":
                state["prize_stars"] = config.get("stars", smuggle.content()["prize"]["stars"])
            return status, None, points
        return act(code, principal.account_id, handler)

    # --- выключатели ------------------------------------------------------------

    @app.get("/api/v4/games/switches")
    def game_switches(principal=Depends(current_principal)):
        with database() as conn:
            return {"switches": games_admin.switches(conn, principal.account_id)}

    @app.post("/api/v4/games/switches/{game}")
    def set_game_switch(game: str, payload: SwitchPayload, principal=Depends(architect_writer)):
        with database() as conn:
            with immediate_transaction(conn):
                rooms.set_switch(conn, game, payload.enabled, principal.account_id, rooms.utcnow())
            return {"switches": rooms.switches(conn)}

"""Season controls. Pausing never deletes rooms or interrupts moves."""
import json
from datetime import timedelta
from typing import Annotated

from fastapi import Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from . import rooms
from .auth import utc_text
from .db import immediate_transaction

# Only gate entry points. Answers, moves, settlement, exit and rollback stay available.
ENTRY = {
    "royale": ("royale/create", "royale/join", "royale/start"),
    "zombie": ("zombie/create", "zombie/join", "zombie/start"),
    "sabotage": ("sabotage/create", "sabotage/join", "sabotage/start"),
    "agent": ("agent/join", "agent/start"),
    "market": ("market/join", "market/offer", "market/accept"),
    "duel": ("capture/duels/offer", "capture/duels/join"),
    "capture": ("capture/points/{code}/challenge", "capture/new-war"),
}
ROUTES = {"/api/v4/"+path: game for game, paths in ENTRY.items() for path in paths}


class Controls(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    revision: int = Field(ge=0)
    enabled: dict[str, bool]
    seats: dict[str, Annotated[int, Field(ge=2, le=rooms.MAX_PLAYERS)]]
    stars: int = Field(ge=0, le=50)


def config(conn, sid):
    row = conn.execute("SELECT json_extract(metadata_json,'$.game_controls') FROM v4_seasons WHERE id=?",
                       (sid,)).fetchone()
    return json.loads(row[0]) if row and row[0] else {}


def require_entry(settings, game):
    if not settings.get("enabled", {}).get(game, True):
        raise HTTPException(409, "Новые партии и вход временно закрыты организатором.")


# «Контрабанда» рассчитана на 3–6: раундов столько, сколько игроков, ввосьмером это долго.
SEATS = {"smuggle": 6}


def default_seats(game):
    return SEATS.get(game, rooms.MAX_PLAYERS)


def limit(settings, game):
    return settings.get("seats", {}).get(game, default_seats(game))


def switches(conn, actor):
    result = rooms.switches(conn)
    try:
        sid = rooms.resolve_season(conn, actor)
    except rooms.GameError:
        return result
    flags = config(conn, sid).get("enabled", {})
    return {k: v and flags.get(k, True) for k, v in result.items()}


def register(app, database, reader, writer, modules):
    minimum = {key: module.MIN_PLAYERS for key, module in modules.items()}
    keys = set(minimum) | set(ENTRY)

    def read(conn, sid):
        row = conn.execute("SELECT status,metadata_json FROM v4_seasons WHERE id=?", (sid,)).fetchone()
        if not row:
            raise HTTPException(404, "Сезон не найден")
        meta = json.loads(row["metadata_json"] or "{}")
        defaults = dict(revision=0, enabled=dict.fromkeys(sorted(keys), True),
                        seats={key: default_seats(key) for key in minimum},
                        stars=modules["smuggle"].content()["prize"]["stars"])
        return row["status"], meta, meta.get("game_controls", defaults)

    def summary(conn, sid):
        status, _, values = read(conn, sid)
        cutoff = rooms.iso(rooms.utcnow() - timedelta(minutes=rooms.ROOM_IDLE_MINUTES))
        counts = dict(conn.execute("""SELECT game,count(*) FROM v4_game_rooms
            WHERE season_id=? AND last_activity_at>=? GROUP BY game""", (sid, cutoff)))
        return dict(settings=values, minimum=minimum, maximum=rooms.MAX_PLAYERS,
                    rooms=counts, global_enabled=rooms.switches(conn), editable=status in ("draft","active"))

    @app.get("/api/v4/admin/games/{sid}")
    def overview(sid: int, user=Depends(reader)):
        if not (user.has_global_role("architect") or user.has_global_role("system_admin")):
            raise HTTPException(403, "Требуются права Марка Альбертовича")
        with database() as conn:
            conn.execute("BEGIN")
            return summary(conn, sid)

    @app.put("/api/v4/admin/games/{sid}")
    def update(sid: int, cmd: Controls, user=Depends(writer)):
        if cmd.enabled.keys() != keys or cmd.seats.keys() != minimum.keys():
            raise HTTPException(422, "Обновите список игр")
        if any(cmd.seats[k] < n for k,n in minimum.items()):
            raise HTTPException(422, "За столом недостаточно мест для старта")
        with database() as conn, immediate_transaction(conn):
            status, meta, before = read(conn, sid)
            if status not in ("draft", "active") or before["revision"] != cmd.revision:
                raise HTTPException(409, "Сезон закрыт или настройки изменились. Обновите список.")
            after = dict(cmd.model_dump(), revision=cmd.revision+1)
            meta["game_controls"] = after
            conn.execute("UPDATE v4_seasons SET metadata_json=?,updated_at=? WHERE id=?",
                         (json.dumps(meta, ensure_ascii=False), utc_text(), sid))
            conn.execute("""INSERT INTO v4_audit_log(actor_account_id,season_id,action,entity_type,entity_id,
                         before_json,after_json) VALUES (?,?,'games.settings','season',?,?,?)""",
                         (user.account_id, sid, str(sid), json.dumps(before), json.dumps(after)))
            return summary(conn, sid)

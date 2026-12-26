"""Комнаты: вожатый расселяет детей, ребёнок видит свою комнату и соседей.

Расселять можно и до запуска поездки, но дети увидят комнаты только после него:
иначе черновик расселения превратится в просьбы о переезде. Чужие комнаты
ребёнок не видит — только имена тех, кто живёт с ним.
"""
from __future__ import annotations

import re
from contextlib import closing

from fastapi import Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from . import cases
from .db import connect_database, immediate_transaction


class Place(BaseModel):
    model_config = ConfigDict(extra="forbid")
    account_ids: list[int] = Field(min_length=1, max_length=50)
    room: str | None = Field(default=None, max_length=24)     # None — убрать из комнаты


# «5А» с русской раскладки и «5A» с английской — одна и та же комната.
TWINS = str.maketrans("АВЕКМНОРСТХ", "ABEKMHOPCTX")


def clean_room(text: str) -> str:
    room = " ".join(text.replace("№", " ").split()).upper().translate(TWINS)
    if not 1 <= len(room) <= 12 or not any(c.isalnum() for c in room):
        raise cases.CaseError("Напишите номер комнаты, до 12 знаков.")
    return room


def natural(room: str) -> list:
    """512 раньше 1024, 5-9 раньше 5-10."""
    return [(0, int(part), "") if part.isdecimal() else (1, 0, part) for part in re.findall(r"\d+|\D+", room)]


def people(db, season_id: int) -> list[dict]:
    """Дети поездки (вожатых не расселяем) с комнатой и отрядом."""
    return [dict(row) for row in db.execute(f"""
        SELECT a.id, a.display_name AS name, g.name AS squad, p.room
        FROM v4_season_memberships m JOIN v4_accounts a ON a.id=m.account_id
        LEFT JOIN v4_group_memberships gm ON gm.season_membership_id=m.id
            AND gm.left_at IS NULL AND gm.membership_role IN ('member','leader')
        LEFT JOIN v4_groups g ON g.id=gm.group_id
        LEFT JOIN v4_dorm_places p ON p.season_id=m.season_id AND p.account_id=m.account_id
        WHERE m.season_id=? AND m.status='active' AND a.status='active' AND NOT {cases.STAFF_ROLE_SQL}
        ORDER BY a.display_name, a.id""", (season_id, season_id))]


def rooms(db, season_id: int) -> dict[str, str]:
    """Номер комнаты по id участника — для перекличек."""
    return {str(row["account_id"]): row["room"] for row in db.execute(
        "SELECT account_id, room FROM v4_dorm_places WHERE season_id=?", (season_id,))}


def view(db, account_id: int, season_id: int) -> dict:
    season = db.execute("SELECT * FROM v4_seasons WHERE id=?", (season_id,)).fetchone()
    manage = bool(season) and cases.can_manage(db, account_id, season_id)
    member = bool(season) and db.execute("""SELECT 1 FROM v4_season_memberships
        WHERE season_id=? AND account_id=? AND status IN ('active','completed')""",
                                         (season_id, account_id)).fetchone()
    if not manage and not member:
        raise cases.CaseError("Вы не участник этой поездки.", 403)
    everyone = people(db, season_id)
    if manage:
        rooms = {}
        for one in everyone:
            if one["room"]:
                rooms.setdefault(one["room"], []).append(one)
        return dict(manage=True, open=season["status"] in ("draft", "active"), live=season["status"] != "draft",
                    rooms=[dict(room=room, people=rooms[room]) for room in sorted(rooms, key=natural)],
                    loose=[one for one in everyone if not one["room"]])
    room = next((one["room"] for one in everyone if one["id"] == account_id), None)
    if season["status"] == "draft":
        room = None
    return dict(manage=False, room=room,
                mates=[one["name"] for one in everyone if room and one["room"] == room and one["id"] != account_id])


def place(db, actor: int, season_id: int, data: Place, request_id=None):
    if not db.execute("SELECT 1 FROM v4_seasons WHERE id=?", (season_id,)).fetchone() \
            or not cases.can_manage(db, actor, season_id):
        raise cases.CaseError("Расселяет только вожатый.", 403)
    status = db.execute("SELECT status FROM v4_seasons WHERE id=?", (season_id,)).fetchone()["status"]
    if status not in ("draft", "active"):
        raise cases.CaseError("Поездка закрыта: комнаты больше не меняются.", 409)
    room = clean_room(data.room) if data.room is not None else None
    before = {one["id"]: one["room"] for one in people(db, season_id)}
    for account_id in dict.fromkeys(data.account_ids):
        if account_id not in before:
            raise cases.CaseError("Участника уже нет в поездке. Обновите список.", 409)
        if before[account_id] == room:
            continue
        if room is None:
            db.execute("DELETE FROM v4_dorm_places WHERE season_id=? AND account_id=?", (season_id, account_id))
        else:
            db.execute("""INSERT INTO v4_dorm_places(season_id, account_id, room, placed_by_account_id)
                VALUES (?,?,?,?) ON CONFLICT(season_id, account_id) DO UPDATE SET room=excluded.room,
                placed_by_account_id=excluded.placed_by_account_id,
                placed_at=strftime('%Y-%m-%dT%H:%M:%fZ', 'now')""", (season_id, account_id, room, actor))
        db.execute("""INSERT INTO v4_audit_log(actor_account_id, season_id, action, entity_type, entity_id,
                request_id, before_json, after_json) VALUES (?,?,'dorm.place','account',?,?,?,?)""",
                   (actor, season_id, str(account_id), request_id,
                    cases.encoded({"room": before[account_id]}), cases.encoded({"room": room})))


def register_dorm(app, current, csrf):
    path = "/api/v4/seasons/{season_id}/dorm"

    @app.get(path)
    def read(season_id: int, user=Depends(current)):
        with closing(connect_database(app.state.db_path)) as db:
            db.execute("BEGIN")
            try:
                return view(db, user.account_id, season_id)
            except cases.CaseError as exc:
                raise HTTPException(exc.status, str(exc)) from exc

    @app.post(path)
    def write(season_id: int, payload: Place, user=Depends(csrf)):
        with closing(connect_database(app.state.db_path)) as db:
            try:
                with immediate_transaction(db):
                    place(db, user.account_id, season_id, payload)
                    return view(db, user.account_id, season_id)
            except cases.CaseError as exc:
                raise HTTPException(exc.status, str(exc)) from exc

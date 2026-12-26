"""Знакомство с вожатыми и квиз открываются, когда это назначит Марк Альбертович.

Момент открытия лежит в metadata_json сезона (welcome_at, UTC). До него дети
знакомства не видят; повторить его по кнопке можно неделю после открытия.
"""
from __future__ import annotations

from contextlib import closing
from datetime import datetime, timedelta, timezone

from fastapi import Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from . import cases
from .db import connect_database, immediate_transaction

REPLAY = timedelta(days=7)


class Schedule(BaseModel):
    model_config = ConfigDict(extra="forbid")
    in_minutes: int | None = Field(ge=0, le=7 * 24 * 60)   # None — закрыть обратно


def opens_at(db, season_id: int) -> datetime | None:
    row = db.execute("SELECT json_extract(metadata_json,'$.welcome_at') FROM v4_seasons WHERE id=?",
                     (season_id,)).fetchone()
    return datetime.fromisoformat(row[0]) if row and row[0] else None


def is_open(db, season_id: int) -> bool:
    at = opens_at(db, season_id)
    return at is not None and at <= datetime.now(timezone.utc)


def state(db, season_id: int) -> dict:
    at, now = opens_at(db, season_id), datetime.now(timezone.utc)
    opened = at is not None and at <= now
    return {"opens_at": at.isoformat() if at else None, "open": opened,
            "replay": opened and now < at + REPLAY}


def organizer(user) -> bool:
    return user.has_global_role("architect") or user.has_global_role("system_admin")


def register_welcome(app, current, writer):
    def database():
        return closing(connect_database(app.state.db_path))

    @app.get("/api/v4/seasons/{season_id}/welcome")
    def read(season_id: int, user=Depends(current)):
        with database() as db:
            member = db.execute("""SELECT 1 FROM v4_season_memberships
                WHERE season_id=? AND account_id=? AND status='active'""", (season_id, user.account_id)).fetchone()
            if not member and not organizer(user) and not cases.can_manage(db, user.account_id, season_id):
                raise HTTPException(403, "Вы не участник этой поездки.")
            return {**state(db, season_id), "manage": organizer(user)}

    @app.post("/api/v4/seasons/{season_id}/welcome")
    def schedule(season_id: int, payload: Schedule, user=Depends(writer)):
        with database() as db, immediate_transaction(db):
            if not db.execute("SELECT 1 FROM v4_seasons WHERE id=? AND status IN ('draft','active')",
                              (season_id,)).fetchone():
                raise HTTPException(409, "Эта поездка уже завершена или не найдена.")
            if payload.in_minutes is None:
                db.execute("UPDATE v4_seasons SET metadata_json=json_remove(COALESCE(metadata_json,'{}'),'$.welcome_at') "
                           "WHERE id=?", (season_id,))
            else:
                at = datetime.now(timezone.utc) + timedelta(minutes=payload.in_minutes)
                db.execute("UPDATE v4_seasons SET metadata_json=json_set(COALESCE(metadata_json,'{}'),'$.welcome_at',?) "
                           "WHERE id=?", (at.isoformat(timespec="seconds"), season_id))
            result = state(db, season_id)
            db.execute("""INSERT INTO v4_audit_log(actor_account_id,season_id,action,entity_type,entity_id,after_json)
                VALUES (?,?,'welcome.schedule','season',?,?)""",
                       (user.account_id, season_id, str(season_id), cases.encoded(result)))
            return {**result, "manage": True}

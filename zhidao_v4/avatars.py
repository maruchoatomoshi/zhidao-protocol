"""Свои аватарки участников.

Телефон сам обрезает фото в квадрат и сжимает, сервер принимает только
небольшой JPEG. Видят его участники тех же поездок и штат; вожатый может
убрать чужую аватарку, это пишется в журнал.
"""
from __future__ import annotations

import base64
import hashlib
from contextlib import closing

from fastapi import Depends, HTTPException, Response
from pydantic import BaseModel, ConfigDict, Field

from . import cases
from .db import connect_database, immediate_transaction

LIMIT = 150 * 1024


class Picture(BaseModel):
    model_config = ConfigDict(extra="forbid")
    image: str = Field(min_length=8, max_length=210000)   # JPEG в base64


class Target(BaseModel):
    model_config = ConfigDict(extra="forbid")
    account_id: int = Field(gt=0)


def jpeg(data: str) -> bytes:
    try:
        raw = base64.b64decode(data, validate=True)
    except ValueError:
        raise HTTPException(422, "Фото повреждено. Выбери ещё раз.")
    if len(raw) > LIMIT or not raw.startswith(b"\xff\xd8\xff") or not raw.endswith(b"\xff\xd9"):
        raise HTTPException(422, "Фото не подошло. Выбери другое.")
    return raw


def tag(db, account_id: int):
    row = db.execute("SELECT hash FROM v4_avatars WHERE account_id=?", (account_id,)).fetchone()
    return row["hash"] if row else None


def may_see(db, user, account_id: int) -> bool:
    if user.account_id == account_id or any(role.code != "participant" for role in user.roles):
        return True
    return bool(db.execute("""SELECT 1 FROM v4_season_memberships mine
        JOIN v4_season_memberships theirs ON theirs.season_id=mine.season_id
        WHERE mine.account_id=? AND theirs.account_id=? AND mine.status='active'""",
                           (user.account_id, account_id)).fetchone())


def register_avatars(app, current, csrf):
    def database():
        return closing(connect_database(app.state.db_path))

    @app.get("/api/v4/me/avatar")
    def mine(user=Depends(current)):
        with database() as db:
            return {"account_id": user.account_id, "hash": tag(db, user.account_id)}

    @app.post("/api/v4/me/avatar")
    def save(payload: Picture, user=Depends(csrf)):
        raw = jpeg(payload.image)
        digest = hashlib.sha256(raw).hexdigest()[:16]
        with database() as db, immediate_transaction(db):
            db.execute("""INSERT INTO v4_avatars(account_id,image,hash) VALUES (?,?,?)
                ON CONFLICT(account_id) DO UPDATE SET image=excluded.image, hash=excluded.hash,
                    updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')""", (user.account_id, raw, digest))
        return {"account_id": user.account_id, "hash": digest}

    @app.post("/api/v4/me/avatar/remove")
    def drop(user=Depends(csrf)):
        with database() as db, immediate_transaction(db):
            db.execute("DELETE FROM v4_avatars WHERE account_id=?", (user.account_id,))
        return {"account_id": user.account_id, "hash": None}

    @app.get("/api/v4/avatars/{account_id}")
    def show(account_id: int, user=Depends(current)):
        with database() as db:
            row = db.execute("SELECT image FROM v4_avatars WHERE account_id=?", (account_id,)).fetchone()
            if not row or not may_see(db, user, account_id):
                raise HTTPException(404, "Аватарки нет")
        return Response(row["image"], media_type="image/jpeg", headers={"X-Content-Type-Options": "nosniff"})

    @app.post("/api/v4/seasons/{season_id}/avatar/remove")
    def moderate(season_id: int, payload: Target, user=Depends(csrf)):
        with database() as db, immediate_transaction(db):
            try:
                cases.authorize(db, user.account_id, season_id, manage=True)
            except cases.CaseError as exc:
                raise HTTPException(exc.status, str(exc)) from exc
            if not db.execute("SELECT 1 FROM v4_season_memberships WHERE season_id=? AND account_id=?",
                              (season_id, payload.account_id)).fetchone():
                raise HTTPException(404, "Такого участника нет.")
            if db.execute("DELETE FROM v4_avatars WHERE account_id=?", (payload.account_id,)).rowcount:
                db.execute("""INSERT INTO v4_audit_log(actor_account_id,season_id,action,entity_type,entity_id)
                    VALUES (?,?,'avatar.remove','account',?)""",
                           (user.account_id, season_id, str(payload.account_id)))
        return {"account_id": payload.account_id, "hash": None}

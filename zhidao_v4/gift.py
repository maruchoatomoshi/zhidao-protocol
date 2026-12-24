"""Подарочный код.

Вожатый запускает код и объявляет его вслух; звёзды получают те участники, кто
успел ввести, пока есть места и не вышло время. Активный код в сезоне один.
Текст кода участникам не отдаётся никогда — только штату.
"""
from __future__ import annotations

import secrets
import time
from collections import defaultdict, deque
from contextlib import closing
from datetime import datetime, timedelta

from fastapi import Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from . import cases
from .auth import utc_now, utc_text
from .db import connect_database, immediate_transaction

OPERATION = "gift.code"
MISS_LIMIT, MISS_WINDOW = 5, 600  # неверных попыток за десять минут


class NewCode(BaseModel):
    model_config = ConfigDict(extra="forbid")
    reward: int = Field(ge=1, le=50, strict=True)
    places: int = Field(ge=1, le=200, strict=True)
    minutes: int = Field(ge=1, le=180, strict=True)
    code: str = Field(default="", max_length=20)


class Claim(BaseModel):
    model_config = ConfigDict(extra="forbid")
    code: str = Field(min_length=1, max_length=40)


def normalized(value: str) -> str:
    return "".join(value.split()).upper()


def participant(db, account_id: int, season_id: int) -> bool:
    """Участник, а не штат: призы только детям."""
    return not cases.can_manage(db, account_id, season_id) and bool(db.execute(
        "SELECT 1 FROM v4_season_memberships WHERE season_id=? AND account_id=? AND status='active'",
        (season_id, account_id)).fetchone())


def rows(db, season_id: int, limit: int = 20):
    return db.execute("""SELECT c.*, (SELECT COUNT(*) FROM v4_gift_claims g WHERE g.code_id=c.id) AS taken
        FROM v4_gift_codes c WHERE c.season_id=? ORDER BY c.id DESC LIMIT ?""", (season_id, limit)).fetchall()


def running(row, now: str) -> bool:
    return row["stopped_at"] is None and row["expires_at"] > now and row["taken"] < row["places"]


def active(db, account_id: int, season_id: int):
    """Что можно показать участнику: без самого кода."""
    latest = rows(db, season_id, 1)
    if not latest or not running(latest[0], utc_text()):
        return None
    row = latest[0]
    claimed = bool(db.execute("SELECT 1 FROM v4_gift_claims WHERE code_id=? AND account_id=?",
                              (row["id"], account_id)).fetchone())
    return dict(id=row["id"], reward=row["reward"], left=row["places"] - row["taken"], claimed=claimed)


def view(db, account_id: int, season_id: int) -> dict:
    manage = cases.can_manage(db, account_id, season_id)
    if not manage:
        if not participant(db, account_id, season_id):
            raise cases.CaseError("Вы не участник этой поездки.", 403)
        return dict(manage=False, active=active(db, account_id, season_id), history=[])
    now = utc_text()
    history = [dict(id=r["id"], code=r["code"], reward=r["reward"], places=r["places"], taken=r["taken"],
                    running=running(r, now),
                    seconds_left=max(0, int((datetime.fromisoformat(r["expires_at"].replace("Z", "+00:00"))
                                             - utc_now()).total_seconds())))
               for r in rows(db, season_id)]
    current = history[0] if history and history[0]["running"] else None
    return dict(manage=True, active=current, history=history)


def require_staff(db, account_id: int, season_id: int):
    if not cases.can_manage(db, account_id, season_id):
        raise cases.CaseError("Код запускает вожатый.", 403)


def stop(db, season_id: int):
    db.execute("UPDATE v4_gift_codes SET stopped_at=? WHERE season_id=? AND stopped_at IS NULL",
               (utc_text(), season_id))


def create(db, actor: int, season_id: int, new: NewCode):
    require_staff(db, actor, season_id)
    season = db.execute("SELECT status FROM v4_seasons WHERE id=?", (season_id,)).fetchone()
    if not season or season["status"] != "active":
        raise cases.CaseError("Коды работают, когда поездка запущена.", 409)
    code = normalized(new.code) or f"{secrets.randbelow(9000) + 1000}"
    if not 3 <= len(code) <= 20:
        raise cases.CaseError("Код — от 3 до 20 знаков.", 400)
    stop(db, season_id)
    db.execute("""INSERT INTO v4_gift_codes(season_id, code, reward, places, expires_at, created_by_account_id)
        VALUES (?,?,?,?,?,?)""", (season_id, code, new.reward, new.places,
                                  utc_text(utc_now() + timedelta(minutes=new.minutes)), actor))


def claim(db, account_id: int, season_id: int, text: str) -> dict | None:
    """None — такого кода нет (считаем промах), иначе начисление."""
    season = db.execute("SELECT status FROM v4_seasons WHERE id=?", (season_id,)).fetchone()
    if not season or season["status"] != "active":
        raise cases.CaseError("Коды работают, когда поездка запущена.", 409)
    if not participant(db, account_id, season_id):
        raise cases.CaseError("Звёзды по коду получают только участники.", 403)
    code = normalized(text)
    row = next((r for r in rows(db, season_id) if r["code"] == code), None)
    if not row:
        return None
    if db.execute("SELECT 1 FROM v4_gift_claims WHERE code_id=? AND account_id=?",
                  (row["id"], account_id)).fetchone():
        raise cases.CaseError("Этот код у тебя уже есть.", 409)
    if row["taken"] >= row["places"]:
        raise cases.CaseError("Опоздал: все награды по этому коду разобрали.", 409)
    if not running(row, utc_text()):
        raise cases.CaseError("Время этого кода вышло.", 409)
    db.execute("INSERT INTO v4_gift_claims(code_id, account_id) VALUES (?,?)", (row["id"], account_id))
    cases.ensure_wallet(db, account_id, season_id)
    db.execute("UPDATE v4_case_wallets SET stars=stars+? WHERE season_id=? AND account_id=?",
               (row["reward"], season_id, account_id))
    wallet = db.execute("SELECT stars,scans,rep FROM v4_case_wallets WHERE season_id=? AND account_id=?",
                        (season_id, account_id)).fetchone()
    db.execute("""INSERT INTO v4_economy_operations(season_id,account_id,actor_account_id,operation,
            stars_delta,scans_delta,rep_delta,stars_after,scans_after,rep_after,details_json)
        VALUES (?,?,?,?,?,0,0,?,?,?,?)""",
               (season_id, account_id, row["created_by_account_id"], OPERATION, row["reward"],
                wallet["stars"], wallet["scans"], wallet["rep"], cases.encoded({"code_id": row["id"]})))
    return dict(stars=row["reward"], balance=wallet["stars"])


def register_gift(app, current, csrf):
    misses: defaultdict = defaultdict(deque)

    def run(work, write=False):
        with closing(connect_database(app.state.db_path)) as db:
            try:
                if write:
                    with immediate_transaction(db):
                        return work(db)
                db.execute("BEGIN")
                return work(db)
            except cases.CaseError as exc:
                raise HTTPException(exc.status, str(exc)) from exc

    base = "/api/v4/seasons/{season_id}/gift"

    @app.get(base)
    def read(season_id: int, user=Depends(current)):
        return run(lambda db: view(db, user.account_id, season_id))

    @app.post(base)
    def start(season_id: int, payload: NewCode, user=Depends(csrf)):
        def work(db):
            create(db, user.account_id, season_id, payload)
            return view(db, user.account_id, season_id)
        return run(work, write=True)

    @app.post(base + "/stop")
    def halt(season_id: int, user=Depends(csrf)):
        def work(db):
            require_staff(db, user.account_id, season_id)
            stop(db, season_id)
            return view(db, user.account_id, season_id)
        return run(work, write=True)

    @app.post(base + "/claim")
    def take(season_id: int, payload: Claim, user=Depends(csrf)):
        bucket = misses[(season_id, user.account_id)]
        while bucket and time.monotonic() - bucket[0] > MISS_WINDOW:
            bucket.popleft()
        if len(bucket) >= MISS_LIMIT:
            raise HTTPException(429, "Слишком много неверных кодов. Подожди десять минут.")
        result = run(lambda db: claim(db, user.account_id, season_id, payload.code), write=True)
        if result is None:
            bucket.append(time.monotonic())
            raise HTTPException(404, "Такого кода нет. Проверь ещё раз.")
        return result

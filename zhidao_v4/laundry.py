"""Запись на стирку.

Расписание целиком задаёт вожатый: день, время и сколько машин (мест). Участник
занимает одно место и, пока это время не прошло, второе занять не может —
чтобы один не разобрал всю неделю. Звёзд и наград тут нет.
"""
from __future__ import annotations

from contextlib import closing
from datetime import date, datetime, timedelta
from zoneinfo import ZoneInfo

from fastapi import Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from . import cases
from .db import connect_database, immediate_transaction


class NewSlot(BaseModel):
    model_config = ConfigDict(extra="forbid")
    day: str = Field(pattern=r"^\d{4}-\d{2}-\d{2}$")
    time: str = Field(pattern=r"^([01]\d|2[0-3]):[0-5]\d$")
    places: int = Field(ge=1, le=20, strict=True)
    days: int = Field(default=1, ge=1, le=31, strict=True)


class Who(BaseModel):
    model_config = ConfigDict(extra="forbid")
    account_id: int | None = Field(default=None, gt=0, strict=True)


def now_in(season) -> datetime:
    return datetime.now(ZoneInfo(season["timezone"] or "Asia/Shanghai"))


def load(db, account_id: int, season_id: int):
    season = db.execute("SELECT * FROM v4_seasons WHERE id=?", (season_id,)).fetchone()
    manage = bool(season) and cases.can_manage(db, account_id, season_id)
    if not season or (not manage and not db.execute(
            "SELECT 1 FROM v4_season_memberships WHERE season_id=? AND account_id=? AND status='active'",
            (season_id, account_id)).fetchone()):
        raise cases.CaseError("Вы не участник этой поездки.", 403)
    return season, manage


def editable(season):
    if season["status"] not in ("draft", "active"):
        raise cases.CaseError("Поездка закрыта: стирка больше не меняется.", 409)


def view(db, account_id: int, season_id: int) -> dict:
    season, manage = load(db, account_id, season_id)
    now = now_in(season)
    today, clock = now.date().isoformat(), now.strftime("%H:%M")
    slots = [dict(row, taken=0, mine=False, past=(row["day"], row["starts"]) < (today, clock), names=[])
             for row in db.execute("""SELECT id, day, starts, places FROM v4_laundry_slots
                 WHERE season_id=? AND day>=? ORDER BY day, starts""", (season_id, today))]
    by_id = {slot["id"]: slot for slot in slots}
    for row in db.execute("""SELECT b.slot_id, b.account_id, a.display_name FROM v4_laundry_bookings b
            JOIN v4_laundry_slots s ON s.id=b.slot_id JOIN v4_accounts a ON a.id=b.account_id
            WHERE s.season_id=? AND s.day>=? ORDER BY b.created_at, b.account_id""", (season_id, today)):
        slot = by_id[row["slot_id"]]
        slot["taken"] += 1
        slot["mine"] = slot["mine"] or row["account_id"] == account_id
        if manage:
            slot["names"].append(dict(id=row["account_id"], name=row["display_name"]))
    return dict(manage=manage, today=today, open=season["status"] == "active",
                first=season["starts_on"], last=season["ends_on"], slots=slots)


def add(db, actor: int, season_id: int, new: NewSlot):
    season, manage = load(db, actor, season_id)
    if not manage:
        raise cases.CaseError("Время стирки задаёт вожатый.", 403)
    editable(season)
    try:
        first = date.fromisoformat(new.day)
    except ValueError:
        raise cases.CaseError("Такой даты нет.", 400) from None
    if first < now_in(season).date():
        raise cases.CaseError("Этот день уже прошёл.", 400)
    last = season["ends_on"]
    if season["starts_on"] and new.day < season["starts_on"] or last and new.day > last:
        raise cases.CaseError("Этот день не входит в даты поездки.", 400)
    for shift in range(new.days):
        day = (first + timedelta(days=shift)).isoformat()
        if last and day > last:
            break
        db.execute("""INSERT INTO v4_laundry_slots(season_id, day, starts, places, created_by_account_id)
            VALUES (?,?,?,?,?) ON CONFLICT(season_id, day, starts) DO UPDATE SET places=excluded.places""",
                   (season_id, day, new.time, new.places, actor))


def slot_of(db, season_id: int, slot_id: int):
    slot = db.execute("SELECT * FROM v4_laundry_slots WHERE id=? AND season_id=?", (slot_id, season_id)).fetchone()
    if not slot:
        raise cases.CaseError("Этого времени уже нет.", 404)
    return slot


def book(db, actor: int, season_id: int, slot_id: int):
    season, manage = load(db, actor, season_id)
    if season["status"] != "active":
        raise cases.CaseError("Запись откроется, когда начнётся поездка.", 409)
    slot = slot_of(db, season_id, slot_id)
    now = now_in(season)
    moment = (now.date().isoformat(), now.strftime("%H:%M"))
    if (slot["day"], slot["starts"]) < moment:
        raise cases.CaseError("Это время уже прошло.", 409)
    held = db.execute("""SELECT s.id FROM v4_laundry_bookings b JOIN v4_laundry_slots s ON s.id=b.slot_id
        WHERE b.account_id=? AND s.season_id=? AND (s.day>? OR s.day=? AND s.starts>=?)""",
                      (actor, season_id, moment[0], moment[0], moment[1])).fetchone()
    if held:
        if held["id"] == slot_id:
            return
        raise cases.CaseError("У тебя уже есть запись. Сначала отмени её.", 409)
    taken = db.execute("SELECT COUNT(*) FROM v4_laundry_bookings WHERE slot_id=?", (slot_id,)).fetchone()[0]
    if taken >= slot["places"]:
        raise cases.CaseError("Свободных мест уже нет. Выбери другое время.", 409)
    db.execute("INSERT INTO v4_laundry_bookings(slot_id, account_id) VALUES (?,?)", (slot_id, actor))


def cancel(db, actor: int, season_id: int, slot_id: int, account_id: int | None):
    season, manage = load(db, actor, season_id)
    editable(season)
    slot_of(db, season_id, slot_id)
    target = account_id or actor
    if target != actor and not manage:
        raise cases.CaseError("Чужую запись снимает только вожатый.", 403)
    db.execute("DELETE FROM v4_laundry_bookings WHERE slot_id=? AND account_id=?", (slot_id, target))


def remove(db, actor: int, season_id: int, slot_id: int):
    season, manage = load(db, actor, season_id)
    if not manage:
        raise cases.CaseError("Время стирки задаёт вожатый.", 403)
    editable(season)
    slot_of(db, season_id, slot_id)
    db.execute("DELETE FROM v4_laundry_slots WHERE id=?", (slot_id,))


def register_laundry(app, current, csrf):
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

    def change(user, season_id, work):
        def done(db):
            work(db)
            return view(db, user.account_id, season_id)
        return run(done, write=True)

    base = "/api/v4/seasons/{season_id}/laundry"

    @app.get(base)
    def read(season_id: int, user=Depends(current)):
        return run(lambda db: view(db, user.account_id, season_id))

    @app.post(base + "/slots")
    def create(season_id: int, payload: NewSlot, user=Depends(csrf)):
        return change(user, season_id, lambda db: add(db, user.account_id, season_id, payload))

    @app.post(base + "/slots/{slot_id}/book")
    def take(season_id: int, slot_id: int, user=Depends(csrf)):
        return change(user, season_id, lambda db: book(db, user.account_id, season_id, slot_id))

    @app.post(base + "/slots/{slot_id}/cancel")
    def release(season_id: int, slot_id: int, payload: Who, user=Depends(csrf)):
        return change(user, season_id, lambda db: cancel(db, user.account_id, season_id, slot_id, payload.account_id))

    @app.post(base + "/slots/{slot_id}/remove")
    def delete(season_id: int, slot_id: int, user=Depends(csrf)):
        return change(user, season_id, lambda db: remove(db, user.account_id, season_id, slot_id))

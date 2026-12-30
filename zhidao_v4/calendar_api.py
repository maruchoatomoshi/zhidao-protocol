"""Trip schedule in the private season metadata. Never return it via the public season list."""
import json
from contextlib import closing
from datetime import date, datetime
from typing import Literal
from uuid import uuid4
from zoneinfo import ZoneInfo

from fastapi import Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from .auth import utc_text
from .db import connect_database, immediate_transaction


class Activity(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    day: date
    start: str = Field(pattern=r"^([01][0-9]|2[0-3]):[0-5][0-9]$")
    end: str = Field(pattern=r"^([01][0-9]|2[0-3]):[0-5][0-9]$")
    title: str = Field(min_length=1, max_length=100)
    kind: Literal["tour", "lesson", "meal", "free", "other"]
    place: str = Field(default="", max_length=120)
    group: int | None = Field(default=None, gt=0)


class Change(BaseModel):
    model_config = ConfigDict(extra="forbid")
    revision: int = Field(ge=1)
    action: Literal["start", "pause", "resume", "close", "archive", "save", "remove"]
    event_id: str | None = Field(default=None, pattern="^[0-9a-f]{32}$")
    event: Activity | None = None
    opens_on: date | None = None    # с какого дня начинается сезон для ребят


def check(ok, text, status=409):
    if not ok:
        raise HTTPException(status, text)


def read(db, sid):
    row = db.execute("SELECT * FROM v4_seasons WHERE id=?", (sid,)).fetchone()
    check(row, "Сезон не найден", 404)
    meta = json.loads(row["metadata_json"] or "{}")
    check(isinstance(meta, dict), "Формат настроек сезона не поддерживается")
    return row, meta


def phase(row, meta):
    return "paused" if row["status"] == "draft" and meta.get("trip_paused") else row["status"]


def local(row):
    now = datetime.now(ZoneInfo(row["timezone"]))
    return dict(today=now.date().isoformat(), time=now.strftime("%H:%M"), timezone=row["timezone"])


def change(db, sid, cmd, actor):
    row, meta = read(db, sid)
    check(row["revision"] == cmd.revision, "Сезон изменился. Обновите панель и повторите.")
    current = phase(row, meta)
    action = cmd.action
    events = meta.setdefault("trip_events", [])
    now = utc_text()
    status = row["status"]
    event_id = cmd.event_id
    if action in ("save", "remove"):
        check(current in ("draft", "active", "paused"), "Расписание закрыто")
        if event_id:
            check(any(e["id"] == event_id for e in events), "Событие не найдено", 404)
            events[:] = [e for e in events if e["id"] != event_id]
        if action == "save":
            check(cmd.event, "Заполните событие", 400)
            item = cmd.event.model_dump(mode="json")
            check(row["starts_on"] and row["ends_on"] and
                  row["starts_on"] <= item["day"] <= row["ends_on"], "Дата вне поездки", 400)
            check(item["start"] < item["end"], "Окончание должно быть позже начала", 400)
            if item["group"]:
                check(db.execute("SELECT 1 FROM v4_groups WHERE season_id=? AND id=? AND status='active'",
                                 (sid, item["group"])).fetchone(), "Отряд недоступен", 400)
            for other in events:
                if (other["day"] == item["day"] and
                        (not other["group"] or not item["group"] or item["group"] == other["group"]) and
                        item["start"] < other["end"] and other["start"] < item["end"]):
                    raise HTTPException(409, "Пересечение с событием «"+other["title"]+"»")
            event_id = event_id or uuid4().hex
            events.append(dict(item, id=event_id))
            events.sort(key=lambda e: (e["day"], e["start"], e["title"]))
        else:
            check(event_id, "Выберите событие", 400)
    else:
        allowed = {"start": ("draft",), "pause": ("active",), "resume": ("paused",),
                   "close": ("active", "paused"), "archive": ("closed",)}
        check(current in allowed[action], "Переход недоступен")
        status = {"start":"active", "pause":"draft", "resume":"active",
                  "close":"closed", "archive":"archived"}[action]
        if status == "active":
            check(row["starts_on"] and row["ends_on"], "Сначала укажите даты поездки")
            check(not db.execute("SELECT 1 FROM v4_seasons WHERE status='active' AND id<>?", (sid,)).fetchone(),
                  "Другой сезон уже активен. Приостановите или завершите его.")
        if action == "close" and current == "active":
            # Итоги, которые игры подводят «при первом заглянувшем», после закрытия уже не подвести.
            from . import capture, finale, market, shop
            season, moment = db.execute("SELECT * FROM v4_seasons WHERE id=?", (sid,)).fetchone(), shop.utcnow()
            capture.close_season(db, season, moment)
            market.close_season(db, season, moment)
            finale.close_season(db, actor, season, moment)
        meta["trip_paused"] = action == "pause"
        if action in ("start", "resume"):
            # Сезон для ребят начинается в выбранный день: до него всё сезонное закрыто (availability.py).
            # Без выбора — в прежний день после паузы, иначе в первый день поездки.
            day = cmd.opens_on.isoformat() if cmd.opens_on else meta.get("opens_on") or row["starts_on"]
            check(not cmd.opens_on or row["starts_on"] <= day <= row["ends_on"], "Дата начала сезона вне поездки", 400)
            meta.pop("opens_on", None)
            if local(row)["today"] < day or day > row["starts_on"]:
                meta["opens_on"] = day
    db.execute("""UPDATE v4_seasons SET status=?, metadata_json=?, revision=revision+1, updated_at=?,
        activated_at=CASE WHEN ?='start' THEN ? ELSE activated_at END,
        closed_at=CASE WHEN ?='close' THEN ? ELSE closed_at END,
        archived_at=CASE WHEN ?='archive' THEN ? ELSE archived_at END WHERE id=?""",
        (status, json.dumps(meta,ensure_ascii=False), now, action, now, action, now, action, now, sid))
    db.execute("""INSERT INTO v4_audit_log(actor_account_id,season_id,action,entity_type,entity_id,after_json)
        VALUES (?,?,?,'season',?,?)""", (actor,sid,"season."+action,str(sid),
        json.dumps({"revision":cmd.revision+1,"event_id":event_id})))


def register_calendar(app, reader, writer, principal):
    @app.get("/api/v4/admin/calendar/{sid}")
    def overview(sid: int, user=Depends(reader)):
        with closing(connect_database(app.state.db_path)) as db:
            db.execute("BEGIN")
            row, meta = read(db, sid)
            groups = [dict(g) for g in db.execute(
                "SELECT id,name FROM v4_groups WHERE season_id=? AND status='active' ORDER BY name", (sid,))]
            return dict(local(row), revision=row["revision"], phase=phase(row, meta),
                        groups=groups, events=meta.get("trip_events", []), opens_on=meta.get("opens_on"))

    @app.post("/api/v4/admin/calendar/{sid}")
    def save(sid: int, cmd: Change, user=Depends(writer)):
        with closing(connect_database(app.state.db_path)) as db, immediate_transaction(db):
            change(db, sid, cmd, user.account_id)
            return {"revision":cmd.revision+1}

    @app.get("/api/v4/itinerary/{sid}")
    def itinerary(sid: int, user=Depends(principal)):
        with closing(connect_database(app.state.db_path)) as db:
            db.execute("BEGIN")
            member = db.execute("""SELECT id FROM v4_season_memberships
                WHERE season_id=? AND account_id=? AND status='active'""",(sid,user.account_id)).fetchone()
            check(member, "Нет участия в сезоне", 403)
            row, meta = read(db, sid)
            groups = {g[0] for g in db.execute("""SELECT m.group_id FROM v4_group_memberships m
                JOIN v4_groups g ON g.id=m.group_id WHERE m.season_membership_id=?
                AND m.left_at IS NULL AND g.status='active'""",(member["id"],))}
            events = [e for e in meta.get("trip_events", []) if e["group"] is None or e["group"] in groups]
            # расписание ребят начинается с того же дня, что и сезон (availability.py)
            events = [e for e in events if e["day"] >= meta.get("opens_on", "")]
            return dict(local(row), phase=phase(row, meta), name=row["name"],
                        events=events if row["status"] == "active" else [])

"""Season-local promotion windows, evaluated on access. No background jobs."""
import json
from contextlib import closing
from datetime import datetime
from typing import Literal
from uuid import uuid4
from zoneinfo import ZoneInfo

from fastapi import Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from .auth import utc_text
from .db import connect_database, immediate_transaction


class Event(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True, str_strip_whitespace=True)
    kind: Literal["holiday", "double", "sale"]
    title: str = Field(min_length=1, max_length=80)
    text: str = Field(default="", max_length=300)
    start: str = Field(pattern=r"^\d{4}-\d\d-\d\dT\d\d:\d\d$")
    end: str = Field(pattern=r"^\d{4}-\d\d-\d\dT\d\d:\d\d$")
    percent: int = Field(default=0, ge=0, le=90)
    item: str = Field(default="", max_length=40)


class Command(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    revision: int = Field(ge=0)
    event: Event | None = None
    cancel: str | None = Field(default=None, pattern="^[a-f0-9]{32}$")


def clock(season):
    return datetime.now(ZoneInfo(season["timezone"])).isoformat(timespec="minutes")[:16]


def active(season, kind):
    events = json.loads(season["metadata_json"] or "{}").get("promotions", [])
    if not events or season["status"] != "active":
        return []
    now = clock(season)
    return [e for e in events if e["kind"] == kind and e["start"] <= now < e["end"]]


def load(db, sid):
    season = db.execute("SELECT * FROM v4_seasons WHERE id=?", (sid,)).fetchone()
    if not season:
        raise HTTPException(404, "Сезон не найден")
    return season, json.loads(season["metadata_json"] or "{}")


def edit(db, sid, cmd, actor):
    from .shop import offers
    season, meta = load(db, sid)
    if season["status"] not in ("active", "draft") or meta.get("promo_revision", 0) != cmd.revision:
        raise HTTPException(409, "Сезон закрыт или список изменился. Обновите события.")
    events = meta.setdefault("promotions", [])
    now = clock(season)
    if bool(cmd.event) == bool(cmd.cancel):
        raise HTTPException(422, "Выберите одно действие")
    if cmd.cancel:
        old = next((e for e in events if e["id"] == cmd.cancel), None)
        if not old or old["end"] <= now:
            raise HTTPException(409, "Событие уже завершено или отменено")
        events.remove(old)
        record, action = old, "promotion.cancel"
    else:
        event = cmd.event
        try:
            for stamp in (event.start, event.end):
                datetime.fromisoformat(stamp)
        except ValueError:
            raise HTTPException(400, "Проверьте даты")
        if event.end <= max(now, event.start):
            raise HTTPException(400, "Окончание должно быть позже начала и текущего времени")
        if (season["starts_on"] and event.start[:10] < season["starts_on"]) or (
                season["ends_on"] and event.end[:10] > season["ends_on"]):
            raise HTTPException(400, "Событие выходит за даты поездки")
        if len(events) >= 100:
            raise HTTPException(409, "В сезоне уже 100 событий")
        items = offers(season)
        if event.kind == "sale":
            if not event.percent or (event.item and not items.get(event.item, {}).get("enabled")):
                raise HTTPException(400, "Укажите скидку и доступный товар")
        elif event.item or event.percent:
            raise HTTPException(400, "Скидка доступна только для распродажи")
        for other in events:
            if other["kind"] != event.kind or other["end"] <= event.start or event.end <= other["start"]:
                continue
            if event.kind == "double" or (event.kind == "sale" and
                    (not event.item or not other["item"] or event.item == other["item"])):
                raise HTTPException(409, "На это время уже есть такая акция. Выберите другой период.")
        record = dict(event.model_dump(), id=uuid4().hex)
        record["product"] = items[event.item]["name_ru"] if event.item else ""
        events.append(record)
        events.sort(key=lambda e: e["start"])
        action = "promotion.schedule"
    meta["promo_revision"] = cmd.revision + 1
    db.execute("UPDATE v4_seasons SET metadata_json=?,updated_at=? WHERE id=?",
               (json.dumps(meta, ensure_ascii=False), utc_text(), sid))
    db.execute("""INSERT INTO v4_audit_log(actor_account_id,season_id,action,entity_type,entity_id,after_json)
        VALUES(?,?,?,'promotion',?,?)""", (actor,sid,action,record["id"],json.dumps(record,ensure_ascii=False)))
    return {"revision":cmd.revision+1}


def register_promotions(app, reader, writer, current):
    def database():
        return closing(connect_database(app.state.db_path))

    @app.get("/api/v4/admin/promotions/{sid}")
    def overview(sid: int, user=Depends(reader)):
        from .shop import offers, catalogue
        with database() as db:
            season, meta = load(db, sid)
            groups = {c: g["name"] for g in catalogue()["sets"] for c in g["codes"]}
            return dict(now=clock(season), zone=season["timezone"], status=season["status"],
                        revision=meta.get("promo_revision", 0), events=meta.get("promotions", []),
                        items=[dict(code=k, name=v["name_ru"], price=v["price"], group=groups.get(k,"Каждый день"))
                               for k,v in offers(season).items() if v["enabled"]])

    @app.post("/api/v4/admin/promotions/{sid}")
    def change(sid: int, cmd: Command, user=Depends(writer)):
        with database() as db, immediate_transaction(db):
            return edit(db, sid, cmd, user.account_id)

    @app.get("/api/v4/seasons/{sid}/promotions")
    def upcoming(sid: int, user=Depends(current)):
        with database() as db:
            db.execute("BEGIN")
            season, meta = load(db, sid)
            if not db.execute("""SELECT 1 FROM v4_season_memberships WHERE season_id=?
                    AND account_id=? AND status='active'""", (sid,user.account_id)).fetchone():
                raise HTTPException(403, "Нет участия в сезоне")
            now = clock(season)
            events = [e for e in meta.get("promotions", []) if e["end"] > now] if season["status"]=="active" else []
            return dict(now=now, events=events)

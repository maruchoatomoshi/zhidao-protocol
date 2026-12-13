"""Season announcements with timed visibility. No ledger or price changes."""
import json
from contextlib import closing
from datetime import datetime
from typing import Literal
from zoneinfo import ZoneInfo

from fastapi import Depends, Header, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from .db import connect_database, immediate_transaction


class Campaign(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True, str_strip_whitespace=True)
    kind: Literal["holiday", "challenge", "shop"]
    title: str = Field(min_length=1, max_length=80)
    body: str = Field(min_length=1, max_length=800)
    starts: str = Field(min_length=16, max_length=16)
    ends: str = Field(min_length=16, max_length=16)


def clock(zone):
    return datetime.now(ZoneInfo(zone)).isoformat(timespec="minutes")[:16]


def validate_window(season, starts, ends):
    for value in (starts, ends):
        try:
            if datetime.strptime(value, "%Y-%m-%dT%H:%M").isoformat(timespec="minutes") != value:
                raise ValueError
        except ValueError:
            raise HTTPException(422, "Проверьте дату и время") from None
    if not (season["starts_on"] and season["ends_on"] and
            season["starts_on"] <= starts[:10] and starts < ends and ends[:10] <= season["ends_on"]):
        raise HTTPException(422, "Укажите интервал в пределах поездки")
    if ends <= clock(season["timezone"]):
        raise HTTPException(409, "Событие уже закончилось")


def season_info(db, sid, writing=False):
    row = db.execute("SELECT status,timezone,starts_on,ends_on FROM v4_seasons WHERE id=?", (sid,)).fetchone()
    if not row:
        raise HTTPException(404, "Сезон не найден")
    if writing and row["status"] not in ("active", "draft"):
        raise HTTPException(409, "Сезон закрыт")
    return row


def visible(db, account):
    rows = db.execute("""SELECT c.title,c.body,c.kind,c.starts,c.ends,s.name AS season,s.timezone
        FROM v4_campaigns c JOIN v4_seasons s ON s.id=c.season_id
        JOIN v4_season_memberships m ON m.season_id=s.id
        WHERE m.account_id=? AND m.status='active' AND s.status='active' AND c.state='published'
        AND substr(c.starts,1,10)>=s.starts_on AND substr(c.ends,1,10)<=s.ends_on
        ORDER BY c.starts,c.id""", (account,))
    result = []
    for row in rows:
        now = clock(row["timezone"])
        if now < row["ends"]:
            result.append(dict(row, live=row["starts"] <= now))
    seasons = db.execute("""SELECT s.name, s.timezone, s.metadata_json FROM v4_seasons s
        JOIN v4_season_memberships m ON m.season_id=s.id
        WHERE m.account_id=? AND m.status='active' AND s.status='active'""", (account,))
    for season in seasons:
        now = clock(season["timezone"])
        for event in json.loads(season["metadata_json"] or "{}").get("promotions", []):
            if event["end"] <= now:
                continue
            result.append(dict(title=event["title"], body=event.get("text", ""), kind=event["kind"],
                               starts=event["start"], ends=event["end"], season=season["name"],
                               timezone=season["timezone"], live=event["start"] <= now,
                               product=event.get("product", ""), percent=event.get("percent", 0),
                               single=bool(event.get("item"))))
    return sorted(result, key=lambda e: (not e["live"], e["starts"]))


def audit(db, actor, sid, cid, action):
    db.execute("""INSERT INTO v4_audit_log(actor_account_id,season_id,action,entity_type,entity_id)
                  VALUES (?,?,?,'campaign',?)""", (actor, sid, "campaign."+action, str(cid)))


def register_campaigns(app, reader, writer):
    path = "/api/v4/admin/campaigns/{sid}"

    @app.get(path)
    def overview(sid: int, user=Depends(reader)):
        with closing(connect_database(app.state.db_path)) as db:
            db.execute("BEGIN")
            season = season_info(db, sid)
            rows = db.execute("""SELECT id,title,body,kind,starts,ends,state FROM v4_campaigns
                                 WHERE season_id=? ORDER BY starts DESC,id DESC""", (sid,))
            return dict(season, now=clock(season["timezone"]), items=[dict(r) for r in rows])

    @app.post(path)
    def create(sid: int, cmd: Campaign, user=Depends(writer),
               key: str = Header(alias="X-Idempotency-Key", min_length=12, max_length=100)):
        with closing(connect_database(app.state.db_path)) as db, immediate_transaction(db):
            actor = user.account_id
            old = db.execute("SELECT * FROM v4_campaigns WHERE author_id=? AND request_key=?",
                             (actor, key)).fetchone()
            if old:
                if old["season_id"] != sid or any(old[k] != v for k,v in cmd.model_dump().items()):
                    raise HTTPException(409, "Этот ключ уже использован")
                return {"id": old["id"]}
            validate_window(season_info(db, sid, True), cmd.starts, cmd.ends)
            cid = db.execute("""INSERT INTO v4_campaigns
                (season_id,author_id,request_key,kind,title,body,starts,ends) VALUES (?,?,?,?,?,?,?,?)""",
                (sid, actor, key, cmd.kind, cmd.title, cmd.body, cmd.starts, cmd.ends)).lastrowid
            audit(db, actor, sid, cid, "create")
            return {"id": cid}

    @app.post(path+"/{cid}/{action}")
    def change(sid: int, cid: int, action: Literal["publish","cancel"], user=Depends(writer)):
        with closing(connect_database(app.state.db_path)) as db, immediate_transaction(db):
            season = season_info(db, sid, True)
            item = db.execute("SELECT * FROM v4_campaigns WHERE season_id=? AND id=?", (sid,cid)).fetchone()
            if not item:
                raise HTTPException(404, "Событие не найдено")
            target = "published" if action == "publish" else "cancelled"
            if item["state"] == target:
                return {"id": cid}
            if action == "publish":
                if item["state"] != "draft":
                    raise HTTPException(409, "Событие отменено")
                validate_window(season, item["starts"], item["ends"])
            db.execute("UPDATE v4_campaigns SET state=? WHERE id=?", (target,cid))
            audit(db, user.account_id, sid, cid, action)
            return {"id": cid}

"""One season ceremony. The append-only audit entry is also its frozen receipt."""
import hashlib
import json
from contextlib import closing
from typing import Annotated, Literal

from fastapi import Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from .auth import utc_text
from .cases import encoded, ensure_wallet
from .db import connect_database, immediate_transaction
from .diary import full_wallet
from .rep import standings

TITLES = {"first": "1 место по REP", "second": "2 место по REP", "third": "3 место по REP",
          "diary": "Летописец Хайнаня", "team": "Душа команды", "language": "Прорыв в китайском",
          "choice": "Выбор вожатых"}
Code = Literal["first", "second", "third", "diary", "team", "language", "choice"]


class Prize(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid")
    account_id: Annotated[int, Field(gt=0)]
    stars: Annotated[int, Field(ge=0, le=50)]


class Draft(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid")
    prizes: dict[Code, Prize] = Field(min_length=1)


class Publish(Draft):
    preview: str = Field(pattern="^[a-f0-9]{64}$")


def overview(db, sid):
    season = db.execute("SELECT status,name FROM v4_seasons WHERE id=?", (sid,)).fetchone()
    if not season:
        raise HTTPException(404, "Сезон не найден")
    receipt = db.execute("""SELECT after_json FROM v4_audit_log WHERE entity_type='season_awards'
        AND entity_id=? AND season_id=? AND action='awards.publish'""", (str(sid), sid)).fetchone()
    if receipt:
        return {"receipt": json.loads(receipt[0])}
    rows = standings(db, sid)
    diary = {r[0]: list(r)[1:] for r in db.execute("""SELECT account_id,sum(stars),
        sum(CASE WHEN stars>0 OR bonus>0 THEN 1 ELSE 0 END),sum(bonus)
        FROM v4_diary_ratings WHERE season_id=? GROUP BY account_id""", (sid,))}
    for r in rows:
        r["diary"], r["days"], r["bonus"] = diary.get(r["account_id"], [0, 0, 0])
    fixed = {code: r["account_id"] for code, r in zip(("first", "second", "third"), rows) if r["rep"] > 0}
    leaders = sorted(rows, key=lambda r: (-r["diary"], -r["days"], -r["bonus"], r["display_name"], r["account_id"]))
    if leaders and leaders[0]["diary"]:
        fixed["diary"] = leaders[0]["account_id"]
    options = [{"code": k, "title": title, "fixed": fixed.get(k)}
               for k, title in TITLES.items() if k in fixed or k in ("team", "language", "choice")]
    return dict(active=season["status"] == "active", name=season["name"], rows=rows, options=options)


def digest(value):
    return hashlib.sha256(encoded(value).encode()).hexdigest()


def resolve(sid, view, prizes):
    if not view["active"]:
        raise HTTPException(409, "Выдача доступна только в активном сезоне")
    people = {r["account_id"]: r["display_name"] for r in view["rows"]}
    choices = {o["code"]: o["fixed"] for o in view["options"]}
    winners = {}
    for code, prize in sorted(prizes.items()):
        aid = prize["account_id"]
        if aid not in people or code not in choices or choices[code] not in (None, aid):
            raise HTTPException(409, "Проверьте места и состав участников. Обновите рейтинг.")
        winner = winners.setdefault(aid, dict(id=aid, name=people[aid], titles=[], stars=0))
        winner["titles"].append(TITLES[code])
        winner["stars"] += prize["stars"]
    return dict(preview=digest([sid, view, prizes]), winners=list(winners.values()),
                total=sum(w["stars"] for w in winners.values()), prizes=prizes)


def award(db, sid, actor, winner, fingerprint):
    aid, stars = winner["id"], winner["stars"]
    titles = " · ".join(winner["titles"])
    if stars:
        ensure_wallet(db, aid, sid)
        db.execute("UPDATE v4_case_wallets SET stars=stars+? WHERE season_id=? AND account_id=?", (stars, sid, aid))
        balance = full_wallet(db, aid, sid)
        db.execute("""INSERT INTO v4_economy_operations(season_id,account_id,actor_account_id,operation,
            stars_delta,scans_delta,rep_delta,stars_after,scans_after,rep_after,details_json)
            VALUES(?,?,?,'awards.grant',?,0,0,?,?,?,?)""",
            (sid, aid, actor, stars, balance["stars"], balance["scans"], balance["rep"], encoded({"reason": titles})))
    body = titles + (f"\nНачислено {stars} ★" if stars else "")
    nid = db.execute("""INSERT INTO v4_notices(season_id,author_id,request_key,fingerprint,audience,title,body,via_max)
        VALUES(?,?,?,?,?,'Итоги поездки',?,0)""",
        (sid, actor, f"awards/{sid}/{aid}", fingerprint, winner["name"], body)).lastrowid
    db.execute("INSERT INTO v4_notice_recipients(notice_id,account_id,delivery) VALUES(?,?,'app')", (nid, aid))


def register_awards(app, reader, writer):
    def database():
        return closing(connect_database(app.state.db_path))

    @app.get("/api/v4/admin/awards/{sid}")
    def results(sid: int, user=Depends(reader)):
        with database() as db:
            db.execute("BEGIN")
            return overview(db, sid)

    @app.post("/api/v4/admin/awards/{sid}/preview")
    def preview(sid: int, cmd: Draft, user=Depends(writer)):
        with database() as db:
            db.execute("BEGIN")
            view = overview(db, sid)
            if "receipt" in view:
                raise HTTPException(409, "Итоги уже подведены")
            return resolve(sid, view, cmd.model_dump()["prizes"])

    @app.post("/api/v4/admin/awards/{sid}/publish")
    def publish(sid: int, cmd: Publish, user=Depends(writer)):
        with database() as db, immediate_transaction(db):
            view = overview(db, sid)
            prizes = cmd.model_dump()["prizes"]
            if "receipt" in view:
                old = view["receipt"]
                if old["preview"] == cmd.preview and old["prizes"] == prizes:
                    return old
                raise HTTPException(409, "Итоги уже подведены")
            result = resolve(sid, view, prizes)
            if result["preview"] != cmd.preview:
                raise HTTPException(409, "Данные изменились. Обновите рейтинг.")
            result["created"] = utc_text()
            for winner in result["winners"]:
                award(db, sid, user.account_id, winner, cmd.preview)
            db.execute("""INSERT INTO v4_audit_log(actor_account_id,season_id,action,entity_type,entity_id,after_json)
                VALUES(?,?,'awards.publish','season_awards',?,?)""", (user.account_id, sid, str(sid), encoded(result)))
            return result

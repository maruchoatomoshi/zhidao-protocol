"""Season announcements. Recipient snapshots, private inbox and optional MAX copies."""
import hashlib
import json
import os
import time
from contextlib import closing
from typing import Literal

from fastapi import BackgroundTasks, Depends, Header, HTTPException, Query
from pydantic import BaseModel, ConfigDict, Field

from . import calendar_api
from .auth import utc_text
from .cases import can_manage
from .bot.max_api import MaxApiError, MaxBotApi
from .campaigns import register_campaigns, visible
from .db import connect_database, immediate_transaction


class Draft(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True, str_strip_whitespace=True)
    title: str = Field(min_length=1, max_length=100)
    body: str = Field(min_length=1, max_length=1800)
    target: Literal["all", "group", "person"]
    target_id: int | None = Field(default=None, gt=0, le=2**63-1)
    via_max: bool = False


class Publish(Draft):
    preview: str = Field(pattern=r"^[a-f0-9]{64}$")


def digest(value):
    return hashlib.sha256(json.dumps(value, sort_keys=True).encode()).hexdigest()


def roster(db, sid):
    season = db.execute("SELECT status FROM v4_seasons WHERE id=?", (sid,)).fetchone()
    if not season:
        raise HTTPException(404, "Сезон не найден")
    rows = db.execute("""SELECT a.id,a.display_name,e.id AS link,e.provider_subject AS subject
        FROM v4_season_memberships m JOIN v4_accounts a ON a.id=m.account_id
        LEFT JOIN v4_external_identities e ON e.account_id=a.id AND e.provider_code='max'
          AND e.verified_at IS NOT NULL AND EXISTS (
            SELECT 1 FROM v4_identity_providers WHERE code='max' AND is_enabled=1)
        WHERE m.season_id=? AND m.status='active' AND a.status='active'
        ORDER BY a.display_name,a.id""", (sid,)).fetchall()
    groups = dict(db.execute("SELECT id,name FROM v4_groups WHERE season_id=? AND status='active' ORDER BY name", (sid,)))
    return season["status"], rows, groups


def binding(row):
    uid = row["subject"] or ""
    if uid.isascii() and uid.isdecimal() and len(uid) <= 19 and 0 < int(uid) <= 2**63-1:
        return digest([row["link"], uid])
    return None


def resolve(db, sid, cmd, token, *, staff=False):
    status, rows, groups = roster(db, sid)
    if status != "active" and not (staff and status == "draft"):
        raise HTTPException(409, "Публикация доступна только в активном сезоне")
    if (cmd.target == "all") != (cmd.target_id is None):
        raise HTTPException(422, "Проверьте получателей")
    label = "Весь активный состав"
    if status == "draft":
        label = "До старта · вся поездка"
        bots = {row[0] for row in db.execute("SELECT account_id FROM v4_bot_accounts")}
        rows = [row for row in rows if row["id"] not in bots]
    if cmd.target == "person":
        rows = [r for r in rows if r["id"] == cmd.target_id]
        if rows:
            label = rows[0]["display_name"] + " · #" + str(cmd.target_id)
    if cmd.target == "group":
        if cmd.target_id not in groups:
            raise HTTPException(409, "Группа недоступна")
        label = "Группа · " + groups[cmd.target_id]
        members = {r[0] for r in db.execute("""SELECT m.account_id FROM v4_group_memberships g
            JOIN v4_season_memberships m ON m.id=g.season_membership_id
            WHERE g.season_id=? AND m.season_id=? AND g.group_id=? AND g.left_at IS NULL
            AND g.membership_role IN ('member','leader')""", (sid,sid,cmd.target_id))}
        rows = [r for r in rows if r["id"] in members]
    if not rows:
        raise HTTPException(409, "В выбранном составе нет получателей")
    targets = {r["id"]: binding(r) if cmd.via_max else None for r in rows}
    linked = sum(bool(v) for v in targets.values())
    if cmd.via_max and (not token or not linked):
        raise HTTPException(409, "MAX недоступен для этой рассылки. Выберите только приложение.")
    fingerprint = digest([sid, cmd.model_dump(exclude={"preview"}), label, targets])
    return targets, dict(audience=label, count=len(targets), linked=linked, preview=fingerprint)


def deliver(path, token, nid):
    # Claim once before contacting MAX. A timeout is not evidence that MAX rejected a message.
    with closing(connect_database(path)) as db:
        notice = db.execute("SELECT * FROM v4_notices WHERE id=?", (nid,)).fetchone()
        pending = db.execute("""SELECT account_id,binding FROM v4_notice_recipients
            WHERE notice_id=? AND delivery='queued'""", (nid,)).fetchall()
        if not pending or not token:
            return
        try:
            api = MaxBotApi(token, verify=os.getenv("ZHIDAO_V4_MAX_CA_BUNDLE","").strip() or True)
        except (OSError, ValueError):
            db.execute("UPDATE v4_notice_recipients SET delivery='failed' WHERE notice_id=? AND delivery='queued'", (nid,))
            return
        with closing(api):
            for recipient in pending:
                pair = (nid, recipient["account_id"])
                with immediate_transaction(db):
                    if not db.execute("""UPDATE v4_notice_recipients SET delivery='sending'
                            WHERE notice_id=? AND account_id=? AND delivery='queued'""", pair).rowcount:
                        continue
                    status, rows, _ = roster(db, notice["season_id"])
                    row = next((r for r in rows if r["id"] == pair[1]), None)
                    if status != "active" or not row or binding(row) != recipient["binding"]:
                        db.execute("UPDATE v4_notice_recipients SET delivery='skipped' WHERE notice_id=? AND account_id=?", pair)
                        continue
                try:
                    api.send_message(user_id=int(row["subject"]), text=notice["title"]+"\n\n"+notice["body"])
                    result = "sent"
                except MaxApiError as exc:
                    result = "failed" if exc.status_code and 400 <= exc.status_code < 500 else "unknown"
                except (ValueError, OSError):
                    result = "unknown"
                db.execute("UPDATE v4_notice_recipients SET delivery=? WHERE notice_id=? AND account_id=?", (result,*pair))
                time.sleep(0.1)


def register_notices(app, reader, writer, current, csrf):
    register_campaigns(app, reader, writer)
    def database():
        return closing(connect_database(app.state.db_path))

    @app.get("/api/v4/admin/notices/{sid}")
    def overview(sid: int, user=Depends(reader)):
        with database() as db:
            db.execute("BEGIN")
            status, rows, groups = roster(db, sid)
            history = db.execute("""SELECT n.id,n.title,n.body,n.via_max,n.audience,n.created_at,
                count(*) AS total,count(r.read_at) AS opened,sum(r.delivery='sent') AS sent,
                sum(r.delivery='unlinked') AS unlinked,sum(r.delivery='failed') AS failed,
                sum(r.delivery='queued') AS queued,sum(r.delivery='skipped') AS skipped,
                sum(r.delivery IN ('unknown','sending')) AS uncertain
                FROM v4_notices n JOIN v4_notice_recipients r ON r.notice_id=n.id
                WHERE n.season_id=? GROUP BY n.id ORDER BY n.id DESC LIMIT 50""", (sid,))
            return dict(active=status=="active", max_ready=bool(app.state.max_bot_token),
                        people=[dict(id=r["id"],name=r["display_name"],linked=bool(binding(r))) for r in rows],
                        groups=[dict(id=k,name=v) for k,v in groups.items()], history=[dict(r) for r in history])

    def check_staff(db, sid, user, cmd):
        if not can_manage(db, user.account_id, sid):
            raise HTTPException(403, "Нет прав вожатого в этой поездке")
        if calendar_api.phase(*calendar_api.read(db, sid)) not in ("draft", "active"):
            raise HTTPException(409, "Объявления сейчас недоступны")
        if cmd.target != "all" or cmd.target_id is not None or cmd.via_max:
            raise HTTPException(422, "Доступна только публикация всему сезону в приложении")

    @app.post("/api/v4/seasons/{sid}/notices/preview")
    def staff_preview(sid: int, cmd: Draft, user=Depends(csrf)):
        with database() as db:
            db.execute("BEGIN")
            check_staff(db, sid, user, cmd)
            return resolve(db, sid, cmd, None, staff=True)[1]

    @app.post("/api/v4/seasons/{sid}/notices/publish")
    def staff_publish(sid: int, cmd: Publish, user=Depends(csrf),
                      key: str = Header(alias="X-Idempotency-Key", pattern=r"^[a-zA-Z0-9_.:-]{8,128}$")):
        return {"id": store(sid, cmd, user, key, None, staff=True)}

    @app.post("/api/v4/admin/notices/{sid}/preview")
    def preview(sid: int, cmd: Draft, user=Depends(writer)):
        with database() as db:
            db.execute("BEGIN")
            return resolve(db, sid, cmd, app.state.max_bot_token)[1]

    @app.post("/api/v4/admin/notices/{sid}/publish")
    def publish(sid: int, cmd: Publish, tasks: BackgroundTasks, user=Depends(writer),
                key: str = Header(alias="X-Idempotency-Key", pattern=r"^[a-zA-Z0-9_.:-]{8,128}$")):
        token = app.state.max_bot_token
        nid = store(sid, cmd, user, key, token, staff=False)
        if cmd.via_max:
            tasks.add_task(deliver, app.state.db_path, token, nid)
        return {"id":nid}

    def store(sid, cmd, user, key, token, *, staff):
        with database() as db, immediate_transaction(db):
            if staff:
                check_staff(db, sid, user, cmd)
            # A slash cannot occur in the client key. Recognise retries even after launch.
            draft_key = "pretrip/" + key
            prior = db.execute("SELECT id,fingerprint FROM v4_notices WHERE author_id=? AND request_key IN (?,?)",
                               (user.account_id, key, draft_key)).fetchone()
            fingerprint = digest([sid,cmd.model_dump()])
            if prior:
                if prior["fingerprint"] != fingerprint:
                    raise HTTPException(409, "Эта отправка уже завершена")
                nid = prior["id"]
            else:
                targets, view = resolve(db, sid, cmd, token, staff=staff)
                if view["preview"] != cmd.preview:
                    raise HTTPException(409, "Текст или состав изменился. Повторите предпросмотр.")
                if staff and db.execute("SELECT status FROM v4_seasons WHERE id=?", (sid,)).fetchone()[0] == "draft":
                    key = draft_key
                nid = db.execute("""INSERT INTO v4_notices(season_id,author_id,request_key,fingerprint,
                    audience,title,body,via_max) VALUES(?,?,?,?,?,?,?,?)""",
                    (sid,user.account_id,key,fingerprint,view["audience"],cmd.title,cmd.body,cmd.via_max)).lastrowid
                db.executemany("""INSERT INTO v4_notice_recipients(notice_id,account_id,binding,delivery)
                    VALUES(?,?,?,?)""", [(nid,aid,link,"queued" if link else "unlinked" if cmd.via_max else "app")
                                         for aid,link in targets.items()])
                db.execute("""INSERT INTO v4_audit_log(actor_account_id,season_id,action,entity_type,entity_id,after_json)
                    VALUES (?,?,'notice.publish','notice',?,?)""", (user.account_id,sid,str(nid),
                    json.dumps({"count":len(targets),"max":view["linked"]})))
        return nid

    @app.post("/api/v4/admin/notices/{sid}/{nid}/resume")
    def resume(sid: int, nid: int, tasks: BackgroundTasks, user=Depends(writer)):
        if not app.state.max_bot_token:
            raise HTTPException(409, "MAX не настроен")
        with database() as db, immediate_transaction(db):
            row = db.execute("""SELECT 1 FROM v4_notices n JOIN v4_seasons s ON s.id=n.season_id
                JOIN v4_notice_recipients r ON r.notice_id=n.id
                WHERE n.id=? AND n.season_id=? AND s.status='active' AND r.delivery='queued'""",
                (nid,sid)).fetchone()
            if not row:
                raise HTTPException(409, "В очереди нет ожидающих сообщений активного сезона")
            db.execute("""INSERT INTO v4_audit_log(actor_account_id,season_id,action,entity_type,entity_id)
                         VALUES (?,?,'notice.resume','notice',?)""",(user.account_id,sid,str(nid)))
        tasks.add_task(deliver, app.state.db_path, app.state.max_bot_token, nid)
        return {"id":nid}

    def inbox_scope(db, account, prelaunch):
        scope = """FROM v4_notice_recipients r JOIN v4_notices n ON n.id=r.notice_id
            JOIN v4_seasons s ON s.id=n.season_id
            JOIN v4_season_memberships m ON m.season_id=s.id AND m.account_id=r.account_id
            WHERE r.account_id=? AND """
        if prelaunch is not None:
            member = db.execute("""SELECT 1 FROM v4_season_memberships
                WHERE season_id=? AND account_id=? AND status='active'""", (prelaunch, account)).fetchone()
            if not member or calendar_api.phase(*calendar_api.read(db, prelaunch)) != "draft":
                raise HTTPException(404, "Объявления недоступны")
            return scope + """s.id=? AND s.status='draft' AND m.status='active'
                AND n.request_key GLOB 'pretrip/*' AND n.via_max=0 AND r.delivery='app'
                AND EXISTS (SELECT 1 FROM v4_accounts a WHERE a.id=r.account_id AND a.status='active')""", (account, prelaunch)
        return scope + """((m.status='active' AND s.status='active') OR
            (n.request_key LIKE 'awards/%' AND m.status IN ('active','completed')))""", (account,)

    @app.get("/api/v4/notices")
    def inbox(before: int | None = None, count_only: bool = False,
              prelaunch: int | None = Query(None, gt=0, le=2**63-1), user=Depends(current)):
        with database() as db:
            db.execute("BEGIN")
            scope, args = inbox_scope(db, user.account_id, prelaunch)
            unread = db.execute("SELECT count(*) "+scope+" AND r.read_at IS NULL", args).fetchone()[0]
            if count_only:
                return dict(account_id=user.account_id, unread=unread)
            rows = db.execute("SELECT n.id,n.title,n.body,n.created_at,s.name AS season,r.read_at "+scope+
                              " AND (? IS NULL OR n.id<?) ORDER BY n.id DESC LIMIT 31", (*args,before,before)).fetchall()
            campaigns = visible(db, user.account_id) if prelaunch is None else []
            return dict(account_id=user.account_id, unread=unread, campaigns=campaigns, items=[dict(r) for r in rows[:30]],
                        next_before=rows[29]["id"] if len(rows)>30 else None)

    @app.post("/api/v4/notices/{nid}/read")
    def mark(nid: int, prelaunch: int | None = Query(None, gt=0, le=2**63-1), user=Depends(csrf)):
        with database() as db, immediate_transaction(db):
            scope, args = inbox_scope(db, user.account_id, prelaunch)
            if not db.execute("""UPDATE v4_notice_recipients SET read_at=coalesce(read_at,?)
                 WHERE notice_id=? AND account_id=? AND EXISTS(
                 SELECT 1 """ + scope + " AND n.id=?)",
                 (utc_text(),nid,user.account_id,*args,nid)).rowcount:
                raise HTTPException(404, "Уведомление недоступно")
            return {"ok":True}

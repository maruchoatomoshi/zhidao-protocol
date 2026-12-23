"""Печати вожатого за события поездки (паспорт путешественника).

Вожатый отмечает участника сам: прилёт, первый разговор по-китайски,
экскурсия, самостоятельная покупка. Ребёнок видит только свои печати.
Награды — обложки пропуска, без звёзд и REP.
"""
from __future__ import annotations

import json
from contextlib import closing
from datetime import datetime
from typing import Literal
from zoneinfo import ZoneInfo

from fastapi import Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from .cases import CaseError, authorize
from .db import connect_database, immediate_transaction

CODES = ("arrival", "talk", "visit", "buy")

# Участник — активное членство без роли команды в этом сезоне.
PARTICIPANTS = """SELECT a.id, a.display_name AS name,
      (SELECT g.name FROM v4_group_memberships gm JOIN v4_groups g ON g.id=gm.group_id
        WHERE gm.season_membership_id=m.id AND gm.left_at IS NULL LIMIT 1) AS grp
    FROM v4_season_memberships m JOIN v4_accounts a ON a.id=m.account_id
    WHERE m.season_id=? AND m.status='active' AND a.status='active' AND NOT EXISTS (
        SELECT 1 FROM v4_role_assignments r WHERE r.account_id=a.id AND r.revoked_at IS NULL
           AND r.role_code IN ('operator','architect','system_admin')
           AND (r.season_id IS NULL OR r.season_id=m.season_id))"""


class Mark(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid")
    code: Literal["arrival", "talk", "visit", "buy"]
    account_ids: list[int] = Field(min_length=1, max_length=120)
    on: bool


def of(db, season_id: int, account_id: int) -> dict:
    return {r["code"]: r["day"] for r in db.execute(
        "SELECT code,day FROM v4_event_stamps WHERE season_id=? AND account_id=?",
        (season_id, account_id))}


def register_stamps(app, current, csrf):
    path = "/api/v4/seasons/{sid}/event-stamps"

    def run(write: bool, action):
        with closing(connect_database(app.state.db_path)) as db:
            try:
                if write:
                    with immediate_transaction(db):
                        return action(db)
                db.execute("BEGIN")
                return action(db)
            except CaseError as exc:
                raise HTTPException(exc.status, str(exc)) from exc

    @app.get(path)
    def mine(sid: int, user=Depends(current)):
        def read(db):
            authorize(db, user.account_id, sid)
            return {"events": of(db, sid, user.account_id)}
        return run(False, read)

    @app.get(path + "/staff")
    def board(sid: int, user=Depends(current)):
        def read(db):
            season = authorize(db, user.account_id, sid, manage=True)
            people = [{"account_id": r["id"], "name": r["name"], "group": r["grp"],
                       "stamps": of(db, sid, r["id"])}
                      for r in db.execute(PARTICIPANTS, (sid,))]
            people.sort(key=lambda p: p["name"].lower())
            return {"season": sid, "name": season["name"],
                    "active": season["status"] == "active", "people": people}
        return run(False, read)

    @app.put(path)
    def mark(sid: int, cmd: Mark, user=Depends(csrf)):
        def write(db):
            season = authorize(db, user.account_id, sid, manage=True, write=True)
            allowed = {r["id"] for r in db.execute(PARTICIPANTS, (sid,))}
            wanted = sorted(set(cmd.account_ids))
            if not set(wanted) <= allowed:
                raise CaseError("Состав изменился. Обновите список.", 409)
            day = datetime.now(ZoneInfo(season["timezone"])).date().isoformat()
            changed = []
            for aid in wanted:
                if cmd.on:
                    done = db.execute("""INSERT OR IGNORE INTO v4_event_stamps
                        (season_id,account_id,code,day,granted_by_account_id) VALUES (?,?,?,?,?)""",
                        (sid, aid, cmd.code, day, user.account_id)).rowcount
                else:
                    done = db.execute("""DELETE FROM v4_event_stamps
                        WHERE season_id=? AND account_id=? AND code=?""", (sid, aid, cmd.code)).rowcount
                if done:
                    changed.append(aid)
            if changed:
                db.execute("""INSERT INTO v4_audit_log
                    (actor_account_id,season_id,action,entity_type,entity_id,after_json)
                    VALUES (?,?,?,'event_stamp',?,?)""",
                    (user.account_id, sid, "stamp.granted" if cmd.on else "stamp.removed",
                     cmd.code, json.dumps({"accounts": changed})))
            return {"changed": len(changed)}
        return run(True, write)

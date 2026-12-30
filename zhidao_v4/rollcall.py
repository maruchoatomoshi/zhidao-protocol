"""Staff roll calls. The indexed, append-only audit stream holds the roster
at opening, individual marks, and the final award receipt. No live roster joins
when reading history. Writes and awards share one immediate transaction.
"""
import json
from typing import Literal

from fastapi import Depends, Request
from pydantic import BaseModel, ConfigDict, Field

from . import cases, chips, diary, dorm
from .db import immediate_transaction


class Command(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)


class Start(Command):
    kind: Literal["morning", "evening", "extra"]
    title: str = Field(default="", max_length=80)
    day: str = Field(pattern=r"^\d{4}-\d{2}-\d{2}$")


class Mark(Command):
    account_id: int = Field(gt=0)
    status: Literal["present", "absent", "excused", "pending"]
    revision: int = Field(ge=0)


class Present(Command):
    """«Все на месте»: только тем, у кого отметки ещё нет."""
    account_ids: list[int] = Field(min_length=1, max_length=120)


class Close(Command):
    revision: int = Field(gt=0)


def events(db, sid, day):
    return db.execute("""SELECT l.id,l.occurred_at,l.action,l.after_json,a.display_name AS actor
        FROM v4_audit_log l JOIN v4_accounts a ON a.id=l.actor_account_id
        WHERE l.entity_type='rollcall' AND l.entity_id=? AND l.season_id=? ORDER BY l.id""",
        (f"{sid}:{day}", sid))


def sheets(db, sid, day):
    result = {}
    for row in events(db, sid, day):
        data = json.loads(row["after_json"])
        stamp = dict(by=row["actor"], at=row["occurred_at"], revision=row["id"])
        if row["action"] == "rollcall.start":
            result[row["id"]] = dict(**data, **stamp, id=row["id"], closed=False)
            continue
        sheet = result[data["id"]]
        sheet["revision"] = row["id"]
        if row["action"] == "rollcall.mark":
            sheet["members"][str(data["account_id"])].update(status=data["status"], **stamp)
        elif row["action"] == "rollcall.close":
            sheet.update(closed=True, awards=data["awards"], rooms=data.get("rooms", {}), closed_by=stamp["by"], closed_at=stamp["at"])
    return result


def start(db, sid, actor, day, calls, cmd):
    if cmd.day != day:
        raise cases.CaseError("В поездке наступил другой день. Обновите список.", 409)
    people = diary.day(db, actor, sid, day)["members"]
    if not people:
        raise cases.CaseError("В сезоне нет активных участников.")
    title = {"morning": "Утро", "evening": "Вечер"}.get(cmd.kind, cmd.title.strip())
    if not title:
        raise cases.CaseError("Назовите сбор.")
    if any(c["kind"] == cmd.kind and (cmd.kind != "extra" or
           (not c["closed"] and c["title"].casefold() == title.casefold())) for c in calls.values()):
        raise cases.CaseError("Такая перекличка уже есть. Обновите список.", 409)
    members = {str(m["account_id"]): dict(name=m["display_name"], group=m["group"],
               status="pending", revision=0) for m in people}
    return dict(kind=cmd.kind, title=title, members=members)


def complete(db, actor, sid, day, sheet, cmd):
    if cmd.revision != sheet["revision"]:
        raise cases.CaseError("Отметки изменились. Проверьте сводку ещё раз.", 409)
    if any(m["status"] == "pending" for m in sheet["members"].values()):
        raise cases.CaseError("Остались участники без отметки.", 409)
    awards = {}
    if sheet["kind"] != "extra":
        eligible = {str(m["account_id"]) for m in diary.day(db, actor, sid, day)["members"]}
        for key, m in sheet["members"].items():
            if m["status"] != "present":
                continue
            if key not in eligible:
                awards[key] = "inactive"
                continue
            target = int(key)
            cases.ensure_wallet(db, target, sid)
            before = cases.wallet(db, target, sid)
            after = dict(before, scans=min(diary.SCAN_CAP, before["scans"] + 1))
            db.execute("UPDATE v4_case_wallets SET scans=? WHERE season_id=? AND account_id=?",
                       (after["scans"], sid, target))
            cases.record(db, actor, target, sid, "rollcall.reward", before, after,
                         {"call": sheet["id"], "day": day, "kind": sheet["kind"]})
            awards[key] = "granted" if after != before else "full"
            chips.on_rollcall(db, actor, sid, target, sheet["kind"], day)
    # Комнаты запоминаем на момент завершения: потом детей могут переселить.
    rooms = {key: room for key, room in dorm.rooms(db, sid).items() if key in sheet["members"]}
    return dict(id=sheet["id"], awards=awards, rooms=rooms)


def register_rollcall(app, database, current, csrf):
    root = "/api/v4/seasons/{season_id}/rollcalls"

    @app.get(root)
    def read(season_id: int, day: str | None = None, user=Depends(current)):
        with database() as db:
            db.execute("BEGIN")
            season = cases.authorize(db, user.account_id, season_id, manage=True)
            today = diary.season_today(season).isoformat()
            dates = [r[0].split(":", 1)[1] for r in db.execute(
                """SELECT DISTINCT entity_id FROM v4_audit_log WHERE season_id=? AND entity_type='rollcall'
                   AND action='rollcall.start' ORDER BY entity_id DESC""", (season_id,))]
            active = season["status"] == "active"
            in_range = (not diary.first_day(season) or today >= diary.first_day(season)) and (
                not season["ends_on"] or today <= season["ends_on"])
            day = day or (today if active and in_range or not dates else dates[0])
            if day != today and day not in dates:
                raise cases.CaseError("Нет перекличек за выбранный день.", 404)
            calls = list(sheets(db, season_id, day).values())
            for sheet in calls:
                sheet.setdefault("rooms", dorm.rooms(db, season_id))
            return dict(day=day, today=today, dates=dates, timezone=season["timezone"],
                        active=active, can_start=active and day == today and in_range,
                        calls=calls)

    def write(sid, actor, request, cmd, call_id=None, day=None):
        with database() as db, immediate_transaction(db):
            season = cases.authorize(db, actor, sid, manage=True)
            action = "rollcall." + type(cmd).__name__.lower()
            key, digest, old = cases.replay(db, actor, action, request.headers.get("x-idempotency-key", ""),
                                          [sid, call_id, day, cmd.model_dump()])
            if old is not None:
                return old
            cases.authorize(db, actor, sid, manage=True, write=True)
            day = diary.check_date(season, day if call_id is not None else diary.season_today(season).isoformat())
            action_name = action
            calls = sheets(db, sid, day)
            if isinstance(cmd, Start):
                data = start(db, sid, actor, day, calls, cmd)
            else:
                sheet = calls.get(call_id)
                if not sheet or sheet["closed"]:
                    raise cases.CaseError("Перекличка закрыта или недоступна.", 409)
                if isinstance(cmd, Present):
                    data = [dict(id=call_id, account_id=aid, status="present")
                            for aid in sorted(set(cmd.account_ids))
                            if sheet["members"].get(str(aid), {}).get("status") == "pending"]
                    action_name = "rollcall.mark"      # история читает это как обычные отметки
                elif isinstance(cmd, Mark):
                    member = sheet["members"].get(str(cmd.account_id))
                    if not member:
                        raise cases.CaseError("Участника нет в списке.", 404)
                    if member["revision"] != cmd.revision:
                        raise cases.CaseError("Отметку уже изменили. Проверьте список.", 409)
                    data = dict(id=call_id, account_id=cmd.account_id, status=cmd.status)
                else:
                    data = complete(db, actor, sid, day, sheet, cmd)
            revision = sheet["revision"] if isinstance(cmd, Present) else 0
            for item in data if isinstance(data, list) else [data]:
                revision = db.execute("""INSERT INTO v4_audit_log
                    (actor_account_id,season_id,action,entity_type,entity_id,request_id,after_json)
                    VALUES (?,?,?,'rollcall',?,?,?)""",
                    (actor, sid, action_name, f"{sid}:{day}", request.state.request_id,
                     cases.encoded(item))).lastrowid
            result = dict(id=call_id or revision, revision=revision, day=day)
            if isinstance(cmd, Present):
                result["marked"] = len(data)
            db.execute("""INSERT INTO v4_idempotency_keys(account_id,operation,idempotency_key,
                request_hash,response_status,response_json) VALUES (?,?,?,?,200,?)""",
                (actor, action, key, digest, cases.encoded(result)))
            return result

    @app.post(root)
    def create(season_id: int, cmd: Start, request: Request, user=Depends(csrf)):
        return write(season_id, user.account_id, request, cmd)

    @app.post(root + "/{day}/{call_id}/mark")
    def mark(season_id: int, day: str, call_id: int, cmd: Mark, request: Request, user=Depends(csrf)):
        return write(season_id, user.account_id, request, cmd, call_id, day)

    @app.post(root + "/{day}/{call_id}/present")
    def present(season_id: int, day: str, call_id: int, cmd: Present, request: Request, user=Depends(csrf)):
        return write(season_id, user.account_id, request, cmd, call_id, day)

    @app.post(root + "/{day}/{call_id}/close")
    def close(season_id: int, day: str, call_id: int, cmd: Close, request: Request, user=Depends(csrf)):
        return write(season_id, user.account_id, request, cmd, call_id, day)

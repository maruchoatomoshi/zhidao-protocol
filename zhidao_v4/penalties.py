"""Штрафы: вожатый снимает ★ и REP за нарушение.

Суммы и причины — в assets/penalties/penalties.json. За день с одного ребёнка
снимается не больше дневного предела и никогда ниже нуля. Отменить можно в тот
же день, возвращается ровно снятое. Ребёнок узнаёт о штрафе личным
уведомлением: за что, сколько и от кого; другим оно не показывается.
"""
from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path

from . import cases, diary

APPLY = "penalty.apply"
REFUND = "penalty.refund"          # «.refund» экономика не считает заработком
RULES = Path(__file__).parent / "static/app/assets/penalties/penalties.json"


@lru_cache(maxsize=1)
def rules() -> dict:
    return json.loads(RULES.read_text(encoding="utf-8"))


def _level(code: str) -> dict:
    for level in rules()["levels"]:
        if level["code"] == code:
            return level
    raise cases.CaseError("Такого штрафа нет.", 404)


def _participant(conn, season_id: int, account_id: int) -> str:
    row = conn.execute(
        """SELECT a.display_name FROM v4_season_memberships m JOIN v4_accounts a ON a.id=m.account_id
           WHERE m.season_id=? AND m.account_id=? AND m.status='active' AND a.status='active'""",
        (season_id, account_id)).fetchone()
    if not row or cases.can_manage(conn, account_id, season_id):
        raise cases.CaseError("Штраф ставят только участникам поездки.", 404)
    return row[0]


def _left(conn, season_id: int, account_id: int, day: str) -> dict:
    stars, rep = conn.execute(
        """SELECT COALESCE(SUM(stars_taken),0), COALESCE(SUM(rep_taken),0) FROM v4_penalties
           WHERE season_id=? AND account_id=? AND day=? AND cancelled_at IS NULL""",
        (season_id, account_id, day)).fetchone()
    cap = rules()["daily_cap"]
    return {"stars": max(0, cap["stars"] - stars), "rep": max(0, cap["rep"] - rep)}


def state(conn, actor: int, season_id: int, account_id: int) -> dict:
    season = cases.authorize(conn, actor, season_id, manage=True)
    _participant(conn, season_id, account_id)
    day = diary.season_today(season).isoformat()
    titles = {level["code"]: level["title_ru"] for level in rules()["levels"]}
    rows = conn.execute(
        """SELECT p.*, a.display_name AS staff FROM v4_penalties p
           JOIN v4_accounts a ON a.id=p.actor_account_id
           WHERE p.season_id=? AND p.account_id=? ORDER BY p.id DESC LIMIT 10""",
        (season_id, account_id)).fetchall()
    return {
        "rules": rules(), "day": day, "left": _left(conn, season_id, account_id, day),
        "items": [{"id": r["id"], "title": titles[r["level"]], "reason": r["reason"],
                   "stars": r["stars_taken"], "rep": r["rep_taken"], "at": r["created_at"], "by": r["staff"],
                   "cancelled": bool(r["cancelled_at"]),
                   "can_cancel": not r["cancelled_at"] and r["day"] == day and season["status"] == "active"}
                  for r in rows],
    }


def _move(conn, actor, season_id, account_id, operation, stars, rep, reason) -> dict:
    """Изменить кошелёк и записать это в общий журнал."""
    cases.ensure_wallet(conn, account_id, season_id)
    conn.execute("UPDATE v4_case_wallets SET stars=stars+?, rep=rep+? WHERE season_id=? AND account_id=?",
                 (stars, rep, season_id, account_id))
    after = diary.full_wallet(conn, account_id, season_id)
    if stars or rep:
        conn.execute(
            """INSERT INTO v4_economy_operations(season_id, account_id, actor_account_id, operation,
                   stars_delta, scans_delta, rep_delta, stars_after, scans_after, rep_after, details_json)
               VALUES (?,?,?,?,?,0,?,?,?,?,?)""",
            (season_id, account_id, actor, operation, stars, rep, after["stars"], after["scans"],
             after["rep"], cases.encoded({"reason": reason})))
    return after


def _notify(conn, actor, season_id, account_id, key, title, lines) -> None:
    name = conn.execute("SELECT display_name FROM v4_accounts WHERE id=?", (account_id,)).fetchone()[0]
    staff = conn.execute("SELECT display_name FROM v4_accounts WHERE id=?", (actor,)).fetchone()[0]
    body = "\n".join([*lines, "Вожатый: " + staff])
    notice = conn.execute(
        """INSERT INTO v4_notices(season_id,author_id,request_key,fingerprint,audience,title,body,via_max)
           VALUES(?,?,?,?,?,?,?,0)""",
        (season_id, actor, key, cases.encoded([key, account_id]), name, title, body)).lastrowid
    conn.execute("INSERT INTO v4_notice_recipients(notice_id,account_id,delivery) VALUES(?,?,'app')",
                 (notice, account_id))


def _amount(stars: int, rep: int) -> str:
    return " и ".join([*([f"{stars}★"] if stars else []), *([f"{rep} REP"] if rep else [])])


def apply(conn, actor: int, season_id: int, key: str, account_id: int, level_code: str, reason: str,
          request_id=None):
    cases.authorize(conn, actor, season_id, manage=True)
    payload = {"season_id": season_id, "account_id": account_id, "level": level_code, "reason": reason}
    key, digest, old = cases.replay(conn, actor, APPLY, key, payload)
    if old is not None:
        return old, True
    season = cases.authorize(conn, actor, season_id, manage=True, write=True)
    _participant(conn, season_id, account_id)
    level = _level(level_code)
    reason = reason.strip()
    if not 3 <= len(reason) <= 200:
        raise cases.CaseError("Причина — от 3 до 200 символов.")
    day = diary.season_today(season).isoformat()
    cases.ensure_wallet(conn, account_id, season_id)
    wallet = diary.full_wallet(conn, account_id, season_id)
    left = _left(conn, season_id, account_id, day)
    stars = min(level["stars"], left["stars"], wallet["stars"])
    rep = min(level["rep"], left["rep"], wallet["rep"])
    penalty = conn.execute(
        """INSERT INTO v4_penalties(season_id,account_id,actor_account_id,level,reason,
               stars_taken,rep_taken,day) VALUES (?,?,?,?,?,?,?,?)""",
        (season_id, account_id, actor, level_code, reason, stars, rep, day)).lastrowid
    after = _move(conn, actor, season_id, account_id, APPLY, -stars, -rep, reason)
    taken = _amount(stars, rep)
    _notify(conn, actor, season_id, account_id, f"penalty/{penalty}/apply",
            "Штраф" if level["stars"] else "Предупреждение",
            [reason + ".", f"Снято: {taken}." if taken else "Звёзды и репутация не изменились."])
    response = {"id": penalty, "account_id": account_id, "stars": stars, "rep": rep, "wallet": after}
    cases.finish(conn, actor, season_id, APPLY, key, digest, response, request_id)
    return response, False


def cancel(conn, actor: int, season_id: int, penalty_id: int, request_id=None) -> dict:
    season = cases.authorize(conn, actor, season_id, manage=True, write=True)
    row = conn.execute("SELECT * FROM v4_penalties WHERE id=? AND season_id=?", (penalty_id, season_id)).fetchone()
    if not row:
        raise cases.CaseError("Штраф не найден.", 404)
    response = {"id": penalty_id, "account_id": row["account_id"], "stars": row["stars_taken"],
                "rep": row["rep_taken"]}
    if row["cancelled_at"]:                       # повторное нажатие ничего не возвращает второй раз
        return response
    if row["day"] != diary.season_today(season).isoformat():
        raise cases.CaseError("Отменить штраф можно только в тот же день.", 409)
    conn.execute("""UPDATE v4_penalties SET cancelled_at=strftime('%Y-%m-%dT%H:%M:%fZ','now'), cancelled_by=?
                    WHERE id=?""", (actor, penalty_id))
    _move(conn, actor, season_id, row["account_id"], REFUND, row["stars_taken"], row["rep_taken"],
          "Отмена штрафа: " + row["reason"])
    back = _amount(row["stars_taken"], row["rep_taken"])
    _notify(conn, actor, season_id, row["account_id"], f"penalty/{penalty_id}/cancel", "Штраф отменён",
            [row["reason"] + ".", f"Возвращено: {back}." if back else "Предупреждение снято."])
    conn.execute("""INSERT INTO v4_audit_log(actor_account_id,season_id,action,entity_type,entity_id,request_id)
                    VALUES (?,?,'penalty.cancel','penalty',?,?)""", (actor, season_id, str(penalty_id), request_id))
    return response

"""Новый пароль из приложения: забыл или вход заблокирован после неверных вводов.

Вожатый меняет пароль только участникам своей поездки, Марк Альбертович в
консоли — любой учётной записи, кроме своей. Пароль показывается один раз,
в базе остаётся только хэш; прежние входы этого человека закрываются, счётчик
неверных попыток обнуляется.
"""
from __future__ import annotations

from contextlib import closing

from fastapi import Depends, HTTPException, Request

from .auth import utc_text
from .cases import CaseError, authorize
from .db import connect_database, immediate_transaction
from .passphrase import PIN_LENGTH, passphrase, pin
from .security import hash_password
from .stamps import PARTICIPANTS

LOGIN = """SELECT e.id AS identity_id, e.provider_subject AS login, c.locked_until
    FROM v4_external_identities e JOIN v4_local_credentials c ON c.identity_id=e.id
    WHERE e.account_id=? AND e.provider_code='local'"""


def staff_roles(db, account_id: int) -> set[str]:
    return {r[0] for r in db.execute(
        """SELECT role_code FROM v4_role_assignments WHERE account_id=? AND revoked_at IS NULL
           AND role_code IN ('operator','architect','system_admin')""", (account_id,))}


def register_password_reset(app, current, csrf, architect_writer):
    def replace(request: Request, actor: int, target: int, check) -> dict:
        # Участнику — цифры, штату — прежние три слова.
        with closing(connect_database(app.state.db_path)) as db:
            staff = bool(staff_roles(db, target))
        # scrypt медленный нарочно: считаем до того, как занять запись в базу.
        password = passphrase() if staff else pin()
        encoded = hash_password(password, min_length=12 if staff else PIN_LENGTH)
        with closing(connect_database(app.state.db_path)) as db:
            try:
                with immediate_transaction(db):
                    season_id = check(db)
                    if bool(staff_roles(db, target)) != staff:
                        raise CaseError("Права этой учётной записи только что изменились. Повторите.", 409)
                    person = db.execute(
                        "SELECT display_name FROM v4_accounts WHERE id=? AND status='active'", (target,)).fetchone()
                    local = db.execute(LOGIN, (target,)).fetchone()
                    if not person or not local:
                        raise CaseError("У этой учётной записи нет входа по логину.", 404)
                    db.execute("""UPDATE v4_local_credentials SET password_hash=?, password_changed_at=?,
                        must_change_password=0, failed_attempts=0, locked_until=NULL WHERE identity_id=?""",
                               (encoded, utc_text(), local["identity_id"]))
                    db.execute("DELETE FROM v4_sessions WHERE account_id=?", (target,))
                    db.execute("""INSERT INTO v4_audit_log
                        (actor_account_id,season_id,action,entity_type,entity_id,request_id)
                        VALUES (?,?,'auth.password_reset','account',?,?)""",
                               (actor, season_id, str(target), request.state.request_id))
                    return {"name": person["display_name"], "login": local["login"], "password": password}
            except CaseError as exc:
                raise HTTPException(exc.status, str(exc)) from exc

    @app.get("/api/v4/seasons/{sid}/passwords")
    def participants(sid: int, user=Depends(current)):
        with closing(connect_database(app.state.db_path)) as db:
            db.execute("BEGIN")
            try:
                season = authorize(db, user.account_id, sid, manage=True)
            except CaseError as exc:
                raise HTTPException(exc.status, str(exc)) from exc
            now = utc_text()
            people = []
            for row in db.execute(PARTICIPANTS, (sid,)).fetchall():
                local = db.execute(LOGIN, (row["id"],)).fetchone()
                if not local or staff_roles(db, row["id"]):
                    continue
                people.append({"account_id": row["id"], "name": row["name"], "group": row["grp"],
                               "login": local["login"],
                               "locked": bool(local["locked_until"] and local["locked_until"] > now)})
            people.sort(key=lambda p: (not p["locked"], p["name"].lower()))
            return {"season": sid, "name": season["name"], "people": people}

    @app.post("/api/v4/seasons/{sid}/passwords/{account_id}")
    def for_participant(sid: int, account_id: int, request: Request, user=Depends(csrf)):
        def check(db):
            authorize(db, user.account_id, sid, manage=True)
            members = {r["id"] for r in db.execute(PARTICIPANTS, (sid,))}
            if account_id not in members or staff_roles(db, account_id):
                raise CaseError("Пароль можно поменять только участнику этой поездки.", 403)
            return sid
        return replace(request, user.account_id, account_id, check)

    @app.post("/api/v4/admin/accounts/{account_id}/password")
    def for_any_account(account_id: int, request: Request, user=Depends(architect_writer)):
        def check(db):
            if account_id == user.account_id:
                raise CaseError("Свой пароль здесь не меняют.", 409)
            roles = staff_roles(db, account_id)
            if "system_admin" in roles and not user.has_global_role("system_admin"):
                raise CaseError("Этот пароль может поменять только системный администратор.", 403)
            local = db.execute(LOGIN, (account_id,)).fetchone()
            login = local["login"] if local else ""
            # Бот входит паролем из bot.env: сменить здесь — значит молча его выключить.
            if roles and (login == "bot" or login.startswith("bot.")):
                raise CaseError("Это учётная запись бота: её пароль меняют на сервере вместе с bot.env.", 409)
            return None
        return replace(request, user.account_id, account_id, check)

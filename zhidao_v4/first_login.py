"""«Я здесь впервые»: ребёнок по имени и кодовому слову один раз получает свой вход.

Учётные записи заводит Марк Альбертович импортом списка; здесь ничего не
создаётся. Выдачу открывает и закрывает персонал поездки. Пароль придумывается
в момент выдачи и показывается один раз. Уже входившему или уже получавшему
новые данные не выдаются: иначе зная чужое имя можно было бы отобрать аккаунт.
"""
from __future__ import annotations

import hmac
import json
import secrets
import threading
import time
from collections import deque
from contextlib import closing

from fastapi import Depends, HTTPException, Request
from pydantic import BaseModel, ConfigDict, Field

from .auth import utc_text
from .cases import CaseError, authorize
from .db import connect_database, immediate_transaction
from .passphrase import PIN_LENGTH, pin
from .password_reset import LOGIN
from .roster_api import same_person
from .security import hash_password
from .stamps import PARTICIPANTS

WORDS = ("кокос", "манго", "дельфин", "бамбук", "панда", "лотос", "ракушка", "маяк", "коралл", "фонарик")
WRONG_PER_HOUR = 100
UNKNOWN = "Не нашли такое имя. Напиши имя и фамилию, например: Саша Иванов. Не получается — подойди к вожатому."
TAKEN = "По этому имени вход уже получали. Подойди к вожатому — он даст новый пароль."
CLOSED = "Сейчас вход не выдаётся. Подойди к вожатому."


class Claim(BaseModel):
    model_config = ConfigDict(extra="forbid")
    name: str = Field(min_length=1, max_length=100)
    word: str = Field(min_length=1, max_length=40)


class Gate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    open: bool
    word: str | None = Field(default=None, max_length=40)


def fold(word: str) -> str:
    return "".join(word.casefold().replace("ё", "е").split())


def _gate(meta_json: str) -> dict:
    return json.loads(meta_json or "{}").get("first_login") or {}


def _open_season(db):
    for row in db.execute("""SELECT id, metadata_json FROM v4_seasons
            WHERE status IN ('draft','active') ORDER BY id DESC"""):
        gate = _gate(row["metadata_json"])
        if gate.get("open"):
            return row["id"], gate
    return None, None


def _used(db, account_id: int) -> bool:
    """Входил хоть раз или уже получал данные здесь."""
    return bool(db.execute("SELECT 1 FROM v4_sessions WHERE account_id=? LIMIT 1", (account_id,)).fetchone()
                or db.execute("""SELECT 1 FROM v4_audit_log WHERE entity_type='account' AND entity_id=?
                    AND action IN ('auth.first_login','auth.password_reset') LIMIT 1""",
                              (str(account_id),)).fetchone())


def _find(db, season_id: int, name: str) -> int:
    wanted = same_person(name)
    found = [r["id"] for r in db.execute(PARTICIPANTS, (season_id,)) if same_person(r["name"]) == wanted]
    if not found:
        raise CaseError(UNKNOWN, 404)
    if len(found) > 1:
        raise CaseError("В поездке есть тёзки. Подойди к вожатому.", 409)
    if _used(db, found[0]):
        raise CaseError(TAKEN, 409)
    return found[0]


def register_first_login(app, current, csrf, consume_slot):
    wrong: deque = deque()
    lock = threading.Lock()

    def connect():
        return closing(connect_database(app.state.db_path))

    @app.get("/api/v4/first-login")
    def available():
        with connect() as db:
            return {"open": _open_season(db)[0] is not None}

    @app.post("/api/v4/first-login")
    def claim(payload: Claim, request: Request):
        consume_slot(request)
        now = time.monotonic()
        with lock:
            while wrong and now - wrong[0] >= 3600:
                wrong.popleft()
            if len(wrong) >= WRONG_PER_HOUR:
                raise HTTPException(429, "Слишком много неверных попыток. Подойди к вожатому.")
        try:
            with connect() as db:
                season_id, gate = _open_season(db)
                if season_id is None:
                    raise CaseError(CLOSED, 403)
                if not hmac.compare_digest(fold(payload.word).encode(), fold(gate["word"]).encode()):
                    with lock:
                        wrong.append(now)
                    raise CaseError("Кодовое слово не подходит.", 403)
                target = _find(db, season_id, payload.name)
            # scrypt медленный нарочно: считаем до того, как занять запись в базу.
            password = pin()
            encoded = hash_password(password, min_length=PIN_LENGTH)
            with connect() as db, immediate_transaction(db):
                if _open_season(db)[0] != season_id or _find(db, season_id, payload.name) != target:
                    raise CaseError("Данные только что изменились. Нажми ещё раз.", 409)
                local = db.execute(LOGIN, (target,)).fetchone()
                if not local:
                    raise CaseError("Для тебя ещё нет логина. Подойди к вожатому.", 404)
                db.execute("""UPDATE v4_local_credentials SET password_hash=?, password_changed_at=?,
                    must_change_password=0, failed_attempts=0, locked_until=NULL WHERE identity_id=?""",
                           (encoded, utc_text(), local["identity_id"]))
                db.execute("""INSERT INTO v4_audit_log
                    (actor_account_id,season_id,action,entity_type,entity_id,request_id)
                    VALUES (?,?,'auth.first_login','account',?,?)""",
                           (target, season_id, str(target), request.state.request_id))
                person = db.execute("SELECT display_name FROM v4_accounts WHERE id=?", (target,)).fetchone()
                return {"name": person["display_name"], "login": local["login"], "password": password}
        except CaseError as exc:
            raise HTTPException(exc.status, str(exc)) from exc

    def state(db, season_id: int) -> dict:
        row = db.execute("SELECT metadata_json FROM v4_seasons WHERE id=?", (season_id,)).fetchone()
        gate = _gate(row["metadata_json"])
        people = [r["id"] for r in db.execute(PARTICIPANTS, (season_id,))]
        got = sum(_used(db, account) for account in people)
        # Кто есть кто: уже заходил в приложение, только получил пароль, ещё ничего не получал.
        who = {"entered": [], "issued": [], "none": []}
        for account in people:
            name = db.execute("SELECT display_name FROM v4_accounts WHERE id=?", (account,)).fetchone()[0]
            entered = db.execute("SELECT 1 FROM v4_sessions WHERE account_id=? LIMIT 1", (account,)).fetchone()
            who["entered" if entered else "issued" if _used(db, account) else "none"].append(name)
        for names in who.values():
            names.sort(key=str.casefold)
        return {"open": bool(gate.get("open")), "word": gate.get("word") or "",
                "got": got, "waiting": len(people) - got, "who": who}

    @app.get("/api/v4/seasons/{sid}/first-login")
    def gate_state(sid: int, user=Depends(current)):
        with connect() as db:
            db.execute("BEGIN")
            try:
                authorize(db, user.account_id, sid, manage=True)
            except CaseError as exc:
                raise HTTPException(exc.status, str(exc)) from exc
            return state(db, sid)

    @app.post("/api/v4/seasons/{sid}/first-login")
    def set_gate(sid: int, payload: Gate, request: Request, user=Depends(csrf)):
        try:
            with connect() as db, immediate_transaction(db):
                season = authorize(db, user.account_id, sid, manage=True)
                if season["status"] not in ("draft", "active"):
                    raise CaseError("Сезон недоступен.", 409)
                meta = json.loads(season["metadata_json"] or "{}")
                gate = meta.get("first_login") or {}
                word = " ".join((payload.word or "").split()) or gate.get("word") or secrets.choice(WORDS)
                if len(fold(word)) < 4:
                    raise CaseError("Кодовое слово — не короче четырёх букв.", 400)
                meta["first_login"] = {"open": payload.open, "word": word}
                db.execute("UPDATE v4_seasons SET metadata_json=? WHERE id=?",
                           (json.dumps(meta, ensure_ascii=False), sid))
                db.execute("""INSERT INTO v4_audit_log
                    (actor_account_id,season_id,action,entity_type,entity_id,request_id,after_json)
                    VALUES (?,?,'auth.first_login_gate','season',?,?,?)""",
                           (user.account_id, sid, str(sid), request.state.request_id,
                            json.dumps({"open": payload.open})))
                return state(db, sid)
        except CaseError as exc:
            raise HTTPException(exc.status, str(exc)) from exc

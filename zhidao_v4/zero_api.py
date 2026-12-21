"""Маршруты PROJECT ZERO (ядро). Сезон — как у скрытых файлов, права — как у кейсов."""
from __future__ import annotations

import threading
import time
from collections import defaultdict, deque
from contextlib import contextmanager

from fastapi import Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from . import campus, zero
from .cases import CaseError, can_manage
from .db import connect_database, immediate_transaction
from .seasons import SeasonValidationError

ATTEMPTS_PER_MINUTE = 12


class MemoryPayload(BaseModel):
    model_config = ConfigDict(extra="forbid")
    code: str = Field(min_length=1, max_length=40)
    reaction: str = Field(min_length=1, max_length=40)


class AnswerPayload(BaseModel):
    model_config = ConfigDict(extra="forbid")
    event: str = Field(min_length=1, max_length=40)
    option: str = Field(min_length=1, max_length=40)


class PhrasePayload(BaseModel):
    model_config = ConfigDict(extra="forbid")
    phrase: str = Field(min_length=1, max_length=60)


class DayPayload(BaseModel):
    model_config = ConfigDict(extra="forbid")
    day: int | None = Field(default=None, ge=0, le=18)


class HintsPayload(BaseModel):
    model_config = ConfigDict(extra="forbid")
    open: bool


class GhostPayload(BaseModel):
    model_config = ConfigDict(extra="forbid")
    tab: str = Field(min_length=1, max_length=20)


class DecidePayload(BaseModel):
    model_config = ConfigDict(extra="forbid")
    decision: str = Field(min_length=1, max_length=40)
    value: str = Field(min_length=1, max_length=20)


class ResolvePayload(BaseModel):
    model_config = ConfigDict(extra="forbid")
    event: str = Field(min_length=1, max_length=40)


def register_zero(app, current_principal, csrf_principal):
    attempts = defaultdict(deque)
    attempts_lock = threading.Lock()

    def throttle(account_id: int) -> None:
        now = time.monotonic()
        with attempts_lock:
            queue = attempts[account_id]
            while queue and now - queue[0] >= 60:
                queue.popleft()
            if len(queue) >= ATTEMPTS_PER_MINUTE:
                raise HTTPException(429, "Слишком много попыток. Подождите минуту.", headers={"Retry-After": "60"})
            queue.append(now)

    @contextmanager
    def database():
        conn = connect_database(app.state.db_path)
        try:
            yield conn
        except CaseError as exc:
            raise HTTPException(exc.status, str(exc)) from exc
        except SeasonValidationError as exc:
            raise HTTPException(400, str(exc)) from exc
        finally:
            conn.close()

    def season_of(conn, account_id: int) -> int:
        season_id = campus.active_season_id(conn, account_id)
        if season_id is None:
            raise HTTPException(409, "Нет активного сезона.")
        return season_id

    def player_season(conn, account_id: int) -> int:
        season_id = season_of(conn, account_id)
        if can_manage(conn, account_id, season_id):
            raise HTTPException(403, "Вожатые ведут игру из консоли режиссёра, а не играют в неё.")
        return season_id

    @app.get("/api/v4/zero")
    def zero_view(principal=Depends(current_principal)):
        with database() as conn:
            season_id = campus.active_season_id(conn, principal.account_id)
            if season_id is None:
                return {"season_id": None, "events": [], "puzzles": {}}
            if can_manage(conn, principal.account_id, season_id):   # вожатые ведут игру, а не играют: даже с членством
                return {"season_id": season_id, "staff": True, "events": [], "puzzles": {}}
            with immediate_transaction(conn):
                return zero.view(conn, principal.account_id, season_id)

    @app.get("/api/v4/zero/passport")
    def zero_passport(principal=Depends(current_principal)):
        with database() as conn:
            season_id = campus.active_season_id(conn, principal.account_id)
            if season_id is None or can_manage(conn, principal.account_id, season_id):
                return {"badge": None}
            try:
                return {"badge": zero.passport_badge(conn, principal.account_id, season_id)}
            except CaseError:
                return {"badge": None}

    @app.post("/api/v4/zero/answer")
    def zero_answer(payload: AnswerPayload, principal=Depends(csrf_principal)):
        throttle(principal.account_id)
        with database() as conn:
            season_id = player_season(conn, principal.account_id)
            with immediate_transaction(conn):
                body = zero.answer(conn, principal.account_id, season_id, payload.event, payload.option)
            if body.get("closed"):
                raise HTTPException(409, "Этот выбор уже закрыт.")
            return body

    @app.post("/api/v4/zero/memory")
    def zero_memory(payload: MemoryPayload, principal=Depends(csrf_principal)):
        throttle(principal.account_id)
        with database() as conn:
            season_id = player_season(conn, principal.account_id)
            with immediate_transaction(conn):
                return zero.memory_react(conn, principal.account_id, season_id, payload.code, payload.reaction)

    @app.post("/api/v4/zero/ghosts")
    def zero_ghost(payload: GhostPayload, principal=Depends(csrf_principal)):
        throttle(principal.account_id)
        with database() as conn:
            season_id = player_season(conn, principal.account_id)
            with immediate_transaction(conn):
                return zero.ghost(conn, principal.account_id, season_id, payload.tab)

    @app.post("/api/v4/zero/puzzles/{code}/solve")
    def zero_solve(code: str, payload: PhrasePayload, principal=Depends(csrf_principal)):
        throttle(principal.account_id)
        with database() as conn:
            season_id = player_season(conn, principal.account_id)
            with immediate_transaction(conn):
                return zero.solve(conn, principal.account_id, season_id, code, payload.phrase)

    @app.post("/api/v4/zero/puzzles/{code}/hint")
    def zero_hint(code: str, principal=Depends(csrf_principal)):
        throttle(principal.account_id)
        with database() as conn:
            season_id = player_season(conn, principal.account_id)
            with immediate_transaction(conn):
                return zero.hint(conn, principal.account_id, season_id, code)

    @app.get("/api/v4/zero/director")
    def zero_director(principal=Depends(current_principal)):
        with database() as conn:
            season_id = season_of(conn, principal.account_id)
            return zero.director_view(conn, principal.account_id, season_id)

    @app.get("/api/v4/zero/marks")
    def zero_marks(principal=Depends(current_principal)):
        with database() as conn:
            season_id = season_of(conn, principal.account_id)
            return zero.marks_view(conn, principal.account_id, season_id)

    @app.post("/api/v4/zero/director/day")
    def zero_director_day(payload: DayPayload, principal=Depends(csrf_principal)):
        with database() as conn:
            season_id = season_of(conn, principal.account_id)
            with immediate_transaction(conn):
                return zero.director_set_day(conn, principal.account_id, season_id, payload.day)

    @app.post("/api/v4/zero/director/hints")
    def zero_director_hints(payload: HintsPayload, principal=Depends(csrf_principal)):
        with database() as conn:
            season_id = season_of(conn, principal.account_id)
            with immediate_transaction(conn):
                return zero.director_hints(conn, principal.account_id, season_id, payload.open)

    @app.post("/api/v4/zero/director/resolve")
    def zero_director_resolve(payload: ResolvePayload, principal=Depends(csrf_principal)):
        with database() as conn:
            season_id = season_of(conn, principal.account_id)
            with immediate_transaction(conn):
                return zero.director_resolve(conn, principal.account_id, season_id, payload.event)

    @app.post("/api/v4/zero/director/decide")
    def zero_director_decide(payload: DecidePayload, principal=Depends(csrf_principal)):
        with database() as conn:
            season_id = season_of(conn, principal.account_id)
            with immediate_transaction(conn):
                body = zero.director_decide(conn, principal.account_id, season_id, payload.decision, payload.value)
            if body.get("closed"):
                raise HTTPException(409, "Решение уже принято, его нельзя изменить.")
            return body

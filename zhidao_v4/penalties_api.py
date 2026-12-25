"""Маршруты штрафов. Всё — только для вожатых и Марка Альбертовича."""
from __future__ import annotations

from contextlib import closing

from fastapi import Depends, HTTPException, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel, ConfigDict, Field

from . import penalties
from .cases import CaseError
from .db import connect_database, immediate_transaction
from .seasons import SeasonValidationError


class Fine(BaseModel):
    model_config = ConfigDict(extra="forbid")
    account_id: int = Field(gt=0, strict=True)
    level: str = Field(min_length=1, max_length=20)
    reason: str = Field(min_length=1, max_length=200)


def register_penalties(app, current_principal, csrf_principal):
    def run(work):
        try:
            with closing(connect_database(app.state.db_path)) as db, immediate_transaction(db):
                return work(db)
        except CaseError as exc:
            raise HTTPException(exc.status, str(exc)) from exc
        except SeasonValidationError as exc:
            raise HTTPException(400, str(exc)) from exc

    @app.get("/api/v4/seasons/{season_id}/penalties")
    def read(season_id: int, account_id: int, principal=Depends(current_principal)):
        return run(lambda db: penalties.state(db, principal.account_id, season_id, account_id))

    @app.post("/api/v4/seasons/{season_id}/penalties")
    def fine(season_id: int, payload: Fine, request: Request, principal=Depends(csrf_principal)):
        result, replayed = run(lambda db: penalties.apply(
            db, principal.account_id, season_id, request.headers.get("x-idempotency-key", ""),
            payload.account_id, payload.level, payload.reason, request.state.request_id))
        return JSONResponse(result, headers={"X-Idempotent-Replayed": str(replayed).lower()})

    @app.post("/api/v4/seasons/{season_id}/penalties/{penalty_id}/cancel")
    def cancel(season_id: int, penalty_id: int, request: Request, principal=Depends(csrf_principal)):
        return run(lambda db: penalties.cancel(
            db, principal.account_id, season_id, penalty_id, request.state.request_id))

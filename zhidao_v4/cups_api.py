"""Маршруты кубков. Сезон — тот, в котором человек участвует сейчас."""
from __future__ import annotations

from contextlib import closing

from fastapi import Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from . import campus, cups
from .cases import CaseError
from .db import connect_database, immediate_transaction


class Claim(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid")
    code: str = Field(max_length=16)


def register_cups(app, current_principal, csrf_principal):
    def run(account_id: int, action):
        with closing(connect_database(app.state.db_path)) as conn:
            try:
                season_id = campus.active_season_id(conn, account_id)
                if season_id is None:
                    return {"season_id": None, "account_id": account_id, "earned": []}
                with immediate_transaction(conn):
                    return action(conn, season_id)
            except CaseError as exc:
                raise HTTPException(exc.status, str(exc)) from exc

    @app.get("/api/v4/cups")
    def state(principal=Depends(current_principal)):
        return run(principal.account_id, lambda conn, sid: cups.view(conn, principal.account_id, sid))

    @app.post("/api/v4/cups/claim")
    def claim(payload: Claim, principal=Depends(csrf_principal)):
        return run(principal.account_id,
                   lambda conn, sid: cups.claim(conn, principal.account_id, sid, payload.code))

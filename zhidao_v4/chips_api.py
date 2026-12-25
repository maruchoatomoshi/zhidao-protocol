"""Маршруты чипов. Повторная вставка того же чипа ничего не меняет."""
from __future__ import annotations

from contextlib import closing

from fastapi import Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from . import chips
from .cases import CaseError
from .db import connect_database, immediate_transaction
from .seasons import SeasonValidationError


class Wear(BaseModel):
    model_config = ConfigDict(extra="forbid")
    item_code: str = Field(min_length=1, max_length=40)


def register_chips(app, current_principal, csrf_principal):
    def run(work):
        try:
            with closing(connect_database(app.state.db_path)) as db, immediate_transaction(db):
                return work(db)
        except CaseError as exc:
            raise HTTPException(exc.status, str(exc)) from exc
        except SeasonValidationError as exc:
            raise HTTPException(400, str(exc)) from exc

    @app.get("/api/v4/seasons/{season_id}/chips")
    def read(season_id: int, principal=Depends(current_principal)):
        return run(lambda db: chips.state(db, season_id, principal.account_id))

    @app.post("/api/v4/seasons/{season_id}/chips")
    def wear(season_id: int, payload: Wear, principal=Depends(csrf_principal)):
        return run(lambda db: chips.wear(db, season_id, principal.account_id, payload.item_code))

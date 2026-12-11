"""Маршруты своих точек и карты вожатых. Права и CSRF — как у меток."""
from __future__ import annotations

import threading
import time
from collections import defaultdict, deque
from contextlib import contextmanager
from typing import Optional

from fastapi import Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from . import campus, places
from .cases import CaseError
from .db import connect_database, immediate_transaction
from .seasons import SeasonValidationError

WRITES_PER_MINUTE = 12


class PlacePayload(BaseModel):
    model_config = ConfigDict(extra="forbid")
    lat: float = Field(ge=-90.0, le=90.0)
    lon: float = Field(ge=-180.0, le=180.0)
    accuracy_m: float = Field(ge=0.0, le=100000.0)
    title: str = Field(min_length=1, max_length=80)
    icon: str = Field(min_length=1, max_length=8)
    share: bool = False


class StaffPlacePayload(BaseModel):
    model_config = ConfigDict(extra="forbid")
    lat: float = Field(ge=-90.0, le=90.0)
    lon: float = Field(ge=-180.0, le=180.0)
    accuracy_m: float = Field(ge=0.0, le=100000.0)
    title: str = Field(min_length=1, max_length=80)
    icon: str = Field(min_length=1, max_length=8)
    category: str = Field(min_length=1, max_length=10)
    note: Optional[str] = Field(default=None, max_length=400)


class TitlePayload(BaseModel):
    model_config = ConfigDict(extra="forbid")
    title: str = Field(min_length=1, max_length=80)


class ApprovePayload(BaseModel):
    model_config = ConfigDict(extra="forbid")
    title: Optional[str] = Field(default=None, max_length=80)


class RejectPayload(BaseModel):
    model_config = ConfigDict(extra="forbid")
    reason: str = Field(min_length=1, max_length=20)


class OpenPayload(BaseModel):
    model_config = ConfigDict(extra="forbid")
    opened: bool


def register_places(app, current_principal, csrf_principal):
    history = defaultdict(deque)
    lock = threading.Lock()

    def throttle(account_id: int) -> None:
        now = time.monotonic()
        with lock:
            queue = history[account_id]
            while queue and now - queue[0] >= 60:
                queue.popleft()
            if len(queue) >= WRITES_PER_MINUTE:
                raise HTTPException(429, "Слишком часто. Подождите минуту.", headers={"Retry-After": "60"})
            queue.append(now)

    @contextmanager
    def database():
        conn = connect_database(app.state.db_path)
        try:
            yield conn
        except CaseError as exc:
            raise HTTPException(exc.status, str(exc)) from exc
        except campus.CampusError as exc:
            raise HTTPException(exc.status_code, str(exc)) from exc
        except SeasonValidationError as exc:
            raise HTTPException(400, str(exc)) from exc
        finally:
            conn.close()

    def season_of(conn, account_id: int) -> int:
        season_id = campus.active_season_id(conn, account_id)
        if season_id is None:
            raise HTTPException(409, "Нет активного сезона: точки пока негде ставить.")
        return season_id

    def write(principal, action):
        throttle(principal.account_id)
        with database() as conn:
            season_id = season_of(conn, principal.account_id)
            with immediate_transaction(conn):
                return action(conn, principal.account_id, season_id)

    @app.get("/api/v4/campus/places")
    def places_view(principal=Depends(current_principal)):
        with database() as conn:
            season_id = campus.active_season_id(conn, principal.account_id)
            if season_id is None:
                return {"season_id": None, "places": [], "quota": None, "can_moderate": False, "pending": 0}
            conn.execute("BEGIN")
            return places.view(conn, principal.account_id, season_id)

    @app.post("/api/v4/campus/places")
    def places_create(payload: PlacePayload, principal=Depends(csrf_principal)):
        return write(principal, lambda c, a, s: places.create(
            c, a, s, lon=payload.lon, lat=payload.lat, accuracy_m=payload.accuracy_m,
            title=payload.title, icon=payload.icon, share=payload.share))

    @app.post("/api/v4/campus/places/staff")
    def places_staff_create(payload: StaffPlacePayload, principal=Depends(csrf_principal)):
        return write(principal, lambda c, a, s: places.create_staff(
            c, a, s, lon=payload.lon, lat=payload.lat, accuracy_m=payload.accuracy_m, title=payload.title,
            icon=payload.icon, category=payload.category, note=payload.note))

    @app.post("/api/v4/campus/places/{place_id}/share")
    def places_share(place_id: int, principal=Depends(csrf_principal)):
        return write(principal, lambda c, a, s: places.share(c, a, s, place_id))

    @app.post("/api/v4/campus/places/{place_id}/withdraw")
    def places_withdraw(place_id: int, principal=Depends(csrf_principal)):
        return write(principal, lambda c, a, s: places.withdraw(c, a, s, place_id))

    @app.post("/api/v4/campus/places/{place_id}/rename")
    def places_rename(place_id: int, payload: TitlePayload, principal=Depends(csrf_principal)):
        return write(principal, lambda c, a, s: places.rename(c, a, s, place_id, payload.title))

    @app.post("/api/v4/campus/places/{place_id}/delete")
    def places_delete(place_id: int, principal=Depends(csrf_principal)):
        return write(principal, lambda c, a, s: places.remove(c, a, s, place_id))

    @app.post("/api/v4/campus/places/{place_id}/approve")
    def places_approve(place_id: int, payload: ApprovePayload, principal=Depends(csrf_principal)):
        return write(principal, lambda c, a, s: places.approve(c, a, s, place_id, payload.title))

    @app.post("/api/v4/campus/places/{place_id}/reject")
    def places_reject(place_id: int, payload: RejectPayload, principal=Depends(csrf_principal)):
        return write(principal, lambda c, a, s: places.reject(c, a, s, place_id, payload.reason))

    @app.post("/api/v4/campus/places/{place_id}/open")
    def places_open(place_id: int, payload: OpenPayload, principal=Depends(csrf_principal)):
        return write(principal, lambda c, a, s: places.set_open(c, a, s, place_id, payload.opened))

    @app.post("/api/v4/campus/places/{place_id}/remove")
    def places_remove(place_id: int, principal=Depends(csrf_principal)):
        return write(principal, lambda c, a, s: places.remove_staff(c, a, s, place_id))

"""Маршруты кампании поездки (V4_CAMPAIGN.md): Дома, Приказы штаба, серия."""
from __future__ import annotations

from contextlib import contextmanager

from fastapi import Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from . import campaign, campus, finale, shop
from .cases import CaseError
from .db import connect_database, immediate_transaction


class SkipPayload(BaseModel):
    model_config = ConfigDict(extra="forbid")
    day: str = Field(min_length=10, max_length=10)
    skip: bool = True


class BidPayload(BaseModel):
    model_config = ConfigDict(extra="forbid")
    lot: str = Field(min_length=1, max_length=40)
    amount: int = Field(ge=0, le=100000)


def register_campaign(app, current_principal, csrf_principal):
    @contextmanager
    def database():
        conn = connect_database(app.state.db_path)
        try:
            yield conn
        except CaseError as exc:
            raise HTTPException(exc.status, str(exc)) from exc
        finally:
            conn.close()

    def season_row(conn, account_id: int):
        season_id = campus.active_season_id(conn, account_id)
        if season_id is None:
            return None
        return conn.execute("SELECT * FROM v4_seasons WHERE id=?", (season_id,)).fetchone()

    @app.get("/api/v4/campaign")
    def campaign_view(principal=Depends(current_principal)):
        with database() as conn:
            season = season_row(conn, principal.account_id)
            if season is None:
                return {"season_id": None, "campaign": None, "houses": [], "house": None, "orders": None, "news": []}
            now = shop.utcnow()
            # Главная зовёт это раз в минуту у каждого: читаем в обычной транзакции
            # и берём блокировку на запись, только если есть что записать.
            conn.execute("BEGIN")
            try:
                write = campaign.needs_write(conn, season, principal.account_id, now)
                if not write:
                    result = campaign.view(conn, season, principal.account_id, now)
            finally:
                conn.execute("ROLLBACK")
            if not write:
                return result
            with immediate_transaction(conn):
                news = campaign.ensure(conn, season, principal.account_id, now)
                return campaign.view(conn, season, principal.account_id, now, news)

    @app.get("/api/v4/campaign/staff")
    def campaign_staff(principal=Depends(current_principal)):
        with database() as conn:
            season = season_row(conn, principal.account_id)
            if season is None:
                raise HTTPException(409, "Нет активного сезона.")
            conn.execute("BEGIN")
            try:
                return campaign.staff_summary(conn, principal.account_id, season, shop.utcnow())
            finally:
                conn.execute("ROLLBACK")

    @app.post("/api/v4/campaign/skip-day")
    def campaign_skip_day(payload: SkipPayload, principal=Depends(csrf_principal)):
        with database() as conn:
            season = season_row(conn, principal.account_id)
            if season is None:
                raise HTTPException(409, "Нет активного сезона.")
            with immediate_transaction(conn):
                return campaign.skip_day(conn, principal.account_id, season, payload.day, shop.utcnow(), skip=payload.skip)

    @app.get("/api/v4/campaign/finale")
    def finale_view(principal=Depends(current_principal)):
        with database() as conn:
            season = season_row(conn, principal.account_id)
            if season is None:
                return {"state": None}
            now = shop.utcnow()
            conn.execute("BEGIN")
            try:
                write = finale.needs_settle(conn, season, now)
                if not write:
                    result = finale.view(conn, season, principal.account_id, now)
            finally:
                conn.execute("ROLLBACK")
            if not write:
                return result
            with immediate_transaction(conn):
                finale.settle(conn, season, now)
                return finale.view(conn, season, principal.account_id, now)

    @app.put("/api/v4/campaign/auction/bid")
    def auction_bid(payload: BidPayload, principal=Depends(csrf_principal)):
        with database() as conn:
            season = season_row(conn, principal.account_id)
            if season is None:
                raise HTTPException(409, "Нет активного сезона.")
            with immediate_transaction(conn):
                finale.bid(conn, season, principal.account_id, payload.lot, payload.amount, shop.utcnow())
                return finale.view(conn, season, principal.account_id, shop.utcnow())

    @app.post("/api/v4/campaign/auction/close")
    def auction_close(principal=Depends(csrf_principal)):
        with database() as conn:
            season = season_row(conn, principal.account_id)
            if season is None:
                raise HTTPException(409, "Нет активного сезона.")
            with immediate_transaction(conn):
                now = shop.utcnow()
                finale.force_close(conn, principal.account_id, season, now)
                return finale.view(conn, season, principal.account_id, now)

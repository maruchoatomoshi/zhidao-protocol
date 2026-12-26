"""Маршруты витрины дня. Права, CSRF и защита от повтора — как у кейсов."""
import json
from .auth import utc_text
from contextlib import contextmanager
from typing import Literal

from fastapi import Depends, HTTPException, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel, ConfigDict, Field

from . import shop, street
from .cases import CaseError
from .db import connect_database, immediate_transaction
from .seasons import SeasonValidationError


class EditOffer(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    revision: int
    code: str
    price: int
    stock: int = Field(ge=3, le=10)
    enabled: bool


class BuyPayload(BaseModel):
    model_config = ConfigDict(extra="forbid")
    item_code: str = Field(min_length=1, max_length=40)
    expected_price: int | None = Field(default=None, strict=True, gt=0)
    # День витрины, которую видел покупатель: вчерашняя витрина не продаёт.
    shop_day: str = Field(pattern=r"^\d{4}-\d{2}-\d{2}$")


class StreetAction(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    code: str = Field(max_length=40)
    recipient: int | None = Field(default=None, gt=0)
    item: str | None = Field(default=None, max_length=40)
    tint: str | None = Field(default=None, max_length=12)
    letter: int | None = Field(default=None, gt=0)
    wear: bool = False


class EquipPayload(BaseModel):
    model_config = ConfigDict(extra="forbid")
    slot: Literal["wallpaper", "frame", "sounds", "card"]
    item_code: str | None = Field(default=None, max_length=40)


def register_shop(app, current_principal, csrf_principal):
    shop.catalogue()  # Битый каталог — ошибка старта, а не посреди покупки.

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

    @app.get("/api/v4/seasons/{season_id}/shop/street")
    def street_state(season_id: int, principal=Depends(current_principal)):
        with database() as conn:
            return street.state(conn, season_id, principal.account_id)

    @app.post("/api/v4/seasons/{season_id}/shop/street")
    def street_use(season_id: int, payload: StreetAction, request: Request, principal=Depends(csrf_principal)):
        with database() as conn, immediate_transaction(conn):
            return street.use(conn, season_id, principal.account_id,
                              request.headers.get("x-idempotency-key", ""), payload.model_dump(), request.state.request_id)

    @app.get("/api/v4/shop/catalogue")
    def shop_catalogue():
        return shop.catalogue()

    @app.get("/api/v4/seasons/{season_id}/shop")
    def shop_state(season_id: int, principal=Depends(current_principal)):
        with database() as conn:
            # Первое открытие витрины за день сохраняет её набор — это запись.
            with immediate_transaction(conn):
                return shop.state(conn, principal.account_id, season_id)

    @app.post("/api/v4/seasons/{season_id}/shop/buy")
    def shop_buy(season_id: int, payload: BuyPayload, request: Request, principal=Depends(csrf_principal)):
        with database() as conn:
            with immediate_transaction(conn):
                result, replayed = shop.buy(
                    conn, principal.account_id, season_id, request.headers.get("x-idempotency-key", ""),
                    payload.item_code, payload.shop_day, request.state.request_id, payload.expected_price,
                )
        return JSONResponse(result, headers={"X-Idempotent-Replayed": str(replayed).lower()})

    @app.post("/api/v4/seasons/{season_id}/shop/equip")
    def shop_equip(season_id: int, payload: EquipPayload, principal=Depends(csrf_principal)):
        with database() as conn:
            with immediate_transaction(conn):
                return shop.equip(conn, principal.account_id, season_id, payload.slot, payload.item_code)

    def admin_season(conn, user, sid):
        if not (user.has_global_role("architect") or user.has_global_role("system_admin")):
            raise HTTPException(403, "Только для Марка Альбертовича")
        season = conn.execute("SELECT * FROM v4_seasons WHERE id=?", (sid,)).fetchone()
        if not season:
            raise HTTPException(404, "Сезон не найден")
        return season

    def preview(conn, season):
        day = shop.shop_day(season)
        groups, current = shop.rotation(conn, season, day)
        items = shop.offers(season)
        for row in conn.execute("SELECT * FROM v4_shop_stock WHERE season_id=? AND shop_day=?",
                                (season["id"], day)):
            if row["item_code"] in items:
                items[row["item_code"]].update(stock=row["stock"], sold=row["sold"])
        return dict(groups=groups, current=current["number"], items=items, timezone=season["timezone"],
                    revision=json.loads(season["metadata_json"] or "{}").get("store_revision", 0), editable=season["status"] in ("draft", "active"),
                    dated=bool(season["starts_on"]))

    @app.get("/api/v4/admin/shop/{sid}")
    def shop_settings(sid: int, user=Depends(current_principal)):
        with database() as conn:
            return preview(conn, admin_season(conn, user, sid))

    @app.put("/api/v4/admin/shop/{sid}")
    def edit_shop(sid: int, cmd: EditOffer, user=Depends(csrf_principal)):
        with database() as conn, immediate_transaction(conn):
            season = admin_season(conn, user, sid)
            meta = json.loads(season["metadata_json"] or "{}")
            if season["status"] not in ("draft", "active") or meta.get("store_revision", 0) != cmd.revision:
                raise HTTPException(409, "Сезон изменился. Обновите панель.")
            item = shop.offers(season).get(cmd.code)
            if not item or not (cmd.price == 120 if cmd.code == shop.WALK_CODE else 20 <= cmd.price <= 60):
                raise HTTPException(422, "Проверьте товар и цену")
            day = shop.shop_day(season)
            row = conn.execute("SELECT sold FROM v4_shop_stock WHERE season_id=? AND shop_day=? AND item_code=?",
                               (sid, day, cmd.code)).fetchone()
            if row and row["sold"] > cmd.stock:
                raise HTTPException(409, "Уже продано больше единиц. Увеличьте лимит.")
            conn.execute("UPDATE v4_shop_stock SET stock=? WHERE season_id=? AND shop_day=? AND item_code=?",
                         (cmd.stock, sid, day, cmd.code))
            meta["store_revision"] = cmd.revision + 1
            values = cmd.model_dump(exclude={"revision", "code"})
            meta.setdefault("store", {})[cmd.code] = values
            conn.execute("UPDATE v4_seasons SET metadata_json=?, updated_at=? WHERE id=?",
                         (json.dumps(meta, ensure_ascii=False), utc_text(), sid))
            conn.execute("""INSERT INTO v4_audit_log(actor_account_id,season_id,action,entity_type,entity_id,
                         before_json,after_json) VALUES (?,?,'shop.edit','shop',?,?,?)""",
                         (user.account_id, sid, cmd.code, json.dumps(item), json.dumps(values)))
            return preview(conn, admin_season(conn, user, sid))

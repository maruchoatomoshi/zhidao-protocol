"""Маршруты панели экономики и погашения купонов. Права — как у кейсов."""
from contextlib import contextmanager

from fastapi import Depends, HTTPException, Query, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel, ConfigDict, Field

from . import economy
from .cases import CaseError
from .db import connect_database, immediate_transaction
from .seasons import SeasonValidationError


class RedeemPayload(BaseModel):
    model_config = ConfigDict(extra="forbid")
    account_id: int = Field(gt=0, strict=True)


class GrantPayload(BaseModel):
    model_config = ConfigDict(extra="forbid")
    account_id: int = Field(gt=0, strict=True)
    stars_delta: int = Field(default=0, strict=True)
    rep_delta: int = Field(default=0, strict=True)
    reason: str = Field(min_length=1, max_length=300)


def register_economy(app, current_principal, csrf_principal):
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

    @app.get("/api/v4/seasons/{season_id}/economy/overview")
    def economy_overview(season_id: int, principal=Depends(current_principal)):
        with database() as conn:
            conn.execute("BEGIN")
            return economy.overview(conn, principal.account_id, season_id)

    @app.get("/api/v4/seasons/{season_id}/economy/journal")
    def journal(season_id: int, account_id: int | None = Query(None, gt=0, lt=2**63),
                before: int | None = Query(None, gt=0, lt=2**63), manual: bool = False,
                principal=Depends(current_principal)):
        with database() as conn:
            conn.execute("BEGIN")
            season = economy.authorize(conn, principal.account_id, season_id, manage=True)
            filters = ["o.season_id = ?", "(o.stars_delta <> 0 OR o.rep_delta <> 0 OR o.operation = 'staff.grant')"]
            args = [season_id]
            if account_id is not None:
                filters.append("o.account_id = ?")
                args.append(account_id)
            if before is not None:
                filters.append("o.id < ?")
                args.append(before)
            if manual:
                filters.append("o.operation = 'staff.grant'")
            rows = conn.execute(
                """SELECT o.id, o.account_id, a.display_name, o.operation, o.created_at,
                          o.stars_delta, o.rep_delta, o.stars_after, o.rep_after,
                          CASE WHEN o.operation='staff.grant' THEN b.display_name END AS staff,
                          CASE WHEN o.operation='staff.grant' THEN json_extract(o.details_json,'$.reason') END AS reason
                   FROM v4_economy_operations o JOIN v4_accounts a ON a.id=o.account_id
                   LEFT JOIN v4_accounts b ON b.id=o.actor_account_id WHERE """
                + " AND ".join(filters) + " ORDER BY o.id DESC LIMIT 26", args).fetchall()
            result = {"items": [dict(row) for row in rows[:25]],
                      "next": rows[24]["id"] if len(rows) > 25 else None}
            if before is None and account_id is None:
                members = conn.execute(
                    """SELECT a.id, a.display_name, COALESCE(w.stars,0) AS stars, COALESCE(w.rep,0) AS rep,
                              m.status='active' AND a.status='active' AS eligible
                       FROM v4_season_memberships m JOIN v4_accounts a ON a.id=m.account_id
                       LEFT JOIN v4_case_wallets w ON w.account_id=a.id AND w.season_id=m.season_id
                       WHERE m.season_id=? AND m.status IN ('active','completed')
                       ORDER BY a.display_name, a.id""", (season_id,))
                result["members"] = [dict(row) for row in members]
                result["timezone"] = season["timezone"]
                result["active"] = season["status"] == "active"
                result["caps"] = {"stars": economy.GRANT_STARS_CAP, "rep": economy.GRANT_REP_CAP}
            return result

    @app.post("/api/v4/seasons/{season_id}/economy/coupons/redeem")
    def economy_redeem(season_id: int, payload: RedeemPayload, request: Request,
                       principal=Depends(csrf_principal)):
        with database() as conn:
            with immediate_transaction(conn):
                result, replayed = economy.redeem_walk(
                    conn, principal.account_id, season_id,
                    request.headers.get("x-idempotency-key", ""), payload.account_id,
                    request.state.request_id,
                )
        return JSONResponse(result, headers={"X-Idempotent-Replayed": str(replayed).lower()})

    @app.post("/api/v4/seasons/{season_id}/economy/grant")
    def economy_grant(season_id: int, payload: GrantPayload, request: Request,
                      principal=Depends(csrf_principal)):
        with database() as conn:
            with immediate_transaction(conn):
                result, replayed = economy.grant(
                    conn, principal.account_id, season_id,
                    request.headers.get("x-idempotency-key", ""), payload.account_id,
                    payload.stars_delta, payload.rep_delta, payload.reason,
                    request.state.request_id,
                )
        return JSONResponse(result, headers={"X-Idempotent-Replayed": str(replayed).lower()})

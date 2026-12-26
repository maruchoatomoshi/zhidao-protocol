"""То, что приложение спрашивает раз в полминуты, и итоги поездки.

pulse — идёт ли подарочный код, пора ли спать и готовы ли итоги. dossier и recap —
личные цифры участника: в любой день и слайдами в конце поездки. Всё считается из
журналов и ничего отдельно не хранится.
"""
from __future__ import annotations

import json
from collections import Counter
from contextlib import closing
from datetime import date, datetime, timedelta
from zoneinfo import ZoneInfo

from fastapi import Depends, HTTPException

from . import availability, cases, gift, rep
from .db import connect_database
from .analytics import GAMES

CURFEW = availability.Period(start="23:00", end="07:00")  # если ночной режим не настроен
TIER_RANK = {"gold": 1, "purple": 2, "black": 3}


def now_in(season) -> datetime:
    return datetime.now(ZoneInfo(season["timezone"] or "Asia/Shanghai"))


def load(db, account_id: int, season_id: int):
    season = db.execute("SELECT * FROM v4_seasons WHERE id=?", (season_id,)).fetchone()
    manage = bool(season) and cases.can_manage(db, account_id, season_id)
    member = bool(season) and bool(db.execute("""SELECT 1 FROM v4_season_memberships
        WHERE season_id=? AND account_id=? AND status IN ('active','completed')""",
                                              (season_id, account_id)).fetchone())
    if not season or not (member or manage):
        raise cases.CaseError("Вы не участник этой поездки.", 403)
    return season, member, manage


def curfew(season, now: datetime) -> str | None:
    """Дата вечера, если сейчас отбой: по ней напоминание показывается раз за ночь."""
    rules = json.loads(season["metadata_json"] or "{}").get("availability")
    night = availability.Settings.model_validate(rules).night if rules else None
    night = night or CURFEW
    clock = now.strftime("%H:%M")
    if not night.includes(clock):
        return None
    evening = now.date() - timedelta(days=1) if night.start > night.end and clock < night.end else now.date()
    return evening.isoformat()


def recap_ready(season, now: datetime) -> bool:
    """С последнего вечера поездки и после её закрытия."""
    if season["status"] in ("closed", "archived"):
        return True
    ends = season["ends_on"]
    return season["status"] == "active" and bool(ends) and now.date() >= date.fromisoformat(ends) - timedelta(days=1)


def pulse(db, account_id: int, season_id: int) -> dict:
    season, member, manage = load(db, account_id, season_id)
    kid = member and not manage and season["status"] == "active"
    now = now_in(season)
    night = curfew(season, now) if kid else None
    # Запас капсул полон: следующая попытка сгорит. Ночью не тревожим — пора спать.
    wallet = db.execute("SELECT scans FROM v4_case_wallets WHERE season_id=? AND account_id=?",
                        (season_id, account_id)).fetchone()
    full = now.date().isoformat() if kid and not night and wallet and wallet["scans"] >= cases.rules()["scan_cap"] else None
    return dict(gift=gift.active(db, account_id, season_id) if kid else None,
                curfew=night, capsules_full=full,
                recap=member and not manage and recap_ready(season, now))


def numbers(db, account_id: int, season_id: int) -> dict:
    """Что участник успел за смену: общие цифры «Досье» и итогов поездки."""
    scope = (season_id, account_id)
    earned = spent = capsules = purchases = 0
    best = None
    for row in db.execute("""SELECT operation, stars_delta, json_extract(details_json,'$.tier') AS tier,
            json_extract(details_json,'$.prize.name_ru') AS prize,
            json_extract(details_json,'$.prize.code') AS code
            FROM v4_economy_operations WHERE season_id=? AND account_id=? ORDER BY id""", scope):
        operation, delta = row["operation"], row["stars_delta"]
        if not operation.startswith("penalty."):     # штраф и его отмена -- не трата и не заработок
            if operation.endswith(".refund"):        # вернули ставку: этого не потратили
                spent -= delta
            else:
                earned += max(delta, 0)
                spent -= min(delta, 0)
        purchases += operation == "shop.buy"
        if operation == "case.open":
            capsules += 1
            rank = TIER_RANK.get(row["tier"], 0)
            if row["code"] != "empty" and (not best or rank > best["rank"]):
                best = dict(name=row["prize"], rank=rank)
    # Одна запись участия — одна комната или один день захвата.
    played = Counter(r["game"] for r in db.execute(
        "SELECT game FROM v4_game_participation WHERE season_id=? AND account_id=?", scope))
    diary = db.execute("""SELECT COUNT(*) AS days, COALESCE(SUM(stars=3),0) AS top
        FROM v4_diary_ratings WHERE season_id=? AND account_id=?""", scope).fetchone()
    favorite = played.most_common(1)
    return dict(earned=earned, spent=max(spent, 0), capsules=capsules, best=best["name"] if best else None,
                purchases=purchases, games=sum(played.values()), kinds=len(played),
                favorite=GAMES.get(favorite[0][0], favorite[0][0]) if favorite else None,
                diary_days=diary["days"], diary_top=diary["top"])


def dossier(db, account_id: int, season_id: int) -> dict:
    """Те же цифры в любой день поездки, только о себе."""
    season, member, _ = load(db, account_id, season_id)
    if not member:
        raise cases.CaseError("Досье есть только у участников поездки.", 403)
    return dict(numbers(db, account_id, season_id), season=season["name"])


def recap(db, account_id: int, season_id: int) -> dict:
    season, member, manage = load(db, account_id, season_id)
    if not member:
        raise cases.CaseError("Итоги считаются участникам поездки.", 403)
    if not manage and not recap_ready(season, now_in(season)):
        raise cases.CaseError("Итоги появятся в последний вечер поездки.", 409)
    wallet = db.execute("SELECT rep FROM v4_case_wallets WHERE season_id=? AND account_id=?",
                        (season_id, account_id)).fetchone()
    place = next((r["rank"] for r in rep.standings(db, season_id) if r["account_id"] == account_id), None)
    name = db.execute("SELECT display_name FROM v4_accounts WHERE id=?", (account_id,)).fetchone()
    return dict(numbers(db, account_id, season_id),
                name=name["display_name"], season=season["name"], rep=wallet["rep"] if wallet else 0,
                # место показываем только в первой десятке: «27-й из 30» ребёнку ни к чему
                place=place if place and place <= 10 else None)


def register_pulse(app, current):
    def run(work):
        with closing(connect_database(app.state.db_path)) as db:
            try:
                db.execute("BEGIN")
                return work(db)
            except cases.CaseError as exc:
                raise HTTPException(exc.status, str(exc)) from exc

    @app.get("/api/v4/seasons/{season_id}/pulse")
    def beat(season_id: int, user=Depends(current)):
        return run(lambda db: pulse(db, user.account_id, season_id))

    @app.get("/api/v4/seasons/{season_id}/dossier")
    def card(season_id: int, user=Depends(current)):
        return run(lambda db: dossier(db, user.account_id, season_id))

    @app.get("/api/v4/seasons/{season_id}/recap")
    def summary(season_id: int, user=Depends(current)):
        return run(lambda db: recap(db, user.account_id, season_id))

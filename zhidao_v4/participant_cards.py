"""Private, read-only season cards for the Architect."""
import json
from collections import defaultdict
from contextlib import closing
from datetime import datetime
from zoneinfo import ZoneInfo

from fastapi import Depends, HTTPException

from .medals import collection, measure, personal, summarize
from .analytics import GAMES
from .db import connect_database
from .diary import full_wallet
from .economy import _local_day
from .rep import standings
from .shop import items_by_code
from .street import PRODUCTS


def directory(db, sid):
    season = db.execute("SELECT name,timezone FROM v4_seasons WHERE id=?", (sid,)).fetchone()
    if not season:
        raise HTTPException(404, "Сезон не найден")
    groups = {r[0]: (r[1], r[2]) for r in db.execute("""SELECT m.account_id,g.id,g.name
        FROM v4_season_memberships m JOIN v4_group_memberships gm ON gm.season_membership_id=m.id
        JOIN v4_groups g ON g.id=gm.group_id AND g.status='active'
        WHERE m.season_id=? AND gm.left_at IS NULL AND gm.membership_role IN ('member','leader')""", (sid,))}
    people = standings(db, sid)
    for person in people:
        person["group_id"], person["group"] = groups.get(person["account_id"], (None, "Без отряда"))
    return dict(name=season["name"], timezone=season["timezone"], people=people)


def local_stamp(value, zone):
    return datetime.fromisoformat(value.replace("Z", "+00:00")).astimezone(zone).strftime("%d.%m.%Y %H:%M")


def card(db, sid, aid):
    roster = directory(db, sid)
    person = next((p for p in roster["people"] if p["account_id"] == aid), None)
    if not person:
        raise HTTPException(404, "Участник не найден в рейтинге этой поездки")
    zone = ZoneInfo(roster["timezone"])
    scope = (sid, aid)
    ratings = [dict(r) for r in db.execute("""SELECT entry_date,stars,bonus,revision
        FROM v4_diary_ratings WHERE season_id=? AND account_id=? ORDER BY entry_date DESC""", scope)]
    games = defaultdict(set)
    for game, stamp in db.execute("""SELECT game,stamp FROM v4_game_participation
            WHERE season_id=? AND account_id=?""", scope):
        day = stamp if game == "capture" else _local_day(stamp, zone)
        games[day].add(GAMES.get(game, game))
    receipt = db.execute("""SELECT after_json FROM v4_audit_log WHERE season_id=? AND entity_id=?
        AND entity_type='season_awards' AND action='awards.publish'""", (sid, str(sid))).fetchone()
    titles = []
    if receipt:
        results = json.loads(receipt[0])
        titles = next((w["titles"] for w in results["winners"] if w["id"] == aid), [])
    purchases, rewards, revisions = [], [], []
    catalog = {**items_by_code(), **PRODUCTS}
    for r in db.execute("""SELECT operation,stars_delta,rep_delta,scans_delta,created_at,
            json_extract(details_json,'$.item_code') AS item,
            json_extract(details_json,'$.prize.name_ru') AS prize,
            json_extract(details_json,'$.reason') AS reason,
            json_extract(details_json,'$.entry_date') AS day,
            json_extract(details_json,'$.stars') AS grade,
            json_extract(details_json,'$.bonus') AS bonus
        FROM v4_economy_operations WHERE season_id=? AND account_id=? ORDER BY id DESC""", scope):
        op = r["operation"]
        entry = dict(time=local_stamp(r["created_at"], zone), stars=r["stars_delta"],
                     rep=r["rep_delta"], scans=r["scans_delta"])
        if op == "shop.buy":
            code = r["item"]
            purchases.append(dict(entry, name=catalog.get(code, {}).get("name_ru", code or "Товар")))
        elif op == "diary.rate":
            revisions.append(dict(entry, day=r["day"], grade=r["grade"], bonus=bool(r["bonus"])))
        else:
            title = {"staff.grant": "Решение организатора", "awards.grant": "Итоги поездки",
                     "case.open": "Капсула", "case.grant": "Попытки капсул", "capture.daily": "Захват кампуса",
                     "agent.mission": "Тайный агент", "capture.refund": "Возврат за способность",
                     "quiz.reward": "Квиз о Хайнане", "gift.code": "Подарочный код"}.get(op)
            if op.endswith(".prize"):
                title = GAMES.get(op.split(".")[0], "Игровой приз")
            if not title and not (entry["stars"] > 0 or entry["rep"] > 0 or entry["scans"] > 0):
                continue
            detail = r["prize"] if op == "case.open" else r["reason"] if op in (
                "case.grant", "awards.grant", "staff.grant") else None
            rewards.append(dict(entry, name=title or op, detail=detail))
    return dict(person=person, medals=collection(measure(db, sid, zone, aid)[aid], staff=True),
                wallet=full_wallet(db, aid, sid), ratings=ratings, revisions=revisions,
                purchases=purchases, rewards=rewards, titles=titles, timezone=roster["timezone"],
                games=[dict(day=d, names=sorted(games[d])) for d in sorted(games, reverse=True)])


def register_cards(app, reader, current):
    @app.get("/api/v4/seasons/{sid}/medals")
    def mine(sid: int, user=Depends(current)):
        with closing(connect_database(app.state.db_path)) as db:
            db.execute("BEGIN")
            return personal(db, sid, user.account_id)

    @app.get("/api/v4/admin/cards/{sid}")
    def people(sid: int, user=Depends(reader)):
        with closing(connect_database(app.state.db_path)) as db:
            db.execute("BEGIN")
            roster = directory(db, sid)
            roster["medals"] = summarize(db, sid, roster)
            return roster

    @app.get("/api/v4/admin/cards/{sid}/{aid}")
    def detail(sid: int, aid: int, user=Depends(reader)):
        with closing(connect_database(app.state.db_path)) as db:
            db.execute("BEGIN")
            return card(db, sid, aid)

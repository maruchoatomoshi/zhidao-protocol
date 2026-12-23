"""Architect-only, season-scoped activity totals. No account identifiers leave this module."""
from collections import Counter, defaultdict
from contextlib import closing
from datetime import date, timedelta
from zoneinfo import ZoneInfo

from fastapi import Depends, HTTPException

from .db import connect_database
from .economy import _local_day
from .shop import items_by_code
from .street import PRODUCTS

GAMES = dict(spy="Шпион Протокола", cipher="Шифровальщики", outage="Сбой системы",
             smuggle="Контрабанда", royale="Протокол 60", zombie="Зомби-протокол",
             sabotage="Саботаж", agent="Тайный агент", market="Рынок Контрабанды",
             capture="Захват кампуса", duel="Дуэли")


def report(db, sid, start, end):
    season = db.execute("SELECT name,timezone,starts_on,ends_on FROM v4_seasons WHERE id=?", (sid,)).fetchone()
    if not season:
        raise HTTPException(404, "Сезон не найден")
    if start and end and start > end:
        raise HTTPException(400, "Проверьте порядок дат.")
    zone = ZoneInfo(season["timezone"])
    members = {}
    groups = {}
    for aid, gid, name in db.execute("""SELECT a.id,g.id,g.name FROM v4_season_memberships m
        JOIN v4_accounts a ON a.id=m.account_id AND a.status='active'
        LEFT JOIN v4_group_memberships gm ON gm.season_membership_id=m.id AND gm.left_at IS NULL
          AND gm.membership_role IN ('member','leader')
        LEFT JOIN v4_groups g ON g.id=gm.group_id AND g.status='active'
        WHERE m.season_id=? AND m.status IN ('active','completed')
          AND NOT EXISTS (SELECT 1 FROM v4_role_assignments r WHERE r.account_id=a.id
            AND r.revoked_at IS NULL AND (r.season_id IS NULL OR r.season_id=m.season_id)
            AND r.role_code IN ('operator','architect','system_admin')) ORDER BY g.name,g.id""", (sid,)):
        members[aid] = gid
        group = groups.setdefault(gid, dict(name=name or "Без отряда", size=0, active=0, rep=0, spent=0))
        group["size"] += 1

    def included(day):
        return (not start or day >= start.isoformat()) and (not end or day <= end.isoformat())

    active = defaultdict(set)
    games = defaultdict(set)
    game_days = defaultdict(set)
    rep, sales, spent, cases = Counter(), Counter(), Counter(), Counter()
    buyers = set()
    for aid, game, stamp in db.execute("SELECT account_id,game,stamp FROM v4_game_participation WHERE season_id=?", (sid,)):
        if aid not in members:
            continue
        day = stamp if game == "capture" else _local_day(stamp, zone)
        if included(day):
            games[game].add(aid)
            game_days[game].add((aid, day))
            active[day].add(aid)
    for aid, actor, stamp, op, delta, stars, code in db.execute("""SELECT account_id, actor_account_id,
            created_at,operation,rep_delta,stars_delta,json_extract(details_json,'$.item_code')
            FROM v4_economy_operations WHERE season_id=? AND
            (rep_delta<>0 OR operation IN ('shop.buy','case.open'))""", (sid,)):
        if aid not in members:
            continue
        day = _local_day(stamp, zone)
        if not included(day):
            continue
        group = groups[members[aid]]
        rep[day] += delta
        group["rep"] += delta
        if op == "shop.buy":
            code = code or "Без кода"
            sales[code] += 1
            spent[code] -= stars
            group["spent"] -= stars
            buyers.add(aid)
        elif op == "case.open":
            cases[day] += 1
        if actor == aid and op in ("case.open","shop.buy"):
            active[day].add(aid)
    engaged = set().union(*active.values())
    for aid in engaged:
        groups[members[aid]]["active"] += 1
    dates = set(active) | set(rep)
    # Include quiet days for normal trips, without expanding an arbitrary multi-year interval.
    first = start or (date.fromisoformat(season["starts_on"]) if season["starts_on"] else None)
    last = end or (date.fromisoformat(season["ends_on"]) if season["ends_on"] else None)
    if first and last and 0 <= (last-first).days < 366:
        dates.update((first+timedelta(days=i)).isoformat() for i in range((last-first).days+1))
    catalog = {**items_by_code(), **PRODUCTS}
    return dict(name=season["name"], timezone=season["timezone"], size=len(members), active=len(engaged),
                rep=sum(rep.values()), purchases=sum(sales.values()), spent=sum(spent.values()),
                buyers=len(buyers), cases=sum(cases.values()), groups=list(groups.values()),
                days=[dict(day=d, active=len(active[d]), rep=rep[d], cases=cases[d]) for d in sorted(dates)],
                games=[dict(name=GAMES.get(k,k), players=len(games[k]), days=len(game_days[k]))
                       for k in sorted(games,key=lambda k: (-len(games[k]), -len(game_days[k]), k))],
                products=[dict(name=catalog.get(k,{}).get("name_ru",k), count=sales[k], spent=spent[k])
                          for k in sorted(sales,key=lambda k: (-sales[k], k))])


def register_analytics(app, reader):
    @app.get("/api/v4/admin/analytics/{sid}")
    def overview(sid: int, start: date | None = None, end: date | None = None, user=Depends(reader)):
        with closing(connect_database(app.state.db_path)) as db:
            db.execute("BEGIN")
            return report(db, sid, start, end)

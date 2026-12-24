"""One medal per milestone, derived from season records. No extra ledger writes."""
from collections import defaultdict
from datetime import date
from zoneinfo import ZoneInfo

from fastapi import HTTPException

from .economy import _local_day

# Emblem, title, requirement, counter, target. Last three stay private until earned.
CATALOG = (
    ("记", "Первая запись", "Получи оценку за первый день дневника", "diary", 1),
    ("笔", "Летописец", "Собери оценки за 7 дней дневника", "diary", 7),
    ("连", "В ритме острова", "Веди оценённый дневник 3 дня подряд", "streak", 3),
    ("游", "Первый раунд", "Присоединись к игре", "modes", 1),
    ("探", "Разведчик", "Попробуй 3 разных игры", "modes", 3),
    ("潮", "На волне", "Участвуй в играх в 5 разных дней", "days", 5),
    ("宝", "Первая находка", "Открой капсулу", "cases", 1),
    ("箱", "Искатель сокровищ", "Открой 5 капсул", "cases", 5),
    ("市", "На рынке", "Сделай первую покупку в магазине", "buys", 1),
    ("岛", "Остров за день", "Попробуй 3 разные игры за один день", "marathon", 3),
    ("恒", "Семь рассветов", "Веди оценённый дневник 7 дней подряд", "streak", 7),
    ("海", "Хозяин острова", "Заполни дневник, сыграй, открой капсулу и сделай покупку", "mix", 4),
)
PUBLIC = 9


def measure(db, sid, zone, aid=None):
    """Scan once per source for the staff view. Scope personal reads in SQL."""
    days, games = defaultdict(set), defaultdict(lambda: defaultdict(set))
    counts = defaultdict(lambda: defaultdict(int))
    where = " WHERE season_id=?"
    params = (sid,)
    if aid is not None:
        where += " AND account_id=?"
        params += (aid,)
    for who, day in db.execute("SELECT account_id,entry_date FROM v4_diary_ratings"+where, params):
        days[who].add(date.fromisoformat(day).toordinal())
    for who, game, stamp in db.execute("SELECT account_id,game,stamp FROM v4_game_participation"+where, params):
        day = stamp if game == "capture" else _local_day(stamp, zone)
        games[who][day].add(game)
    for who, op, n in db.execute("SELECT account_id,operation,count(*) FROM v4_economy_operations"+where+
            " AND operation IN ('case.open','shop.buy') GROUP BY account_id,operation", params):
        counts[who]["cases" if op == "case.open" else "buys"] = n
    for who in set(days) | set(games) | set(counts):
        c = counts[who]
        c["diary"] = len(days[who])
        last, run = -2, 0
        for day in sorted(days[who]):
            run = run+1 if day == last+1 else 1
            last = day
            c["streak"] = max(c["streak"], run)
        daily = games[who]
        c["days"] = len(daily)
        c["modes"] = len(set().union(*daily.values()))
        c["marathon"] = max(map(len, daily.values()), default=0)
        c["mix"] = sum(bool(c[k]) for k in ("diary","modes","cases","buys"))
    return counts


def collection(counts, staff=False):
    items = []
    for i, (symbol, title, hint, key, goal) in enumerate(CATALOG):
        progress = min(counts.get(key, 0), goal)
        earned = progress == goal
        if not staff and not earned and i >= PUBLIC:
            items.append(dict(secret=True, earned=False))
        else:
            items.append(dict(symbol=symbol, title=title, hint=hint, secret=i>=PUBLIC,
                              earned=earned, progress=progress, goal=goal))
    return dict(items=items, earned=sum(m["earned"] for m in items), total=len(items))


def personal(db, sid, aid):
    row = db.execute("""SELECT s.name,s.timezone FROM v4_seasons s
        JOIN v4_season_memberships m ON m.season_id=s.id
        WHERE s.id=? AND m.account_id=? AND m.status IN ('active','completed')
        AND s.status IN ('active','closed','archived')""", (sid, aid)).fetchone()
    if not row:
        raise HTTPException(403, "Коллекция недоступна")
    counts = measure(db, sid, ZoneInfo(row["timezone"]), aid)
    return dict(collection(counts[aid]), account_id=aid, season_id=sid, name=row["name"])


def summarize(db, sid, roster):
    counts = measure(db, sid, ZoneInfo(roster["timezone"]))
    stats = [dict(title=title, symbol=symbol, total=0) for symbol,title,*_ in CATALOG]
    for person in roster["people"]:
        result = collection(counts[person["account_id"]], staff=True)
        person["medals"] = result["earned"]
        for item, stat in zip(result["items"], stats):
            stat["total"] += int(item["earned"])
    return stats

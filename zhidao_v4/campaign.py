"""Кампания поездки: Дома, Приказы штаба, серия дней (V4_CAMPAIGN.md).

Дом — это фракция Захвата (v4_capture_factions), выданная при первом входе в
сезон. Очки Дома — не валюта: их нельзя потратить, они считаются при чтении из
того, что игры и так пишут в базу (пазл, обмен, ходы, дуэли, партии, дневник).

Приказы выдаются лениво при первом запросе за сезон-день (07:00 по поясу
сезона, как витрина магазина) — без фоновых циклов. Выполнение проверяется по
тем же таблицам-свидетелям; ребёнок ничего не отмечает сам. Награда за три
приказа (+★), попытка кейса и рамка за серию — через журнал операций, один
раз за день или за отметку (первичные ключи v4_campaign_days/_milestones).

Нагрузка: главная раз в минуту у 60 детей. Чтение — в обычной транзакции;
запись (выдать приказы, засчитать выполненное) — только когда она нужна.
"""
from __future__ import annotations

import json
import math
import random
from datetime import date, datetime, timedelta, timezone
from functools import lru_cache
from pathlib import Path

from . import capture, cases, rooms, shop
from .diary import full_wallet
from .cases import CaseError, encoded, ensure_wallet

CONFIG_PATH = Path(__file__).resolve().parent / "static" / "app" / "assets" / "campaign" / "campaign.json"
OPERATION = "campaign.orders"
MILESTONE_OPERATION = "campaign.streak"
TABLE_GAMES = ("spy", "cipher", "outage", "smuggle")


@lru_cache(maxsize=1)
def config() -> dict:
    data = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
    kinds = set(data["orders"])
    for bucket in data["buckets"].values():
        unknown = set(bucket["kinds"]) - kinds
        if unknown:
            raise ValueError(f"campaign.json: неизвестные приказы {sorted(unknown)}")
    days = [d for act in data["acts"] for d in range(act["first_day"], act["last_day"] + 1)]
    if days != list(range(1, data["days_total"] + 1)):
        raise ValueError("campaign.json: акты должны покрыть дни 1..days_total подряд")
    for milestone in data["streak"]["milestones"]:
        if milestone["kind"] == "frame":
            item = shop.items_by_code().get(milestone["code"])
            if not item or item["kind"] != "award" or item["slot"] != "frame":
                raise ValueError("campaign.json: рамка серии должна быть наградной рамкой из shop.json")
    return data


# --- день сезона --------------------------------------------------------------------------

def today(season, now: datetime) -> str:
    return shop.shop_day(season, now)


def day_bounds(season, day: str) -> tuple[str, str]:
    """Сезон-день в UTC-строках журнала: [07:00 местного; +24 ч)."""
    start = datetime.fromisoformat(day).replace(tzinfo=shop._zone(season)) + timedelta(hours=shop.catalogue()["refresh_hour"])
    end = start + timedelta(days=1)
    return rooms.iso(start), rooms.iso(end)


def day_number(season, day: str) -> int | None:
    if not season["starts_on"]:
        return None
    return (date.fromisoformat(day) - date.fromisoformat(season["starts_on"])).days + 1


def act_of(number: int | None) -> dict | None:
    if number is None:
        return None
    for act in config()["acts"]:
        if act["first_day"] <= number <= act["last_day"]:
            return act
    return None


def act_days(season, act: dict) -> list[str]:
    start = date.fromisoformat(season["starts_on"])
    return [(start + timedelta(days=n - 1)).isoformat() for n in range(act["first_day"], act["last_day"] + 1)]


# --- кто играет ---------------------------------------------------------------------------

def players(conn, season_id: int) -> dict[int, str]:
    """Участники сезона с Домом, без вожатых (рейтинги их тоже прячут)."""
    staff = {int(r["account_id"]) for r in conn.execute(
        """SELECT account_id FROM v4_role_assignments WHERE role_code IN ('operator','architect','system_admin')
           AND revoked_at IS NULL AND (season_id IS NULL OR season_id=?)""", (season_id,))}
    return {int(r["account_id"]): r["faction"] for r in conn.execute(
        """SELECT f.account_id, f.faction FROM v4_capture_factions f
           JOIN v4_season_memberships m ON m.season_id=f.season_id AND m.account_id=f.account_id AND m.status='active'
           WHERE f.season_id=?""", (season_id,)) if int(r["account_id"]) not in staff}


def member_names(conn, season_id: int) -> dict[int, str]:
    return {int(r["account_id"]): r["profile_name"] or r["display_name"] for r in conn.execute(
        """SELECT m.account_id, m.profile_name, a.display_name FROM v4_season_memberships m
           JOIN v4_accounts a ON a.id=m.account_id WHERE m.season_id=?""", (season_id,))}


def is_player(conn, season_id: int, account_id: int) -> bool:
    member = conn.execute("SELECT 1 FROM v4_season_memberships WHERE season_id=? AND account_id=? AND status='active'",
                          (season_id, account_id)).fetchone()
    return bool(member) and not cases.can_manage(conn, account_id, season_id)


# --- свидетельства ------------------------------------------------------------------------

def note_table_game(conn, room_id: int, state: dict, now: datetime) -> None:
    """Партия за столом доиграна (зовёт rooms.save): след для приказа и очков Дома."""
    result = state.get("result")
    # Партия, которая оборвалась («не хватает игроков»), сыгранной не считается.
    # Партия с ботами тренировочная (result.training) — тоже не в счёт.
    if not result or (isinstance(result, dict) and (result.get("reason") == "too_few" or result.get("training"))):
        return
    room = conn.execute("SELECT season_id, game FROM v4_game_rooms WHERE id=?", (room_id,)).fetchone()
    if not room or room["game"] not in TABLE_GAMES:
        return
    season = conn.execute("SELECT * FROM v4_seasons WHERE id=?", (room["season_id"],)).fetchone()
    if not season:
        return
    day = today(season, now)
    for row in conn.execute("SELECT account_id FROM v4_game_room_players WHERE room_id=?", (room_id,)).fetchall():
        conn.execute("""INSERT OR IGNORE INTO v4_campaign_events(season_id, account_id, day, kind, ref, created_at)
                        VALUES (?,?,?,?,?,?)""",
                     (season["id"], int(row["account_id"]), day, "table", str(room_id), rooms.iso(now)))


def note_deed(conn, season, account_ids, kind: str, now: datetime) -> None:
    """След сделанного для приказа. Строки встреч, дуэлей и дня Захвата игры стирают сами,
    иногда раньше, чем приказ засчитан. Пишем только «сделано, по счёту N» — без напарника."""
    day = today(season, now)
    for account_id in account_ids:
        done = conn.execute("SELECT COUNT(*) FROM v4_campaign_events WHERE season_id=? AND account_id=? AND day=? AND kind=?",
                            (season["id"], int(account_id), day, kind)).fetchone()[0]
        conn.execute("""INSERT INTO v4_campaign_events(season_id, account_id, day, kind, ref, created_at)
                        VALUES (?,?,?,?,?,?)""", (season["id"], int(account_id), day, kind, str(done + 1), rooms.iso(now)))


def _ops(conn, season, account_id: int, day: str, operation: str) -> int:
    start, end = day_bounds(season, day)
    return int(conn.execute(
        """SELECT COUNT(*) FROM v4_economy_operations WHERE season_id=? AND account_id=? AND operation=?
           AND created_at >= ? AND created_at < ?""", (season["id"], account_id, operation, start, end)).fetchone()[0])


def evidence(conn, season, account_id: int, day: str) -> dict[str, int]:
    """Сколько раз за сезон-день человек сделал каждое действие из приказов."""
    sid = season["id"]
    start, end = day_bounds(season, day)
    counts = {
        "meet": conn.execute("SELECT COUNT(*) FROM v4_meet_pairs WHERE season_id=? AND meet_day=? AND (account_low=? OR account_high=?)",
                             (sid, day, account_id, account_id)).fetchone()[0],
        "trade": _ops(conn, season, account_id, day, "trade.swap"),
        "case": _ops(conn, season, account_id, day, "case.open"),
        "duel": conn.execute("""SELECT COUNT(*) FROM v4_capture_duels WHERE season_id=? AND status='done'
                                AND (a_account_id=? OR b_account_id=?) AND finished_at >= ? AND finished_at < ?""",
                             (sid, account_id, account_id, start, end)).fetchone()[0],
        # День Захвата — календарный, а окна Захвата 10–18: сезон-день совпадает.
        "capture": conn.execute("SELECT COUNT(*) FROM v4_capture_activity WHERE season_id=? AND account_id=? AND activity_day=?",
                                (sid, account_id, day)).fetchone()[0],
        "table": conn.execute("SELECT COUNT(*) FROM v4_campaign_events WHERE season_id=? AND account_id=? AND day=? AND kind='table'",
                              (sid, account_id, day)).fetchone()[0],
        "market": conn.execute("SELECT COUNT(*) FROM v4_campaign_events WHERE season_id=? AND account_id=? AND day=? AND kind='market'",
                               (sid, account_id, day)).fetchone()[0],
        "mark": conn.execute("SELECT COALESCE(SUM(used),0) FROM v4_map_mark_quota WHERE season_id=? AND account_id=? AND mark_day=?",
                             (sid, account_id, day)).fetchone()[0],
    }
    noted = {r["kind"]: int(r["n"]) for r in conn.execute(
        """SELECT kind, COUNT(*) AS n FROM v4_campaign_events WHERE season_id=? AND account_id=? AND day=?
           AND kind IN ('meet','duel','capture') GROUP BY kind""", (sid, account_id, day))}
    noted["capture"] = min(1, noted.get("capture", 0))      # для приказа Дома Захват — один раз в день
    return {k: max(int(v), noted.get(k, 0)) for k, v in counts.items()}


# --- выдача приказов ----------------------------------------------------------------------

def in_trip(season, day: str) -> bool:
    """Приказы — только в дни кампании; у сезона без дат ограничивать нечем."""
    number = day_number(season, day)
    return number is None or 1 <= number <= config()["days_total"]


def _available(conn, season, account_id: int, kind: str, now: datetime | None = None) -> bool:
    if kind in ("duel", "capture"):
        if now and now >= max(end for _, end in capture.windows_on(conn, season, date.fromisoformat(today(season, now)))):
            return False
        return capture.enabled(conn, season["id"]) and not capture.war_finished(conn, season["id"])
    if kind == "market":
        from . import market                 # здесь: market сам импортирует campaign
        return not market.hidden() and (not now or market.phase(season, now) != "closed")
    if kind == "trade":
        # Меняют только дубликаты и за сбор: без них приказ невыполним.
        from . import trade
        return (bool(trade.tradeable(conn, account_id, season["id"]))
                and int(full_wallet(conn, account_id, season["id"])["stars"]) >= trade.FEE)
    if kind == "case":
        row = conn.execute("SELECT scans FROM v4_case_wallets WHERE season_id=? AND account_id=?",
                           (season["id"], account_id)).fetchone()
        return bool(row and row["scans"] > 0)
    return True


def orders_of(conn, season_id: int, account_id: int, day: str) -> list[dict]:
    return [dict(r) for r in conn.execute(
        "SELECT slot, kind, done_at FROM v4_campaign_orders WHERE season_id=? AND account_id=? AND day=? ORDER BY slot",
        (season_id, account_id, day))]


def issue(conn, season, account_id: int, day: str, now: datetime | None = None) -> bool:
    """Три приказа на день — по одному из корзин. True, если выдали сейчас."""
    if not in_trip(season, day) or orders_of(conn, season["id"], account_id, day):
        return False
    yesterday = (date.fromisoformat(day) - timedelta(days=1)).isoformat()
    before = {o["kind"] for o in orders_of(conn, season["id"], account_id, yesterday)}
    rng = random.Random(f"{season['id']}:{account_id}:{day}")
    for slot, bucket in enumerate(("social", "game", "self")):
        kinds = [k for k in config()["buckets"][bucket]["kinds"] if _available(conn, season, account_id, k, now)]
        if not kinds:
            kinds = ["meet"] if bucket == "self" else ["table"]
        fresh = [k for k in kinds if k not in before] or kinds
        conn.execute("INSERT INTO v4_campaign_orders(season_id, account_id, day, slot, kind) VALUES (?,?,?,?,?)",
                     (season["id"], account_id, day, slot, rng.choice(fresh)))
    return True


# --- засчитать и наградить ----------------------------------------------------------------

def _skip_days(conn, season_id: int) -> set[str]:
    return {r["day"] for r in conn.execute("SELECT day FROM v4_campaign_skip_days WHERE season_id=?", (season_id,))}


def pending_work(conn, season, account_id: int, now: datetime) -> bool:
    """Есть ли что записать: приказы не выданы, или выполнено то, что ещё не отмечено."""
    day = today(season, now)
    if in_trip(season, day) and not orders_of(conn, season["id"], account_id, day):
        return True
    for row in conn.execute(
            """SELECT DISTINCT day FROM v4_campaign_orders WHERE season_id=? AND account_id=?
               AND day NOT IN (SELECT day FROM v4_campaign_days WHERE season_id=? AND account_id=?)""",
            (season["id"], account_id, season["id"], account_id)).fetchall():
        if row["day"] < day:
            return True
        orders = orders_of(conn, season["id"], account_id, row["day"])
        if all(o["done_at"] for o in orders):
            return True
        proof = evidence(conn, season, account_id, row["day"])
        if any(o["done_at"] is None and proof.get(o["kind"], 0) > 0 for o in orders):
            return True
    return False


def settle(conn, season, account_id: int, now: datetime) -> list[dict]:
    """Отмечает выполненные приказы, подводит прошедшие дни, выдаёт награды. Возвращает новости."""
    sid = season["id"]
    current = today(season, now)
    news = []
    days = [r["day"] for r in conn.execute(
        """SELECT DISTINCT day FROM v4_campaign_orders WHERE season_id=? AND account_id=?
           AND day NOT IN (SELECT day FROM v4_campaign_days WHERE season_id=? AND account_id=?) ORDER BY day""",
        (sid, account_id, sid, account_id))]
    for day in days:
        proof = evidence(conn, season, account_id, day)
        orders = orders_of(conn, sid, account_id, day)
        for order in orders:
            if order["done_at"] is None and proof.get(order["kind"], 0) > 0:
                conn.execute("UPDATE v4_campaign_orders SET done_at=? WHERE season_id=? AND account_id=? AND day=? AND slot=?",
                             (rooms.iso(now), sid, account_id, day, order["slot"]))
                order["done_at"] = rooms.iso(now)
        complete = all(o["done_at"] for o in orders)
        if complete or day < current:
            conn.execute("INSERT OR IGNORE INTO v4_campaign_days(season_id, account_id, day, complete, settled_at) VALUES (?,?,?,?,?)",
                         (sid, account_id, day, int(complete), rooms.iso(now)))
            if complete:
                stars = config()["reward"]["all_orders_stars"]
                _credit(conn, sid, account_id, stars=stars, scans=0, operation=OPERATION, details={"day": day})
                from . import chips
                stars += chips.on_orders(conn, sid, account_id, day, stars)
                news.append({"kind": "orders", "day": day, "stars": stars})
    news += _milestones(conn, season, account_id, now)
    return news


def _credit(conn, season_id: int, account_id: int, *, stars: int, scans: int, operation: str, details: dict) -> None:
    ensure_wallet(conn, account_id, season_id)
    before = full_wallet(conn, account_id, season_id)
    cap = cases.rules()["scan_cap"]
    conn.execute("UPDATE v4_case_wallets SET stars = stars + ?, scans = MIN(?, scans + ?) WHERE season_id=? AND account_id=?",
                 (stars, cap, scans, season_id, account_id))
    after = full_wallet(conn, account_id, season_id)
    conn.execute(
        """INSERT INTO v4_economy_operations(season_id, account_id, actor_account_id, operation,
               stars_delta, scans_delta, rep_delta, stars_after, scans_after, rep_after, details_json)
           VALUES (?,?,?,?,?,?,0,?,?,?,?)""",
        (season_id, account_id, account_id, operation, after["stars"] - before["stars"], after["scans"] - before["scans"],
         after["stars"], after["scans"], after["rep"], encoded({**details, "scan_capped": scans > 0 and after["scans"] == before["scans"]})))


def streak(conn, season, account_id: int, now: datetime) -> dict:
    """Серия: дни со всеми тремя приказами. Один пропуск из каждых grace_every дней
    («увольнительная») серию не рвёт; «день без приказов» вожатого не считается.
    Сегодняшний незаконченный день ещё не пропуск."""
    sid = season["id"]
    current = today(season, now)
    skips = _skip_days(conn, sid)
    every = config()["streak"]["grace_every"]
    settled = {r["day"]: bool(r["complete"]) for r in conn.execute(
        "SELECT day, complete FROM v4_campaign_days WHERE season_id=? AND account_id=? ORDER BY day", (sid, account_id))}
    issued = sorted({r["day"] for r in conn.execute(
        "SELECT DISTINCT day FROM v4_campaign_orders WHERE season_id=? AND account_id=?", (sid, account_id))})
    run, best, grace, since_grace = 0, 0, 1, 0
    if issued:
        day = date.fromisoformat(issued[0])
        end = date.fromisoformat(current)
        while day <= end:
            text = day.isoformat()
            day += timedelta(days=1)
            if text in skips:
                continue
            if settled.get(text):
                run += 1
                since_grace += 1
                if since_grace >= every:
                    grace, since_grace = 1, 0
            elif text == current:
                continue
            elif grace:
                grace, since_grace = 0, 0
            else:
                run, grace, since_grace = 0, 1, 0
            best = max(best, run)
    return {"days": run, "best": best, "grace": grace}


def _milestones(conn, season, account_id: int, now: datetime) -> list[dict]:
    sid = season["id"]
    best = streak(conn, season, account_id, now)["best"]
    news = []
    for milestone in config()["streak"]["milestones"]:
        if best < milestone["days"]:
            continue
        added = conn.execute("INSERT OR IGNORE INTO v4_campaign_milestones(season_id, account_id, days, granted_at) VALUES (?,?,?,?)",
                             (sid, account_id, milestone["days"], rooms.iso(now))).rowcount
        if not added:
            continue
        if milestone["kind"] == "scan":
            _credit(conn, sid, account_id, stars=0, scans=milestone["amount"], operation=MILESTONE_OPERATION,
                    details={"days": milestone["days"]})
        elif milestone["kind"] == "frame":
            conn.execute("""INSERT OR IGNORE INTO v4_case_inventory(season_id, account_id, item_code, quantity, effect_state)
                            VALUES (?,?,?,1,'active')""", (sid, account_id, milestone["code"]))
        news.append({"kind": "milestone", "days": milestone["days"], "name_ru": milestone["name_ru"]})
    return news


# --- Дома ---------------------------------------------------------------------------------

def note_market_trade(conn, season_id: int, account_ids, day: str, now: datetime, ref: str) -> None:
    """Сделка на Рынке Контрабанды (зовёт market.accept): строки рынка к вечеру удаляются,
    поэтому след для приказа и очков Дома пишем отдельно."""
    for account_id in account_ids:
        conn.execute("""INSERT OR IGNORE INTO v4_campaign_events(season_id, account_id, day, kind, ref, created_at)
                        VALUES (?,?,?,?,?,?)""", (season_id, int(account_id), day, "market", ref, rooms.iso(now)))


def _points_by_person_day(conn, season, members: dict[int, str]) -> dict[tuple[int, str], int]:
    """Очки Дому от каждого человека за каждый сезон-день (без Захвата), до потолка."""
    sid = season["id"]
    pts = config()["points"]
    raw: dict[tuple[int, str], int] = {}

    def add(account_id, day, amount):
        if account_id in members:
            raw[(account_id, day)] = raw.get((account_id, day), 0) + amount

    for r in conn.execute("SELECT account_id, day FROM v4_campaign_orders WHERE season_id=? AND done_at IS NOT NULL", (sid,)):
        add(int(r["account_id"]), r["day"], pts["order"])
    for r in conn.execute("SELECT account_id, day, kind FROM v4_campaign_events WHERE season_id=? AND kind IN ('table','market')", (sid,)):
        add(int(r["account_id"]), r["day"], pts[r["kind"]])
    zone = shop._zone(season)
    hour = shop.catalogue()["refresh_hour"]

    def season_day(stamp: str) -> str:
        return (rooms.parse(stamp).astimezone(zone) - timedelta(hours=hour)).date().isoformat()

    for table, games, key in (("v4_royale_players", "v4_royale_games", "royale"), ("v4_sabotage_players", "v4_sabotage_games", "sabotage")):
        for r in conn.execute(f"""SELECT p.account_id, p.joined_at FROM {table} p JOIN {games} g ON g.id=p.game_id
                                  WHERE g.season_id=? AND g.status='over'""", (sid,)):
            add(int(r["account_id"]), season_day(r["joined_at"]), pts[key])
    for r in conn.execute("SELECT account_id, entry_date FROM v4_diary_ratings WHERE season_id=? AND stars=3", (sid,)):
        add(int(r["account_id"]), r["entry_date"], pts["diary3"])
    cap = config()["house_daily_cap"]
    return {key: min(cap, value) for key, value in raw.items()}


def _war_points(conn, season, now: datetime) -> dict[str, int]:
    """Очки Захвата за все войны: законченные из архива, текущая — живьём."""
    total = {code: 0 for code in capture.factions()}
    for r in conn.execute("SELECT scores_json FROM v4_capture_wars WHERE season_id=?", (season["id"],)):
        for code, value in json.loads(r["scores_json"]).items():
            if code in total:
                total[code] += int(value)
    if not capture.war_finished(conn, season["id"]):
        for code, value in capture.scores(conn, season, now).items():
            total[code] += int(value)
    return total


def _house_order(conn, season, faction: str, day: str, members: dict[int, str]) -> dict:
    from . import market                     # здесь: market сам импортирует campaign
    kinds = [k for k in config()["house_orders"] if k != "capture" or capture.enabled(conn, season["id"])]
    kinds = [k for k in kinds if k != "market" or not market.hidden()]
    kind = random.Random(f"house:{season['id']}:{faction}:{day}").choice(kinds)
    team = [a for a, f in members.items() if f == faction]
    target = max(5, math.ceil(len(team) * 0.75))
    progress = sum(evidence(conn, season, account_id, day)[kind] for account_id in team)
    return {"kind": kind, "text_ru": f"{target} {config()['house_orders'][kind]}", "target": target,
            "progress": min(progress, target)}


def houses(conn, season, now: datetime) -> dict:
    members = players(conn, season["id"])
    day = today(season, now)
    by_day = _points_by_person_day(conn, season, members)
    war = _war_points(conn, season, now)
    result = []
    for code, faction in capture.factions().items():
        team = [a for a, f in members.items() if f == code]
        points = sum(v for (a, _), v in by_day.items() if members.get(a) == code) + war.get(code, 0)
        today_in = len({a for (a, d), v in by_day.items() if d == day and v > 0 and members.get(a) == code})
        result.append({"code": code, "ru": faction["ru"], "zh": faction.get("zh"), "color": faction["color"],
                       "raw_points": points, "points": points, "members": len(team), "today_in": today_in})
    # Дома разного размера сравниваем честно: очки приводятся к самому большому составу
    # (команда из 15 при 20 в соседнем Доме получает ×20/15), иначе выигрывает тот, кого больше.
    biggest = max((h["members"] for h in result), default=0)
    if config().get("normalize_houses", True) and biggest:
        for h in result:
            if h["members"]:
                h["points"] = round(h["raw_points"] * biggest / h["members"])
    result.sort(key=lambda h: -h["points"])
    return {"houses": result, "personal": {a: sum(v for (b, _), v in by_day.items() if b == a) for a in members}}


# --- снимок для «Сегодня» ----------------------------------------------------------------

def ensure(conn, season, account_id: int, now: datetime) -> list[dict]:
    """Записи, которые нужны перед показом: Дом, приказы на сегодня, засчитать сделанное."""
    capture.assign_faction(conn, season["id"], account_id)
    issue(conn, season, account_id, today(season, now), now)
    return settle(conn, season, account_id, now)


def needs_write(conn, season, account_id: int, now: datetime) -> bool:
    if not is_player(conn, season["id"], account_id):
        return False
    if not capture.faction_of(conn, season["id"], account_id):
        return True
    return pending_work(conn, season, account_id, now)


def view(conn, season, account_id: int, now: datetime, news: list[dict] | None = None) -> dict:
    sid = season["id"]
    day = today(season, now)
    number = day_number(season, day)
    act = act_of(number)
    data = config()
    campaign = None
    if number is not None:
        finale = data["finale_day"]
        goal = None
        if act:
            days = act_days(season, act)
            marks = ",".join("?" * len(days))
            done = conn.execute(f"""SELECT COUNT(*) FROM v4_campaign_orders WHERE season_id=? AND done_at IS NOT NULL
                                    AND day IN ({marks})""", (sid, *days)).fetchone()[0]
            goal = {"target": act["goal"], "done": int(done)}
        campaign = {
            "day": number, "days_total": data["days_total"], "finale_day": finale,
            "days_to_finale": finale - number if number <= finale else 0,
            "started": number >= 1, "over": number > data["days_total"],
            "act": {k: act[k] for k in ("code", "number", "name_ru", "theme_ru", "ending_ru", "first_day", "last_day")} if act else None,
            "acts": [{k: a[k] for k in ("code", "number", "name_ru", "first_day", "last_day")} for a in data["acts"]],
            "evening": data["evenings"].get(str(number)),
            "goal": goal,
        }
    board = houses(conn, season, now)
    mine = capture.faction_of(conn, sid, account_id)
    body = {"season_id": sid, "day": day, "campaign": campaign, "houses": board["houses"], "house": mine,
            "orders": None, "news": news or []}
    if mine:
        body["house_order"] = _house_order(conn, season, mine, day, players(conn, sid))
    if is_player(conn, sid, account_id) and in_trip(season, day):
        orders = orders_of(conn, sid, account_id, day)
        texts = data["orders"]
        bucket_of = {k: b for b, spec in data["buckets"].items() for k in spec["kinds"]}
        body["orders"] = {
            "list": [{"slot": o["slot"], "kind": o["kind"], "done": bool(o["done_at"]),
                      "bucket": data["buckets"][bucket_of.get(o["kind"], "self")]["name_ru"],
                      "text_ru": texts[o["kind"]]["text_ru"], "hint_ru": texts[o["kind"]]["hint_ru"],
                      "screen": texts[o["kind"]]["screen"]} for o in orders],
            "reward_stars": data["reward"]["all_orders_stars"],
            "skip_day": day in _skip_days(conn, sid),
            "streak": streak(conn, season, account_id, now),
            "milestones": data["streak"]["milestones"],
            "contribution": board["personal"].get(account_id, 0),
        }
    return body


# --- вожатый ------------------------------------------------------------------------------

def skip_day(conn, actor: int, season, day: str, now: datetime, *, skip: bool) -> dict:
    cases.authorize(conn, actor, season["id"], manage=True)
    try:
        date.fromisoformat(day)
    except ValueError as exc:
        raise CaseError("Неверная дата.", 422) from exc
    if skip:
        conn.execute("INSERT OR IGNORE INTO v4_campaign_skip_days(season_id, day, actor_account_id, created_at) VALUES (?,?,?,?)",
                     (season["id"], day, actor, rooms.iso(now)))
    else:
        conn.execute("DELETE FROM v4_campaign_skip_days WHERE season_id=? AND day=?", (season["id"], day))
    conn.execute("""INSERT INTO v4_audit_log(actor_account_id, season_id, action, entity_type, entity_id, after_json)
                    VALUES (?,?,?,?,?,?)""",
                 (actor, season["id"], "campaign.skip_day", "season", str(season["id"]), encoded({"day": day, "skip": skip})))
    return {"day": day, "skip": skip}


def staff_summary(conn, actor: int, season, now: datetime) -> dict:
    """Сводка утра для вожатых: счёт Домов и кто вчера не выполнил ни одного приказа —
    чтобы подойти лично, без публичного списка у детей."""
    cases.authorize(conn, actor, season["id"], manage=True)
    yesterday = (date.fromisoformat(today(season, now)) - timedelta(days=1)).isoformat()
    members = players(conn, season["id"])
    done = {int(r["account_id"]): int(r["n"]) for r in conn.execute(
        """SELECT account_id, COUNT(done_at) AS n FROM v4_campaign_orders WHERE season_id=? AND day=? GROUP BY account_id""",
        (season["id"], yesterday))}
    names = member_names(conn, season["id"])
    quiet = sorted((names.get(a) or f"#{a}") for a in members if done.get(a, 0) == 0)
    return {"day": yesterday, "houses": houses(conn, season, now)["houses"], "quiet": quiet,
            "skip_days": sorted(_skip_days(conn, season["id"]))}

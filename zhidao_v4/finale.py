"""Финал поездки: аукцион Архитектора и Кубок поездки (V4_CAMPAIGN.md §3).

Лоты и числа — в campaign.json (`finale`). Ставки закрытые: ребёнок видит только
свою. Звёзды замораживаются сразу, как ставка поставлена (операция auction.bid),
и возвращаются, если ставку сняли или она не выиграла (auction.refund) —
выигравшая ставка остаётся потраченной. Победители каждого лота — самые большие
ставки (при равенстве — более ранняя), каждый платит свою ставку.

Итоги подводятся лениво, один раз: первый запрос после закрытия (или кнопка
вожатого) пишет строку v4_auction_results — она же признак «аукцион закрыт».
Фоновых циклов нет.
"""
from __future__ import annotations

import json
import math
from datetime import date, datetime, timedelta

from . import campaign, cases, rooms, shop
from .cases import CaseError, encoded
from .diary import full_wallet

BID_OPERATION = "auction.bid"
REFUND_OPERATION = "auction.refund"
PRIZE_OPERATION = "auction.prize"


def cfg() -> dict:
    return campaign.config()["finale"]


def validate() -> None:
    """Проверка конфига: зовётся из тестов и при старте кампании."""
    data = cfg()
    items = shop.items_by_code()
    codes = set()
    for lot in data["lots"]:
        if lot["code"] in codes:
            raise ValueError("campaign.json: коды лотов не должны повторяться")
        codes.add(lot["code"])
        if lot["kind"] not in {"frame", "scans", "real"} or int(lot["copies"]) < 1:
            raise ValueError(f"campaign.json: лот {lot['code']} задан неверно")
        if lot["kind"] == "frame":
            item = items.get(lot["frame"])
            if not item or item["kind"] != "award" or item["slot"] != "frame":
                raise ValueError("campaign.json: рамка лота должна быть наградной рамкой из shop.json")
        if lot["kind"] == "scans" and not 1 <= int(lot["amount"]) <= cases.rules()["scan_cap"]:
            raise ValueError("campaign.json: попыток в лоте не больше предела кошелька")
    cup = items.get(data["cup"]["frame"])
    if not cup or cup["kind"] != "award" or cup["slot"] != "frame":
        raise ValueError("campaign.json: рамка Кубка должна быть наградной рамкой из shop.json")
    if not 0 < int(data["min_bid"]) <= int(data["bid_cap"]):
        raise ValueError("campaign.json: min_bid должен быть положительным и не больше bid_cap")


# --- время --------------------------------------------------------------------------------

def _day_start(season, number: int) -> datetime:
    day = date.fromisoformat(season["starts_on"]) + timedelta(days=number - 1)
    return datetime.fromisoformat(day.isoformat()).replace(tzinfo=shop._zone(season)) + timedelta(hours=shop.catalogue()["refresh_hour"])


def opens_at(season) -> datetime:
    return _day_start(season, int(cfg()["bidding_opens_day"]))


def closes_at(season) -> datetime:
    return _day_start(season, int(campaign.config()["finale_day"])) + timedelta(hours=int(cfg()["close_hours_after_day_start"]))


def results_row(conn, season_id: int):
    return conn.execute("SELECT * FROM v4_auction_results WHERE season_id=?", (season_id,)).fetchone()


def state_of(conn, season, now: datetime) -> str:
    """before — лоты видны, ставок ещё нет; open — ставки принимаются; closed — итоги."""
    if results_row(conn, season["id"]) or now >= closes_at(season):
        return "closed"
    return "open" if now >= opens_at(season) else "before"


def needs_settle(conn, season, now: datetime) -> bool:
    return bool(season["starts_on"]) and now >= closes_at(season) and results_row(conn, season["id"]) is None


# --- ставки -------------------------------------------------------------------------------

def _lot(code: str) -> dict:
    for lot in cfg()["lots"]:
        if lot["code"] == code:
            return lot
    raise CaseError("Такого лота нет.", 404)


def bid(conn, season, account_id: int, lot_code: str, amount: int, now: datetime) -> dict:
    """Поставить, изменить или снять (amount=0) ставку. Повтор того же запроса безвреден."""
    if not season["starts_on"]:
        raise CaseError("У сезона нет дат — аукцион не начался.", 409)
    if not campaign.is_player(conn, season["id"], account_id):
        raise CaseError("В аукционе участвуют только ребята смены.", 403)
    state = state_of(conn, season, now)
    if state != "open":
        raise CaseError("Ставки ещё не открыты." if state == "before" else "Аукцион закрыт.", 409)
    _lot(lot_code)
    data = cfg()
    if amount != 0 and not int(data["min_bid"]) <= amount <= int(data["bid_cap"]):
        raise CaseError(f"Ставка — от {data['min_bid']} до {data['bid_cap']}★.", 422)
    sid = season["id"]
    row = conn.execute("SELECT amount FROM v4_auction_bids WHERE season_id=? AND account_id=? AND lot_code=?",
                       (sid, account_id, lot_code)).fetchone()
    old = int(row["amount"]) if row else 0
    delta = amount - old
    if delta > 0 and int(full_wallet(conn, account_id, sid)["stars"]) < delta:
        raise CaseError("Не хватает звёзд для такой ставки.", 409)
    if delta:
        campaign._credit(conn, sid, account_id, stars=-delta, scans=0,
                         operation=BID_OPERATION if delta > 0 else REFUND_OPERATION,
                         details={"lot": lot_code, "amount": amount, "was": old})
    if amount == 0:
        conn.execute("DELETE FROM v4_auction_bids WHERE season_id=? AND account_id=? AND lot_code=?", (sid, account_id, lot_code))
    elif row:
        if delta:
            conn.execute("UPDATE v4_auction_bids SET amount=?, placed_at=? WHERE season_id=? AND account_id=? AND lot_code=?",
                         (amount, rooms.iso(now), sid, account_id, lot_code))
    else:
        conn.execute("INSERT INTO v4_auction_bids(season_id, account_id, lot_code, amount, placed_at) VALUES (?,?,?,?,?)",
                     (sid, account_id, lot_code, amount, rooms.iso(now)))
    return {"lot": lot_code, "amount": amount, "stars": int(full_wallet(conn, account_id, sid)["stars"])}


# --- итоги --------------------------------------------------------------------------------

def _give_frame(conn, season_id: int, account_id: int, code: str) -> None:
    conn.execute("""INSERT OR IGNORE INTO v4_case_inventory(season_id, account_id, item_code, quantity, effect_state)
                    VALUES (?,?,?,1,'active')""", (season_id, account_id, code))


def settle(conn, season, now: datetime, *, forced_by: int | None = None) -> dict | None:
    """Подвести итоги один раз. До закрытия без forced_by ничего не делает."""
    sid = season["id"]
    if results_row(conn, sid):
        return None
    if forced_by is None and now < closes_at(season):
        return None
    members = campaign.players(conn, sid)
    names = campaign.member_names(conn, sid)
    # Кто выбыл из поездки, лот не занимает: ставка вернётся, приз достанется следующему.
    here = {int(r["account_id"]) for r in conn.execute(
        "SELECT account_id FROM v4_season_memberships WHERE season_id=? AND status='active'", (sid,))}
    lots_out = []
    for lot in cfg()["lots"]:
        rows = conn.execute(
            """SELECT account_id, amount FROM v4_auction_bids WHERE season_id=? AND lot_code=?
               ORDER BY amount DESC, placed_at ASC, account_id ASC""", (sid, lot["code"])).fetchall()
        winners = [r for r in rows if int(r["account_id"]) in here][: int(lot["copies"])]
        winner_ids = {int(r["account_id"]) for r in winners}
        for row in rows:
            account = int(row["account_id"])
            if account in winner_ids:
                conn.execute("UPDATE v4_auction_bids SET status='won' WHERE season_id=? AND account_id=? AND lot_code=?",
                             (sid, account, lot["code"]))
                if lot["kind"] == "frame":
                    _give_frame(conn, sid, account, lot["frame"])
                elif lot["kind"] == "scans":
                    # Больше семи попыток кошелёк не держит: за не поместившиеся возвращаем их долю ставки.
                    amount, had = int(lot["amount"]), int(full_wallet(conn, account, sid)["scans"])
                    lost = max(0, had + amount - int(cases.rules()["scan_cap"]))
                    campaign._credit(conn, sid, account, stars=0, scans=amount, operation=PRIZE_OPERATION,
                                     details={"lot": lot["code"]})
                    if lost:
                        campaign._credit(conn, sid, account, stars=math.ceil(int(row["amount"]) * lost / amount), scans=0,
                                         operation=REFUND_OPERATION,
                                         details={"lot": lot["code"], "reason": "scan_cap", "scans": lost})
            else:
                campaign._credit(conn, sid, account, stars=int(row["amount"]), scans=0, operation=REFUND_OPERATION,
                                 details={"lot": lot["code"], "reason": "lost"})
                conn.execute("UPDATE v4_auction_bids SET status='refunded' WHERE season_id=? AND account_id=? AND lot_code=?",
                             (sid, account, lot["code"]))
        lots_out.append({
            "code": lot["code"],
            "bids": len(rows),
            "winners": [{"account_id": int(r["account_id"]), "name": names.get(int(r["account_id"])) or "Участник",
                         "house": members.get(int(r["account_id"])), "amount": int(r["amount"])} for r in winners],
        })
    # Кубок поездки: Дом (или Дома при равенстве) с наибольшим счётом.
    board = campaign.houses(conn, season, now)["houses"]
    top = max((h["points"] for h in board), default=0)
    cup_houses = [h["code"] for h in board if top > 0 and h["points"] == top]
    for account, house in members.items():
        if house in cup_houses:
            _give_frame(conn, sid, account, cfg()["cup"]["frame"])
    result = {"lots": lots_out, "cup": {"houses": cup_houses, "points": {h["code"]: h["points"] for h in board}}}
    conn.execute("INSERT INTO v4_auction_results(season_id, settled_at, closed_early_by, results_json) VALUES (?,?,?,?)",
                 (sid, rooms.iso(now), forced_by, json.dumps(result, ensure_ascii=False)))
    if forced_by is not None:
        conn.execute("""INSERT INTO v4_audit_log(actor_account_id, season_id, action, entity_type, entity_id, after_json)
                        VALUES (?,?,?,?,?,?)""", (forced_by, sid, "finale.close", "season", str(sid), encoded({"early": True})))
    return result


def force_close(conn, actor: int, season, now: datetime) -> dict:
    cases.authorize(conn, actor, season["id"], manage=True)
    if not season["starts_on"]:
        raise CaseError("У сезона нет дат.", 409)
    if results_row(conn, season["id"]):
        raise CaseError("Аукцион уже закрыт.", 409)
    if state_of(conn, season, now) == "before":
        raise CaseError("Ставки ещё не открывались — закрывать нечего.", 409)
    return settle(conn, season, now, forced_by=actor)


def close_season(conn, actor: int, season, now: datetime) -> None:
    """Сезон закрывают до итогов аукциона: подводим их здесь, иначе ставки остались бы замороженными."""
    if season["starts_on"] and now >= opens_at(season):
        settle(conn, season, now, forced_by=None if now >= closes_at(season) else actor)


# --- снимок для экрана --------------------------------------------------------------------

def _rank(board: list[dict], house: str | None) -> tuple[int | None, int]:
    if not house:
        return None, 0
    points = next((h["points"] for h in board if h["code"] == house), 0)
    return 1 + sum(1 for h in board if h["points"] > points), points


def view(conn, season, account_id: int, now: datetime) -> dict:
    if not season["starts_on"]:
        return {"state": None}
    sid = season["id"]
    data = cfg()
    state = state_of(conn, season, now)
    staff = cases.can_manage(conn, account_id, sid)
    mine = {r["lot_code"]: dict(r) for r in conn.execute(
        "SELECT lot_code, amount, status FROM v4_auction_bids WHERE season_id=? AND account_id=?", (sid, account_id))}
    counts = {r["lot_code"]: int(r["n"]) for r in conn.execute(
        "SELECT lot_code, COUNT(*) AS n FROM v4_auction_bids WHERE season_id=? GROUP BY lot_code", (sid,))} if staff else {}
    lots = []
    for lot in data["lots"]:
        item = {k: lot[k] for k in ("code", "kind", "name_ru", "note_ru", "copies")}
        item["my_bid"] = mine[lot["code"]]["amount"] if lot["code"] in mine else None
        item["my_status"] = mine[lot["code"]]["status"] if lot["code"] in mine else None
        if staff:
            item["bidders"] = counts.get(lot["code"], 0)
        lots.append(item)
    stars = int(full_wallet(conn, account_id, sid)["stars"])
    out = {"state": state, "opens_at": rooms.iso(opens_at(season)), "closes_at": rooms.iso(closes_at(season)),
           "bid_cap": int(data["bid_cap"]), "min_bid": int(data["min_bid"]), "stars": stars, "can_bid": not staff,
           "held": sum(b["amount"] for b in mine.values() if b["status"] == "held"), "lots": lots,
           "cup": {"name_ru": data["cup"]["name_ru"]}, "results": None, "me": None}
    row = results_row(conn, sid)
    if row:
        result = json.loads(row["results_json"])
        board = campaign.houses(conn, season, now)["houses"]
        house = campaign.players(conn, sid).get(account_id)
        place, points = _rank(board, house)
        out["results"] = {"settled_at": row["settled_at"], "lots": [
            {"code": l["code"], "winners": [{"name": w["name"], "house": w["house"], "amount": w["amount"]} for w in l["winners"]]}
            for l in result["lots"]], "cup": result["cup"]}
        orders = int(conn.execute("SELECT COUNT(*) FROM v4_campaign_orders WHERE season_id=? AND account_id=? AND done_at IS NOT NULL",
                                  (sid, account_id)).fetchone()[0])
        games = int(conn.execute("SELECT COUNT(*) FROM v4_campaign_events WHERE season_id=? AND account_id=? AND kind='table'",
                                 (sid, account_id)).fetchone()[0])
        out["me"] = {
            "house": house, "house_place": place, "house_points": points,
            "cup": bool(house and house in result["cup"]["houses"]),
            "best_streak": campaign.streak(conn, season, account_id, now)["best"] if house else 0,
            "orders_done": orders, "games_played": games,
            "won": [l["code"] for l in result["lots"] if any(w["account_id"] == account_id for w in l["winners"])],
        }
    return out

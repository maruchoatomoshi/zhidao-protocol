"""Кубки витрины «Награды» в ZHIDAO OS. Коллекция, а не экономика: звёзд и REP не дают.

Большинство выводится из того, что сервер уже знает о сезоне. Три кубка про то, что человек
сделал на экране (открыл рейтинг, перелистал фразы, прошёл тренировку) — их присылает сам
телефон; подделать их можно, но за ними ничего, кроме картинки, нет. Полученный кубок
записывается и не пропадает, даже если обои потом сняли.
"""
from __future__ import annotations

import json

from . import rollcall, rooms, shop, street, zero
from .auth import utc_text
from .cases import CaseError, authorize

# Порядок = номер кубка на витрине (signed.js, cups16).
CODES = ("compass", "style", "phrases", "orbit", "series", "hainan", "signal", "memory", "flag", "friends",
         "royale", "sabotage", "agent", "allgames", "prize", "grade", "excellent", "chronicle", "orders", "collector",
         "market", "duel", "table", "crowd", "swap", "gift", "daily", "brilliant", "rollcall", "archive", "craft", "souvenir")
CLAIMABLE = ("compass", "phrases", "series")
MEMORIES_NEEDED = 3
FRIENDS_NEEDED = 3
GAMES_NEEDED = 5
CHRONICLE_NEEDED = 10
TABLE_NEEDED = 3
CROWD_NEEDED = 10
DAILY_NEEDED = 5
BRILLIANT_NEEDED = 3
ROLLCALL_NEEDED = 5
SOUVENIRS_NEEDED = 5
PRIZE_TABLES = ("v4_royale_prize_days", "v4_sabotage_prize_days", "v4_smuggle_prize_days")


def _derived(conn, account_id: int, season_id: int) -> set[str]:
    who = (season_id, account_id)
    has = lambda sql, *extra: conn.execute(sql, who + extra).fetchone() is not None
    earned = set()
    operation = "SELECT 1 FROM v4_economy_operations WHERE season_id=? AND account_id=? AND operation=?"
    if has(operation, "shop.buy") and (
            has("SELECT 1 FROM v4_cosmetics_equipped WHERE season_id=? AND account_id=?")
            or has("SELECT 1 FROM v4_card_worn WHERE season_id=? AND account_id=?")):
        earned.add("style")
    if has(operation, "case.open"):
        earned.add("orbit")
    receipt = conn.execute("""SELECT after_json FROM v4_audit_log WHERE entity_type='season_awards'
        AND action='awards.publish' AND season_id=?""", (season_id,)).fetchone()
    if receipt and json.loads(receipt[0])["prizes"].get("first", {}).get("account_id") == account_id:
        earned.add("hainan")
    if zero.passport_badge(conn, account_id, season_id) is not None:
        earned.add("signal")
    if conn.execute("""SELECT count(*) FROM v4_zero_answers WHERE season_id=? AND account_id=?
                       AND event_code LIKE ?""", who + (zero.MEMORY_PREFIX + "%",)).fetchone()[0] >= MEMORIES_NEEDED:
        earned.add("memory")
    if has("SELECT 1 FROM v4_game_participation WHERE season_id=? AND account_id=? AND game='capture'"):
        earned.add("flag")
    met = conn.execute("""SELECT count(DISTINCT CASE WHEN account_low=? THEN account_high ELSE account_low END)
                       FROM v4_meet_pairs WHERE season_id=? AND (account_low=? OR account_high=?)""",
                       (account_id, season_id, account_id, account_id)).fetchone()[0]
    if met >= FRIENDS_NEEDED:
        earned.add("friends")
    if met >= CROWD_NEEDED:
        earned.add("crowd")
    # --- игры
    played = {r[0] for r in conn.execute(
        "SELECT DISTINCT game FROM v4_game_participation WHERE season_id=? AND account_id=?", who)}
    earned |= {code for code in ("royale", "sabotage", "market", "duel") if code in played}
    if len(played & set(rooms.GAMES)) >= TABLE_NEEDED:
        earned.add("table")
    if len(played) >= GAMES_NEEDED:
        earned.add("allgames")
    if has("SELECT 1 FROM v4_agent_players WHERE season_id=? AND account_id=? AND missions>0"):
        earned.add("agent")
    if any(has(f"SELECT 1 FROM {table} WHERE season_id=? AND account_id=?") for table in PRIZE_TABLES):
        earned.add("prize")
    # --- оценки дневника
    ratings, best = conn.execute(
        "SELECT count(*), max(stars) FROM v4_diary_ratings WHERE season_id=? AND account_id=?", who).fetchone()
    if ratings:
        earned.add("grade")
    if best == 3:
        earned.add("excellent")
    if ratings >= CHRONICLE_NEEDED:
        earned.add("chronicle")
    if conn.execute("SELECT count(*) FROM v4_diary_ratings WHERE season_id=? AND account_id=? AND stars=3",
                    who).fetchone()[0] >= BRILLIANT_NEEDED:
        earned.add("brilliant")
    if conn.execute("SELECT count(DISTINCT day) FROM v4_daily_chinese WHERE season_id=? AND account_id=?",
                    who).fetchone()[0] >= DAILY_NEEDED:
        earned.add("daily")
    # --- общение, находки и порядок
    for code, name in (("swap", "trade.swap"), ("craft", "workshop.craft"), ("archive", "story.finale")):
        if has(operation, name):
            earned.add(code)
    if has("SELECT 1 FROM v4_street_mail WHERE season_id=? AND sender=?"):
        earned.add("gift")
    # Подаренный дальше сувенир остаётся строкой с нулём: он всё равно побывал на полке.
    souvenirs = {code for code, item in street.PRODUCTS.items() if item["machine"] == "memory"}
    if len(souvenirs & {r[0] for r in conn.execute(
            "SELECT code FROM v4_street_items WHERE season_id=? AND account_id=?", who)}) >= SOUVENIRS_NEEDED:
        earned.add("souvenir")
    if _present(conn, account_id, season_id) >= ROLLCALL_NEEDED:
        earned.add("rollcall")
    # --- события и достижения
    if has("SELECT 1 FROM v4_campaign_days WHERE season_id=? AND account_id=? AND complete=1"):
        earned.add("orders")
    owned = {r[0] for r in conn.execute(
        "SELECT item_code FROM v4_case_inventory WHERE season_id=? AND account_id=? AND quantity>0", who)}
    if any(set(group["codes"]) <= owned for group in shop.catalogue()["sets"]):
        earned.add("collector")
    return earned


def _present(conn, account_id: int, season_id: int) -> int:
    """Сколько закрытых перекличек человек отмечен «на месте»."""
    days = [r[0] for r in conn.execute("""SELECT DISTINCT entity_id FROM v4_audit_log
        WHERE season_id=? AND entity_type='rollcall' AND action='rollcall.close'""", (season_id,))]
    return sum(1 for day in days for sheet in rollcall.sheets(conn, season_id, day.split(":", 1)[1]).values()
               if sheet["closed"] and sheet["members"].get(str(account_id), {}).get("status") == "present")


def _store(conn, account_id: int, season_id: int, codes) -> None:
    for code in codes:
        conn.execute("INSERT OR IGNORE INTO v4_cups(season_id, account_id, code, earned_at) VALUES (?,?,?,?)",
                     (season_id, account_id, code, utc_text()))


def view(conn, account_id: int, season_id: int) -> dict:
    """Вызывать внутри пишущей транзакции: новые кубки записываются при первом показе."""
    authorize(conn, account_id, season_id, staff_may_play=True)
    _store(conn, account_id, season_id, _derived(conn, account_id, season_id))
    have = {r["code"] for r in conn.execute(
        "SELECT code FROM v4_cups WHERE season_id=? AND account_id=?", (season_id, account_id))}
    return {"season_id": season_id, "account_id": account_id, "total": len(CODES),
            "earned": [c for c in CODES if c in have]}


def claim(conn, account_id: int, season_id: int, code: str) -> dict:
    authorize(conn, account_id, season_id, staff_may_play=True)
    if code not in CLAIMABLE:
        raise CaseError("Этот кубок выдаётся не по нажатию.", 400)
    authorize(conn, account_id, season_id, write=True, staff_may_play=True)
    _store(conn, account_id, season_id, [code])
    return view(conn, account_id, season_id)

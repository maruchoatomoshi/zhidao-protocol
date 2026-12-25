"""Чипы: обычное гнездо и отдельное легендарное.

Чип ничего не начисляет сам по себе — он усиливает то, что человек сделал.
Действует тот чип, что вставлен и есть в коллекции. Вызовы `on_*` делаются
внутри транзакции того действия, которое они усиливают; начисления пишутся в
журнал экономики операцией chip.bonus. Числа и тексты — assets/chips/chips.json.
"""
from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path

from . import cases, diary
from .cases import CaseError
from .economy import full_wallet

CONFIG_PATH = Path(__file__).parent / "static/app/assets/chips/chips.json"
OPERATION = "chip.bonus"
SLOTS = ("chip", "legend")
COUPON = "walk"


@lru_cache(maxsize=1)
def config() -> dict:
    data = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
    for code, chip in data["chips"].items():
        if chip["slot"] not in SLOTS or not chip["effect"] or not chip["text_ru"]:
            raise ValueError(f"chips.json: {code}")
    return data


def is_legend(code: str) -> bool:
    return config()["chips"].get(code, {}).get("slot") == "legend"


def worn(conn, season_id: int, account_id: int) -> dict[str, str]:
    """Вставленные чипы, которые ещё лежат в коллекции."""
    return {row["slot"]: row["item_code"] for row in conn.execute(
        """SELECT c.slot, c.item_code FROM v4_chip_slots c
           JOIN v4_case_inventory i ON i.season_id=c.season_id AND i.account_id=c.account_id
                AND i.item_code=c.item_code AND i.quantity>0
           WHERE c.season_id=? AND c.account_id=?""", (season_id, account_id))
        if row["item_code"] in config()["chips"]}


def power(conn, season_id: int, account_id: int) -> dict[str, int]:
    total: dict[str, int] = {}
    for code in worn(conn, season_id, account_id).values():
        for name, value in config()["chips"][code]["effect"].items():
            total[name] = total.get(name, 0) + value
    return total


def _paid(conn, season_id: int, account_id: int, ref: str) -> int:
    return int(conn.execute(
        """SELECT COALESCE(SUM(stars_delta), 0) FROM v4_economy_operations
           WHERE season_id=? AND account_id=? AND operation=? AND json_extract(details_json, '$.ref')=?""",
        (season_id, account_id, OPERATION, ref)).fetchone()[0])


def _used(conn, season_id: int, account_id: int, ref: str) -> bool:
    return conn.execute(
        """SELECT 1 FROM v4_economy_operations WHERE season_id=? AND account_id=? AND operation=?
           AND json_extract(details_json, '$.ref')=?""", (season_id, account_id, OPERATION, ref)).fetchone() is not None


def _write(conn, season_id: int, account_id: int, actor: int, stars: int, scans: int, source: str, ref: str | None) -> int:
    cases.ensure_wallet(conn, account_id, season_id)
    before = full_wallet(conn, account_id, season_id)
    after_stars = max(0, before["stars"] + stars)
    after_scans = min(cases.rules()["scan_cap"], before["scans"] + scans)
    conn.execute("UPDATE v4_case_wallets SET stars=?, scans=? WHERE season_id=? AND account_id=?",
                 (after_stars, after_scans, season_id, account_id))
    conn.execute(
        """INSERT INTO v4_economy_operations(season_id, account_id, actor_account_id, operation,
               stars_delta, scans_delta, rep_delta, stars_after, scans_after, rep_after, details_json)
           VALUES (?,?,?,?,?,?,0,?,?,?,?)""",
        (season_id, account_id, actor, OPERATION, after_stars - before["stars"], after_scans - before["scans"],
         after_stars, after_scans, before["rep"], cases.encoded({"source": source, "ref": ref})))
    return after_stars - before["stars"]


def _bonus(conn, season_id: int, account_id: int, stars: int, source: str, *, ref: str | None = None,
           scans: int = 0, actor: int | None = None) -> int:
    if stars <= 0 and scans <= 0:
        return 0
    if ref is not None and _used(conn, season_id, account_id, ref):
        return 0
    return _write(conn, season_id, account_id, actor or account_id, stars, scans, source, ref)


def on_rollcall(conn, actor: int, season_id: int, account_id: int, kind: str, day: str) -> None:
    """Утренняя и вечерняя перекличка, раз в день каждая; «дополнительные» чипы не считают."""
    if kind not in ("morning", "evening"):
        return
    have = power(conn, season_id, account_id)
    stars = have.get("rollcall_stars", 0)
    if have.get("mate_stars"):
        mates = config()["mates"]
        marks = ",".join("?" for _ in mates)
        others = conn.execute(
            f"""SELECT COUNT(*) FROM v4_chip_slots c
                JOIN v4_case_inventory i ON i.season_id=c.season_id AND i.account_id=c.account_id
                     AND i.item_code=c.item_code AND i.quantity>0
                JOIN v4_season_memberships m ON m.season_id=c.season_id AND m.account_id=c.account_id
                     AND m.status='active'
                WHERE c.season_id=? AND c.account_id<>? AND c.item_code IN ({marks})""",
            (season_id, account_id, *mates)).fetchone()[0]
        stars += min(have["mate_cap"], have["mate_stars"] * others)
    scans = have.get("morning_capsules", 0) if kind == "morning" else 0
    _bonus(conn, season_id, account_id, stars, "rollcall", ref=f"rollcall:{day}:{kind}", scans=scans, actor=actor)


def on_diary(conn, actor: int, season_id: int, account_id: int, entry_date: str, grade: int) -> None:
    """Три звезды — бонус; вожатый снизил оценку — бонус возвращается."""
    ref = f"diary:{entry_date}"
    paid = _paid(conn, season_id, account_id, ref)
    if grade == 3 and paid == 0:
        stars = power(conn, season_id, account_id).get("diary_top", 0)
        if stars:
            _write(conn, season_id, account_id, actor, stars, 0, "diary", ref)
    elif grade < 3 and paid > 0:
        _write(conn, season_id, account_id, actor, -paid, 0, "diary", ref)


def on_orders(conn, season_id: int, account_id: int, day: str, base_stars: int) -> int:
    have = power(conn, season_id, account_id)
    stars = have.get("orders_stars", 0) + base_stars * have.get("orders_percent", 0) // 100
    return _bonus(conn, season_id, account_id, stars, "orders", ref=f"orders:{day}")


def on_prize(conn, season_id: int, account_id: int, stars: int, game: str) -> int:
    """Приз в игре. Вызывается там, где приз уже выдан один раз."""
    percent = power(conn, season_id, account_id).get("prize_percent", 0)
    return _bonus(conn, season_id, account_id, stars * percent // 100, game)


def on_empty(conn, season_id: int, account_id: int, day: str) -> int:
    """«Пустая миска»: у Терракоты — всегда, у Панды и Кои — раз в день."""
    have = power(conn, season_id, account_id)
    stars = _bonus(conn, season_id, account_id, have.get("empty_always", 0), "empty")
    return stars + _bonus(conn, season_id, account_id, have.get("empty_once", 0), "empty", ref=f"empty:{day}")


def price(conn, season_id: int, account_id: int, base: int) -> int:
    discount = power(conn, season_id, account_id).get("discount", 0)
    return max(1, base * (100 - discount) // 100)


def legend_frames(conn, account_ids) -> dict[int, str]:
    """Рамка легендарного чипа в рейтингах и за игровым столом: в активном сезоне."""
    ids = sorted({int(i) for i in account_ids})
    if not ids:
        return {}
    marks = ",".join("?" for _ in ids)
    rows = conn.execute(
        f"""SELECT c.account_id, c.item_code FROM v4_chip_slots c
            JOIN v4_seasons s ON s.id=c.season_id AND s.status='active'
            JOIN v4_case_inventory i ON i.season_id=c.season_id AND i.account_id=c.account_id
                 AND i.item_code=c.item_code AND i.quantity>0
            WHERE c.slot='legend' AND c.account_id IN ({marks}) ORDER BY c.season_id""", ids).fetchall()
    frames = config()["legend_frames"]
    return {int(r["account_id"]): frames[r["item_code"]] for r in rows if r["item_code"] in frames}


def legend_drop(conn, season_id: int, account_id: int, code: str) -> dict | None:
    """Первый легендарный чип этого вида у ребёнка: купон и объявление всем."""
    if cases.can_manage(conn, account_id, season_id):
        return None                                     # награды — только детям
    conn.execute("""INSERT INTO v4_case_inventory(season_id,account_id,item_code,quantity,effect_state)
        VALUES (?,?,?,1,'pending') ON CONFLICT(season_id,account_id,item_code) DO UPDATE SET quantity=quantity+1""",
                 (season_id, account_id, COUPON))
    name = conn.execute("SELECT display_name FROM v4_accounts WHERE id=?", (account_id,)).fetchone()[0]
    title = cases.items_by_code()[code]["name_ru"]
    body = f"Из капсулы выпал легендарный имплант «{title}»! Счастливчик: {name}."
    people = [r[0] for r in conn.execute(
        f"""SELECT a.id FROM v4_accounts a
            LEFT JOIN v4_season_memberships m ON m.season_id=? AND m.account_id=a.id
            WHERE a.status='active' AND (m.status='active' OR {cases.STAFF_ROLE_SQL})""", (season_id, season_id))]
    notice = conn.execute(
        """INSERT INTO v4_notices(season_id,author_id,request_key,fingerprint,audience,title,body,via_max)
           VALUES(?,?,?,?,'Всем','Легендарный имплант',?,0)""",
        (season_id, account_id, f"chips/{season_id}/{account_id}/{code}", cases.encoded([code, account_id]), body)).lastrowid
    conn.executemany("INSERT INTO v4_notice_recipients(notice_id,account_id,delivery) VALUES(?,?,'app')",
                     [(notice, p) for p in people])
    return {"code": code, "coupon": True}


def state(conn, season_id: int, account_id: int) -> dict:
    season = cases.authorize(conn, account_id, season_id, staff_may_play=True)
    today = diary.season_today(season).isoformat()
    changed = dict(conn.execute("SELECT slot, changed_day FROM v4_chip_slots WHERE season_id=? AND account_id=?",
                                (season_id, account_id)).fetchall())
    have = worn(conn, season_id, account_id)
    earned = conn.execute("""SELECT COALESCE(SUM(stars_delta), 0) FROM v4_economy_operations
        WHERE season_id=? AND account_id=? AND operation=?""", (season_id, account_id, OPERATION)).fetchone()[0]
    return {
        "season_id": season_id,
        "worn": {slot: have.get(slot) for slot in SLOTS},
        "locked": {slot: changed.get(slot) == today for slot in SLOTS},
        "frame": config()["legend_frames"].get(have.get("legend")),
        "texts": {code: chip["text_ru"] for code, chip in config()["chips"].items()},
        "legend_perks": config()["legend_perks_ru"],
        "earned": int(earned),
    }


def chip_owned(conn, season_id: int, account_id: int, code: str) -> bool:
    return conn.execute("""SELECT 1 FROM v4_case_inventory WHERE season_id=? AND account_id=? AND item_code=?
        AND quantity>0""", (season_id, account_id, code)).fetchone() is not None


def wear(conn, season_id: int, account_id: int, code: str) -> dict:
    season = cases.authorize(conn, account_id, season_id, write=True, staff_may_play=True)
    chip = config()["chips"].get(code)
    if chip is None:
        raise CaseError("Этот имплант пока не вставляется.", 404)
    if not chip_owned(conn, season_id, account_id, code):
        raise CaseError("Этого импланта нет в вашей коллекции.", 409)
    today = diary.season_today(season).isoformat()
    row = conn.execute("SELECT item_code, changed_day FROM v4_chip_slots WHERE season_id=? AND account_id=? AND slot=?",
                       (season_id, account_id, chip["slot"])).fetchone()
    if row and row["item_code"] == code:
        return state(conn, season_id, account_id)
    if row and row["changed_day"] == today and chip_owned(conn, season_id, account_id, row["item_code"]):
        raise CaseError("Имплант уже меняли сегодня. Поменять можно будет завтра.", 409)
    cases.ensure_wallet(conn, account_id, season_id)     # заводит строку состава штату
    conn.execute("""INSERT INTO v4_chip_slots(season_id,account_id,slot,item_code,changed_day) VALUES (?,?,?,?,?)
        ON CONFLICT(season_id,account_id,slot) DO UPDATE SET item_code=excluded.item_code, changed_day=excluded.changed_day""",
                 (season_id, account_id, chip["slot"], code, today))
    return state(conn, season_id, account_id)

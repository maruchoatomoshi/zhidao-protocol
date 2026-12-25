"""Шесть коллекций за 16 дней (3-3-3-3-2-2): косметика и «+30 минут». Все записи — внутри BEGIN IMMEDIATE.

Витрина — главная трата сезона (V4_GAMES.md §5). Её обещания:

- **Одна на весь сезон-день.** Набор определяется датой старта сезона,
  дневной запас сохраняется в базе при первом открытии после 07:00.
- **Дефицит настоящий.** У товара 3–5 штук на день; последнюю штуку покупает
  один человек, второй получает «закончилось», даже если нажали одновременно.
- **Покупка — операция журнала.** С защитой от повторной отправки: потерянный
  ответ не спишет ★ дважды.
- **Витрина обновилась — старая покупка не проходит.** Кто держал экран
  открытым с утра вчерашнего дня, получит «витрина уже обновилась», а не
  товар, которого сегодня нет.

Косметика покупается один раз и лежит в `v4_case_inventory` (количество 1);
купон «+30 минут» копится и гасится вожатым (`economy.redeem_walk`).
"""
from __future__ import annotations

import hashlib
import json
from datetime import date, datetime, timedelta, timezone
from functools import lru_cache
from pathlib import Path
from zoneinfo import ZoneInfo

from .cases import CaseError, authorize, encoded, ensure_wallet, replay, can_manage
from .diary import full_wallet

CATALOGUE_PATH = Path(__file__).parent / "static/app/assets/shop/shop.json"
BUY_OPERATION = "shop.buy"
SLOTS = ("wallpaper", "frame", "sounds", "card")
WALK_CODE = "walk"
# Решения владельца 2026-12-24: купон из магазина — один в день в одни руки;
# покупки вожатых общий запас дня не уменьшают.
COUPONS_PER_DAY = 1


def utcnow() -> datetime:
    """Часы витрины. Одна точка, чтобы тесты могли их подменить."""
    return datetime.now(timezone.utc)


@lru_cache(maxsize=1)
def catalogue() -> dict:
    data = json.loads(CATALOGUE_PATH.read_text(encoding="utf-8"))
    drops = json.loads((CATALOGUE_PATH.parents[2] / "drops.json").read_text(encoding="utf-8"))
    data["items"].extend(drops["items"])
    data["sets"] = drops["sets"]
    data["note_ru"] = "Шесть коллекций за 16 дней: 3, 3, 3, 3, 2 и 2 дня. Пополнение ежедневно в 07:00 по времени сезона."
    codes = set()
    cosmetics = 0
    for item in data["items"]:
        if item["code"] in codes:
            raise ValueError(f"shop.json: повтор товара {item['code']}")
        codes.add(item["code"])
        if item["kind"] == "award":
            # Награда не продаётся: её выдаёт игра (кубок Захвата кампуса), на витрину она не попадает.
            if item["slot"] not in SLOTS:
                raise ValueError(f"shop.json: у {item['code']} неизвестный слот")
            continue
        if type(item["price"]) is not int or item["price"] <= 0:
            raise ValueError(f"shop.json: цена {item['code']} — положительное целое")
        if item["kind"] == "cosmetic":
            cosmetics += 1
            if item["slot"] not in SLOTS:
                raise ValueError(f"shop.json: у {item['code']} неизвестный слот")
            if not data["cosmetic_price_min"] <= item["price"] <= data["cosmetic_price_max"]:
                raise ValueError(f"shop.json: цена {item['code']} вне решения пользователя")
        elif item["kind"] != "coupon" or item["code"] != WALK_CODE:
            raise ValueError(f"shop.json: неизвестный товар {item['code']}")
    if WALK_CODE not in codes:
        raise ValueError("shop.json: нет купона «+30 минут»")
    if cosmetics < data["cosmetics_per_day"]:
        raise ValueError("shop.json: косметики меньше, чем мест на витрине")
    if not 1 <= data["stock_min"] <= data["stock_max"]:
        raise ValueError("shop.json: неверный запас")
    slots = {i["code"]: i["slot"] for i in data["items"] if i["kind"] == "cosmetic"}
    # «Всегда в продаже»: вне коллекций, на витрине каждый день (живые обои и голос Сяочжи).
    for code in data.setdefault("standing", []):
        if slots.pop(code, None) is None:
            raise ValueError(f"shop.json: постоянный товар {code} не найден среди косметики")
    if len(data["sets"]) != 6 or sorted(c for group in data["sets"] for c in group["codes"]) != sorted(slots):
        raise ValueError("Каждый товар должен входить ровно в одну из шести коллекций")
    for group in data["sets"]:
        if sorted(slots[c] for c in group["codes"]) != ["frame", "frame", "sounds"]:
            raise ValueError("Неполная коллекция")
    data["catalogue_version"] = hashlib.sha256(encoded(data).encode()).hexdigest()[:16]
    return data


def items_by_code() -> dict[str, dict]:
    return {item["code"]: item for item in catalogue()["items"]}


def _zone(season) -> ZoneInfo:
    return ZoneInfo(season["timezone"] or "Asia/Shanghai")


def shop_day(season, now: datetime | None = None) -> str:
    """День витрины: до 07:00 по поясу сезона ещё идёт вчерашний."""
    local = (now or utcnow()).astimezone(_zone(season))
    return (local - timedelta(hours=catalogue()["refresh_hour"])).date().isoformat()


def refresh_at(season, day: str) -> str:
    """Когда витрина этого дня сменится — в поясе сезона, ISO."""
    start = datetime.fromisoformat(day).replace(tzinfo=_zone(season))
    return (start + timedelta(days=1, hours=catalogue()["refresh_hour"])).isoformat()


# Сколько дней живёт каждая из шести коллекций. Сумма — 16 дней, как поездка
# 3–18 января: финал идёт 17–18-го, а не один день после отъезда.
DURATIONS = (3, 3, 3, 3, 2, 2)
CYCLE_DAYS = sum(DURATIONS)
ANNOUNCE_HOURS = 24


def rotation(conn, season, day):
    first = season["starts_on"] or conn.execute(
        "SELECT min(shop_day) FROM v4_shop_stock WHERE season_id=?", (season["id"],)
    ).fetchone()[0]
    start = date.fromisoformat(first or day)
    elapsed = max(0, (date.fromisoformat(day) - start).days)
    cycle, offset = divmod(elapsed, CYCLE_DAYS)
    groups, current, begin = [], 0, start + timedelta(days=cycle * CYCLE_DAYS)
    for i, group in enumerate(catalogue()["sets"]):
        end = begin + timedelta(days=DURATIONS[i] - 1)
        if date.fromisoformat(day) >= begin:
            current = i
        groups.append(dict(group, number=i + 1, starts_on=begin.isoformat(), ends_on=end.isoformat(),
                           changes_at=refresh_at(season, end.isoformat())))
        begin = end + timedelta(days=1)
    return groups, groups[current]


def schedule(groups, current, announce, owned: dict[str, int]):
    """Шесть коллекций сезона для экрана: прошлые и текущая открыты, будущие — только даты.

    Название будущей коллекции появляется вместе с анонсом. «Собрана» — все пять
    вещей у человека; отметка считается по купленному, отдельно её не храним."""
    rows = []
    for group in groups:
        number = group["number"]
        shown = number <= current["number"] or bool(announce and announce["number"] == number)
        have = sum(1 for code in group["codes"] if owned.get(code))
        known = number <= current["number"]
        rows.append({
            "number": number, "starts_on": group["starts_on"], "ends_on": group["ends_on"],
            "status": "past" if number < current["number"] else "now" if number == current["number"] else "next",
            "name": group["name"] if shown else None, "cn": group["cn"] if shown else None,
            "total": len(group["codes"]), "owned": have if known else None,
            "complete": known and have == len(group["codes"]),
        })
    return rows


def announcement(season, groups, current, now: datetime | None = None):
    """Следующая коллекция — только за сутки до запуска; раньше её не видно."""
    if current["number"] >= len(groups):
        return None
    following = groups[current["number"]]
    left = datetime.fromisoformat(current["changes_at"]) - (now or utcnow())
    if left > timedelta(hours=ANNOUNCE_HOURS):
        return None
    return {"number": following["number"], "name": following["name"], "cn": following["cn"],
            "starts_at": current["changes_at"], "hours": max(1, -(-int(left.total_seconds()) // 3600))}


def offers(season):
    settings = json.loads(season["metadata_json"] or "{}").get("store", {})
    return {code: dict(item, **{"stock": 3 if code == WALK_CODE else 5, "enabled": True,
                               **settings.get(code, {})})
            for code, item in items_by_code().items() if item["kind"] != "award"}


def _ensure_stock(conn, season, day, group):
    from .promotions import active
    available = offers(season)
    sales = active(season, "sale")
    chosen = {}
    for code in [WALK_CODE, *catalogue()["standing"], *group["codes"]]:
        item = available[code]
        if not item["enabled"]:
            continue
        sale = next((s for s in sales if not s["item"] or s["item"] == code), None)
        if sale:
            original = item["price"]
            item["price"] = max(1, original * (100 - sale["percent"]) // 100)
            item["note_ru"] = f'{sale["title"]} · было {original}★. ' + item["note_ru"]
            item["promo_id"] = sale["id"]
            item["regular_price"] = original
        chosen[code] = item
        conn.execute(
            """INSERT OR IGNORE INTO v4_shop_stock(season_id, shop_day, item_code, stock, sold)
               VALUES (?, ?, ?, ?, 0)""", (season["id"], day, code, item["stock"]))
    return chosen


def _owned(conn, account_id: int, season_id: int) -> dict[str, int]:
    return {row["item_code"]: int(row["quantity"]) for row in conn.execute(
        "SELECT item_code, quantity FROM v4_case_inventory WHERE season_id=? AND account_id=? AND quantity>0",
        (season_id, account_id))}


def _equipped(conn, account_id: int, season_id: int) -> dict:
    result = {slot: None for slot in SLOTS}
    for row in conn.execute(
        "SELECT slot, item_code FROM v4_cosmetics_equipped WHERE season_id=? AND account_id=?",
        (season_id, account_id),
    ):
        result[row["slot"]] = row["item_code"]
    worn = conn.execute("SELECT item_code FROM v4_card_worn WHERE season_id=? AND account_id=?",
                        (season_id, account_id)).fetchone()
    result["card"] = worn["item_code"] if worn else None
    return result


def offline(conn, season) -> bool:
    """Во время BLACKOUT «Автомат дня» ничего не продаёт: на улице работает только ZERO."""
    from . import street
    return street.phase(conn, season) == "blackout"


def state(conn, account_id: int, season_id: int) -> dict:
    """Витрина дня и то, что у человека уже есть."""
    # Штат без строки состава получает её при первом открытии магазина, как в играх.
    season = authorize(conn, account_id, season_id, staff_may_play=True)
    day = shop_day(season)
    groups, group = rotation(conn, season, day)
    chosen = _ensure_stock(conn, season, day, group) if season["status"] == "active" else {}
    owned = _owned(conn, account_id, season_id)
    announce = announcement(season, groups, group)
    catalogue_items = items_by_code()
    vitrine = []
    for row in conn.execute(
        "SELECT item_code, stock, sold FROM v4_shop_stock WHERE season_id=? AND shop_day=?",
        (season_id, day),
    ):
        item = chosen.get(row["item_code"])
        if item is None:
            continue  # товар убрали из каталога посреди дня — не продаём
        vitrine.append({
            **{k: item[k] for k in ("code", "kind", "slot", "price", "name_ru", "note_ru")},
            "stock": int(row["stock"]),
            "remaining": int(row["stock"]) - int(row["sold"]),
            "owned": owned.get(item["code"], 0),
        })
    from . import chips
    for entry in vitrine:
        entry["price"] = chips.price(conn, season_id, account_id, entry["price"])
    # Взявший купон сегодня видит его разобранным: для него второго до завтра нет.
    for entry in vitrine:
        if entry["code"] == WALK_CODE and _coupon_taken(conn, season_id, account_id, day):
            entry.update(remaining=0, limit_reached=True, note_ru="Сегодня купон уже у тебя. Следующий завтра после 07:00.")
    vitrine.sort(key=lambda item: (item["kind"] != "coupon", item["price"], item["code"]))
    return {
        "season_id": season_id,
        "season_status": season["status"],
        "shop_day": day,
        "collection": group,
        "announce": announce,
        "schedule": schedule(groups, group, announce, owned),
        "refresh_at": refresh_at(season, day),
        "offline": offline(conn, season),
        "stars": full_wallet(conn, account_id, season_id)["stars"],
        "vitrine": vitrine,
        "cosmetics": [
            {**{k: catalogue_items[code][k] for k in ("code", "kind", "slot", "name_ru", "note_ru")}}
            for code in sorted(owned) if code in catalogue_items and catalogue_items[code]["kind"] in ("cosmetic", "award")
        ],
        "walk_coupons": owned.get(WALK_CODE, 0),
        "equipped": _equipped(conn, account_id, season_id),
    }


def _coupon_taken(conn, season_id: int, account_id: int, day: str) -> bool:
    return conn.execute(
        """SELECT COUNT(*) FROM v4_economy_operations WHERE season_id=? AND account_id=? AND operation=?
           AND json_extract(details_json, '$.item_code')=? AND json_extract(details_json, '$.shop_day')=?""",
        (season_id, account_id, BUY_OPERATION, WALK_CODE, day)).fetchone()[0] >= COUPONS_PER_DAY


def buy(conn, actor: int, season_id: int, key: str, item_code: str, day: str, request_id=None, expected_price=None):
    authorize(conn, actor, season_id)
    payload = {"season_id": season_id, "item_code": item_code, "shop_day": day}
    if expected_price is not None:
        payload["expected_price"] = expected_price
    key, digest, old = replay(conn, actor, BUY_OPERATION, key, payload)
    if old is not None:
        return old, True
    season = authorize(conn, actor, season_id, write=True)
    today = shop_day(season)
    if day != today:
        raise CaseError("Витрина уже обновилась. Посмотрите, что на ней сегодня.", 409)
    from . import street
    special = item_code in street.PRODUCTS
    item = street.PRODUCTS.get(item_code) or items_by_code().get(item_code)
    if item is None or item.get("kind") == "award":
        raise CaseError("Такого товара нет.", 404)          # награды не продаются
    _, group = rotation(conn, season, today)
    from . import chips
    cost = (lambda base: base) if special else (lambda base: chips.price(conn, season_id, actor, base))
    quoted = cost(item["price"]) if expected_price is None else expected_price
    if special:
        street.stock(conn, season, today, item)
    elif street.phase(conn, season) == "blackout":
        raise CaseError("Автомат отключён.", 409)
    else:
        item = _ensure_stock(conn, season, today, group).get(item_code)
    if not item or cost(item["price"]) != quoted:
        raise CaseError("Товар или цена изменились. Обновите витрину.", 409)
    item = {**item, "price": cost(item["price"])}           # скидка чипа
    row = conn.execute(
        "SELECT stock, sold FROM v4_shop_stock WHERE season_id=? AND shop_day=? AND item_code=?",
        (season_id, today, item_code),
    ).fetchone()
    if row is None:
        raise CaseError("Этого товара сегодня нет на витрине.", 409)
    owned = street.inventory(conn, season_id, actor) if special else _owned(conn, actor, season_id)
    if item["kind"] == "cosmetic" and owned.get(item_code):
        raise CaseError("Это у вас уже есть.", 409)
    if item_code == WALK_CODE and _coupon_taken(conn, season_id, actor, today):
        raise CaseError("Купон «+30 минут» — один в день. Следующий завтра после 07:00.", 409)
    ensure_wallet(conn, actor, season_id)
    before = full_wallet(conn, actor, season_id)
    if before["stars"] < item["price"]:
        raise CaseError(f"Не хватает звёзд: нужно {item['price']}★, у вас {before['stars']}★.", 409)
    # Условное списание запаса: последнюю штуку получает один покупатель.
    staff = can_manage(conn, actor, season_id)
    taken = 1 if staff else conn.execute(
        """UPDATE v4_shop_stock SET sold = sold + 1
           WHERE season_id=? AND shop_day=? AND item_code=? AND sold < stock""",
        (season_id, today, item_code),
    ).rowcount
    if taken != 1:
        raise CaseError("Закончилось. Витрина обновится завтра в 07:00.", 409)
    stars_after = before["stars"] - item["price"]
    conn.execute("UPDATE v4_case_wallets SET stars=? WHERE season_id=? AND account_id=?",
                 (stars_after, season_id, actor))
    if special:
        street.add(conn, season_id, actor, item_code)
    else:
        effect = "active" if item["kind"] == "cosmetic" else "pending"
        conn.execute(
            """INSERT INTO v4_case_inventory(season_id, account_id, item_code, quantity, effect_state)
               VALUES (?,?,?,1,?) ON CONFLICT(season_id, account_id, item_code) DO UPDATE SET quantity=quantity+1""",
            (season_id, actor, item_code, effect),
        )
    details = {"item_code": item_code, "price": item["price"], "shop_day": today,
               "catalogue_version": catalogue()["catalogue_version"]}
    if "promo_id" in item:
        details.update(promo_id=item["promo_id"], regular_price=item["regular_price"])
    cursor = conn.execute(
        """INSERT INTO v4_economy_operations(season_id, account_id, actor_account_id, operation,
               stars_delta, scans_delta, rep_delta, stars_after, scans_after, rep_after, details_json)
           VALUES (?,?,?,?,?,0,0,?,?,?,?)""",
        (season_id, actor, actor, BUY_OPERATION, -item["price"], stars_after, before["scans"], before["rep"],
         encoded(details)),
    )
    remaining = conn.execute(
        "SELECT stock - sold FROM v4_shop_stock WHERE season_id=? AND shop_day=? AND item_code=?",
        (season_id, today, item_code),
    ).fetchone()[0]
    response = {"season_id": season_id, "item_code": item_code, "price": item["price"], "shop_day": today,
                "stars": stars_after, "remaining": 0 if item_code == WALK_CODE else int(remaining),
                "operation_id": cursor.lastrowid}
    serialized = encoded(response)
    conn.execute(
        """INSERT INTO v4_idempotency_keys(account_id, operation, idempotency_key,
               request_hash, response_status, response_json) VALUES (?,?,?,?,200,?)""",
        (actor, BUY_OPERATION, key, digest, serialized),
    )
    conn.execute(
        """INSERT INTO v4_audit_log(actor_account_id, season_id, action, entity_type,
               entity_id, request_id, after_json, metadata_json) VALUES (?,?,?,'shop',?,?,?,?)""",
        (actor, season_id, BUY_OPERATION, item_code, request_id, serialized, encoded({"idempotency_key": key})),
    )
    return response, False


def equip(conn, actor: int, season_id: int, slot: str, item_code: str | None) -> dict:
    authorize(conn, actor, season_id, write=True)
    if slot not in SLOTS:
        raise CaseError("Такого места для косметики нет.")
    if item_code is None:
        if slot == "card":
            conn.execute("DELETE FROM v4_card_worn WHERE season_id=? AND account_id=?", (season_id, actor))
        conn.execute("DELETE FROM v4_cosmetics_equipped WHERE season_id=? AND account_id=? AND slot=?",
                     (season_id, actor, slot))
    else:
        item = items_by_code().get(item_code)
        if item is None or item["kind"] not in ("cosmetic", "award") or item["slot"] != slot:
            raise CaseError("Этот предмет сюда не надевается.")
        if not _owned(conn, actor, season_id).get(item_code):
            raise CaseError("Сначала купите этот предмет.", 409)
        if slot == "card":
            conn.execute(
                """INSERT INTO v4_card_worn(season_id, account_id, item_code) VALUES (?,?,?)
                   ON CONFLICT(season_id, account_id) DO UPDATE SET item_code=excluded.item_code""",
                (season_id, actor, item_code))
            return {"season_id": season_id, "equipped": _equipped(conn, actor, season_id)}
        conn.execute(
            """INSERT INTO v4_cosmetics_equipped(season_id, account_id, slot, item_code) VALUES (?,?,?,?)
               ON CONFLICT(season_id, account_id, slot) DO UPDATE SET item_code=excluded.item_code""",
            (season_id, actor, slot, item_code),
        )
    return {"season_id": season_id, "equipped": _equipped(conn, actor, season_id)}


def frames_for(conn, account_ids) -> dict[int, str]:
    """Надетые рамки — чтобы их видели другие в рейтингах и за игровым столом.

    Берётся активный сезон каждого человека: за игровым столом сезонов нет, а
    рамка покупалась в сезоне."""
    ids = sorted({int(i) for i in account_ids})
    if not ids:
        return {}
    marks = ",".join("?" for _ in ids)
    rows = conn.execute(
        f"""SELECT e.account_id, e.item_code FROM v4_cosmetics_equipped e
            JOIN v4_seasons s ON s.id = e.season_id AND s.status = 'active'
            JOIN v4_season_memberships m ON m.season_id = e.season_id AND m.account_id = e.account_id
                 AND m.status = 'active'
            WHERE e.slot = 'frame' AND e.account_id IN ({marks})
            ORDER BY e.season_id""",
        ids,
    ).fetchall()
    from . import chips
    return {**{int(row["account_id"]): row["item_code"] for row in rows}, **chips.legend_frames(conn, ids)}

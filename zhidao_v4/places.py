"""Свои точки на карте и карта вожатых (миграция 0031).

Защита от «фигни» — устройство, а не фильтр слов:
  1. что ребёнок написал, видит сначала только он (state=private);
  2. всем видно только одобренное вожатым (pending -> approved);
  3. точка ставится только там, где человек стоит, и внутри кампуса;
  4. не больше трёх точек в день (считаются и личные, и предложенные);
  5. фильтр грубых слов и ссылок — первая сетка, не единственная.
Автор одобренной точки детям не показывается. Вожатый видит автора в очереди.
Точки вожатых — категории «еда», «интересные места», «магазины» — видны только
персоналу, пока вожатый не откроет точку детям.
"""
from __future__ import annotations

import re
import unicodedata

from . import campus, cases, rooms, shop
from .cases import CaseError, authorize, encoded

DAILY_LIMIT = 3
TITLE_MIN, TITLE_MAX = 2, 24
NOTE_MAX = 200
ICONS = ("🦎", "⭐", "🍜", "📷", "🌴", "❓", "🐈", "🌊", "🏀", "📚", "🥤", "🏠")
CATEGORIES = {"food": "Еда", "sight": "Интересные места", "shop": "Магазины"}
REASONS = {
    "off_topic": "Не по теме: точка должна помогать другим на кампусе.",
    "wrong_place": "Неточное место: поставь точку там, где она на самом деле.",
    "duplicate": "Такая точка уже есть рядом.",
    "rename": "Подбери название попроще и без шуток над людьми.",
}

# Корни грубых слов (ru + латиница + самая частая транслитерация). Сверяем по началу слова,
# чтобы «Библиотека» не срабатывала на середину слова.
_STEMS = (
    "хуй", "хуе", "хуя", "хуи", "пизд", "бляд", "блят", "ебат", "ебан", "ебал", "ебу", "ёб", "еба", "сука", "суки", "сучк",
    "мудак", "мудил", "пидор", "пидар", "педик", "гандон", "залуп", "шлюх", "говн", "дерьм", "жоп", "срак", "сран",
    "дебил", "идиот", "тупиц", "урод", "лох", "чмо", "сдохн", "убью", "убий", "нацист", "хохл", "жид", "негр", "ниггер",
    "fuck", "shit", "bitch", "cunt", "dick", "pussy", "nigg", "fag", "whore", "slut", "porn", "porno", "sex", "секс",
    "xyi", "huy", "hui", "pizd", "blyad", "blyat", "ebat", "suka", "pidor", "pidar", "mudak", "gandon",
)
_LEET = str.maketrans({"0": "о", "3": "е", "4": "а", "6": "б", "@": "а", "$": "с", "1": "и", "!": "и", "|": "и"})
_LEET_LAT = str.maketrans({"0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "@": "a", "$": "s", "!": "i", "|": "i"})
_LATIN_TO_RU = str.maketrans("abekmhopctyx", "авекмнорстух")
_ALLOWED = re.compile(r"^[\w \-'.!?,()+&:]+$", re.UNICODE)


def clean_title(raw: str, maximum: int = TITLE_MAX) -> str:
    text = unicodedata.normalize("NFKC", raw or "")
    text = " ".join(text.split())
    if not (TITLE_MIN <= len(text) <= maximum):
        raise CaseError(f"Название — от {TITLE_MIN} до {maximum} символов.")
    if not _ALLOWED.match(text) and not all(unicodedata.category(c)[0] in "LNPZS" for c in text):
        raise CaseError("В названии лишние символы.")
    lowered = text.lower()
    if re.search(r"https?:|www\.|\.(ru|com|net|org|cn)\b|@\w|[tт]\.me|\d{6,}", lowered):
        raise CaseError("Ссылки, почту и телефоны в названии писать нельзя.")
    if profane(text):
        raise CaseError("Такое название нельзя. Придумай другое.")
    return text


def profane(text: str) -> bool:
    lowered = text.lower().replace("ё", "е")
    for variant in {lowered, lowered.translate(_LEET), lowered.translate(_LEET_LAT),
                    lowered.translate(_LEET).translate(_LATIN_TO_RU)}:
        words = re.findall(r"[a-zа-я]+", variant)
        stems = tuple(s.replace("ё", "е") for s in _STEMS)
        if any(word.startswith(stems) for word in words):
            return True
        # Буквы через разделители: «х у й», «п.и.з.д».
        glued = re.sub(r"[^a-zа-я]", "", variant)
        if len(words) > 1 and any(s in glued for s in ("хуй", "пизд", "бляд", "ебат", "fuck", "shit")) \
                and any(len(w) <= 2 for w in words):
            return True
    return False


def _now():
    return shop.utcnow()


def _used_today(conn, season_id: int, account_id: int, day: str) -> int:
    return int(conn.execute(
        "SELECT COUNT(*) FROM v4_map_places WHERE season_id=? AND account_id=? AND kind='kid' AND day=?",
        (season_id, account_id, day)).fetchone()[0])


def _season(conn, season_id: int):
    return conn.execute("SELECT * FROM v4_seasons WHERE id=?", (season_id,)).fetchone()


def _row(conn, place_id: int, season_id: int):
    row = conn.execute("SELECT * FROM v4_map_places WHERE id=? AND season_id=? AND deleted_at IS NULL",
                       (place_id, season_id)).fetchone()
    if not row:
        raise CaseError("Такой точки нет.", 404)
    return row


def place_view(row, *, viewer: int, staff: bool, author_name: str | None = None) -> dict:
    mine = int(row["account_id"]) == viewer
    data = {
        "id": int(row["id"]), "kind": row["kind"], "title": row["title"], "icon": row["icon"],
        "coordinates": [row["lon"], row["lat"]], "state": row["state"], "mine": mine,
        "approved": row["state"] == "approved" and row["kind"] == "kid",
    }
    if row["kind"] == "staff":
        data["category"] = row["category"]
        data["note"] = row["note"]
    if row["state"] == "rejected" and mine:
        data["reason"] = REASONS.get(row["reject_reason"], "")
    if staff and row["kind"] == "kid":
        data["author"] = author_name
    return data


def view(conn, account_id: int, season_id: int) -> dict:
    """Что видит человек: свои точки, одобренные всеми и (вожатый) точки вожатых и очередь."""
    season = _season(conn, season_id)
    staff = bool(cases.can_manage(conn, account_id, season_id))
    now = _now()
    day = shop.shop_day(season, now)
    rows = conn.execute(
        """SELECT p.*, a.display_name AS author_name FROM v4_map_places p
           JOIN v4_accounts a ON a.id = p.account_id
           WHERE p.season_id=? AND p.deleted_at IS NULL ORDER BY p.id""", (season_id,)).fetchall()
    places = []
    for row in rows:
        mine = int(row["account_id"]) == account_id
        if staff or mine or row["state"] == "approved":
            places.append(place_view(row, viewer=account_id, staff=staff, author_name=row["author_name"]))
    member = conn.execute("SELECT status FROM v4_season_memberships WHERE season_id=? AND account_id=?",
                          (season_id, account_id)).fetchone()
    quota = None
    if member and member["status"] == "active":
        used = _used_today(conn, season_id, account_id, day)
        quota = {"used": used, "limit": DAILY_LIMIT, "left": max(0, DAILY_LIMIT - used)}
    return {"season_id": season_id, "places": places, "quota": quota, "can_moderate": staff,
            "pending": sum(1 for p in places if p["state"] == "pending") if staff else 0,
            "icons": list(ICONS), "categories": CATEGORIES, "reasons": {k: v for k, v in REASONS.items()}}


def _check_position(lon: float, lat: float, accuracy_m: float) -> None:
    if accuracy_m is None or accuracy_m > campus.MAX_ACCURACY_M:
        raise CaseError("Нужна точная позиция: выйдите под открытое небо и попробуйте ещё раз.")
    if not campus.inside_campus(lon, lat):
        raise CaseError("Точку можно поставить только на территории кампуса.")


def create(conn, actor: int, season_id: int, *, lon, lat, accuracy_m, title, icon, share: bool) -> dict:
    season = authorize(conn, actor, season_id, write=True)
    if icon not in ICONS:
        raise CaseError("Такой иконки нет.")
    title = clean_title(title)
    _check_position(lon, lat, accuracy_m)
    now = _now()
    day = shop.shop_day(season, now)
    if _used_today(conn, season_id, actor, day) >= DAILY_LIMIT:
        raise CaseError(f"Сегодня уже {DAILY_LIMIT} точки. Завтра можно снова.", 409)
    cursor = conn.execute(
        """INSERT INTO v4_map_places(season_id, account_id, kind, title, icon, lon, lat, state, day, created_at)
           VALUES (?,?, 'kid', ?,?,?,?,?,?,?)""",
        (season_id, actor, title, icon, lon, lat, "pending" if share else "private", day, rooms.iso(now)))
    return place_view(_row(conn, cursor.lastrowid, season_id), viewer=actor, staff=False)


def _own(conn, actor: int, season_id: int, place_id: int):
    authorize(conn, actor, season_id, write=True)
    row = _row(conn, place_id, season_id)
    if int(row["account_id"]) != actor or row["kind"] != "kid":
        raise CaseError("Это не ваша точка.", 403)
    return row


def share(conn, actor: int, season_id: int, place_id: int) -> dict:
    row = _own(conn, actor, season_id, place_id)
    if row["state"] not in ("private", "rejected"):
        raise CaseError("Эту точку уже нельзя предложить.", 409)
    conn.execute("UPDATE v4_map_places SET state='pending', reject_reason=NULL WHERE id=?", (place_id,))
    return place_view(_row(conn, place_id, season_id), viewer=actor, staff=False)


def withdraw(conn, actor: int, season_id: int, place_id: int) -> dict:
    row = _own(conn, actor, season_id, place_id)
    if row["state"] != "pending":
        raise CaseError("Точка не ждёт вожатого.", 409)
    conn.execute("UPDATE v4_map_places SET state='private' WHERE id=?", (place_id,))
    return place_view(_row(conn, place_id, season_id), viewer=actor, staff=False)


def rename(conn, actor: int, season_id: int, place_id: int, title: str) -> dict:
    row = _own(conn, actor, season_id, place_id)
    if row["state"] not in ("private", "rejected"):
        raise CaseError("Сначала отзовите точку: ждущую и одобренную переименовать нельзя.", 409)
    conn.execute("UPDATE v4_map_places SET title=? WHERE id=?", (clean_title(title), place_id))
    return place_view(_row(conn, place_id, season_id), viewer=actor, staff=False)


def remove(conn, actor: int, season_id: int, place_id: int) -> dict:
    row = _own(conn, actor, season_id, place_id)
    conn.execute("UPDATE v4_map_places SET deleted_at=? WHERE id=?", (rooms.iso(_now()), place_id))
    return {"id": int(row["id"]), "deleted": True}


# --- вожатый --------------------------------------------------------------------------

def _audit(conn, actor, season_id, action, place_id, after):
    conn.execute(
        """INSERT INTO v4_audit_log(actor_account_id, season_id, action, entity_type, entity_id, after_json)
           VALUES (?, ?, ?, 'map_place', ?, ?)""", (actor, season_id, action, str(place_id), encoded(after)))


def approve(conn, actor: int, season_id: int, place_id: int, title: str | None) -> dict:
    authorize(conn, actor, season_id, manage=True, write=True)
    row = _row(conn, place_id, season_id)
    if row["kind"] != "kid" or row["state"] != "pending":
        raise CaseError("Эта точка не ждёт решения.", 409)
    new_title = clean_title(title) if title else row["title"]
    conn.execute("UPDATE v4_map_places SET state='approved', title=?, reviewed_by_account_id=?, reviewed_at=? WHERE id=?",
                 (new_title, actor, rooms.iso(_now()), place_id))
    _audit(conn, actor, season_id, "map.place.approve", place_id, {"title": new_title})
    return place_view(_row(conn, place_id, season_id), viewer=actor, staff=True)


def reject(conn, actor: int, season_id: int, place_id: int, reason: str) -> dict:
    authorize(conn, actor, season_id, manage=True, write=True)
    row = _row(conn, place_id, season_id)
    if row["kind"] != "kid" or row["state"] not in ("pending", "approved"):
        raise CaseError("Эту точку нельзя отклонить.", 409)
    if reason not in REASONS:
        raise CaseError("Выберите причину из списка.")
    conn.execute("UPDATE v4_map_places SET state='rejected', reject_reason=?, reviewed_by_account_id=?, reviewed_at=? WHERE id=?",
                 (reason, actor, rooms.iso(_now()), place_id))
    _audit(conn, actor, season_id, "map.place.reject", place_id, {"reason": reason})
    return place_view(_row(conn, place_id, season_id), viewer=actor, staff=True)


def create_staff(conn, actor: int, season_id: int, *, lon, lat, accuracy_m, title, icon, category, note) -> dict:
    authorize(conn, actor, season_id, manage=True, write=True)
    if category not in CATEGORIES:
        raise CaseError("Такой категории нет.")
    title = clean_title(title, 40)
    note = " ".join((note or "").split())[:NOTE_MAX] or None
    if icon not in ICONS:
        raise CaseError("Такой иконки нет.")
    _check_position(lon, lat, accuracy_m)
    now = _now()
    cursor = conn.execute(
        """INSERT INTO v4_map_places(season_id, account_id, kind, title, icon, category, note, lon, lat, state, day, created_at)
           VALUES (?,?, 'staff', ?,?,?,?,?,?, 'staff', ?,?)""",
        (season_id, actor, title, icon, category, note, lon, lat, shop.shop_day(_season(conn, season_id), now), rooms.iso(now)))
    _audit(conn, actor, season_id, "map.place.staff_add", cursor.lastrowid, {"title": title, "category": category})
    return place_view(_row(conn, cursor.lastrowid, season_id), viewer=actor, staff=True)


def set_open(conn, actor: int, season_id: int, place_id: int, opened: bool) -> dict:
    authorize(conn, actor, season_id, manage=True, write=True)
    row = _row(conn, place_id, season_id)
    if row["kind"] != "staff":
        raise CaseError("Это точка участника.", 409)
    conn.execute("UPDATE v4_map_places SET state=? WHERE id=?", ("approved" if opened else "staff", place_id))
    _audit(conn, actor, season_id, "map.place.open" if opened else "map.place.close", place_id, {})
    return place_view(_row(conn, place_id, season_id), viewer=actor, staff=True)


def remove_staff(conn, actor: int, season_id: int, place_id: int) -> dict:
    authorize(conn, actor, season_id, manage=True, write=True)
    _row(conn, place_id, season_id)
    conn.execute("UPDATE v4_map_places SET deleted_at=? WHERE id=?", (rooms.iso(_now()), place_id))
    _audit(conn, actor, season_id, "map.place.remove", place_id, {})
    return {"id": place_id, "deleted": True}

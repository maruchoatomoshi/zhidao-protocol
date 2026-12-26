"""Season enrollment. Recheck the reviewed plan inside a single write transaction."""
import csv
import hashlib
import io
import json
import re
import secrets
from contextlib import closing
from typing import Literal

from fastapi import Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from .auth import provision_local_account, utc_text
from .passphrase import PIN_LENGTH, passphrase, pin
from .db import connect_database, immediate_transaction
from .security import normalize_local_username


class Enrollment(BaseModel):
    model_config = ConfigDict(extra="forbid")
    season: int = Field(gt=0)
    mode: Literal["create", "import", "assign"]
    name: str = Field(default="", max_length=100)
    login: str = Field(default="", max_length=64)
    group: str = Field(default="", max_length=64)
    account: int | None = Field(default=None, gt=0)
    accounts: list[int] = Field(default=[], max_length=50)  # распределить сразу нескольких
    staff: bool = False
    sheet: str = Field(default="", max_length=32000)
    review: str | None = Field(default=None, min_length=64, max_length=64)
    surname_first: bool = False   # список вида «Иванов Саша Петрович»


def require(condition, message, status=400):
    if not condition:
        raise HTTPException(status, message)


def rows(data):
    if data.mode == "assign":
        people = data.accounts or [data.account]
        require(len(set(people)) == len(people), "Один участник выбран дважды.")
        require(len(people) == 1 or not data.staff, "Вожатых назначают по одному.")
        return [("", "", data.group)] * len(people)
    if data.mode != "import":
        return [(data.name, data.login, data.group)]
    require(not data.staff, "Через таблицу можно добавить только учеников.")
    text = data.sheet.lstrip("\ufeff").strip()
    require(text, "Вставьте список или выберите файл.")
    first = text.splitlines()[0]
    delim = "\t" if "\t" in first else ";" if ";" in first else ","
    try:
        items = [r for r in csv.reader(io.StringIO(text), delimiter=delim, strict=True)
                 if any(x.strip() for x in r)]
    except csv.Error:
        raise HTTPException(400, "Проверьте кавычки в таблице.") from None
    if items and [s.strip().lower() for s in items[0]] in (
            ["имя", "логин", "отряд"], ["name", "login", "group"]):
        items.pop(0)
    # Таблица «Имя;Логин;Отряд» — когда во второй колонке латинский логин. Иначе это просто имена.
    if not any(len(r) == 3 and re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9._-]*", r[1].strip()) for r in items):
        items = [(name, None, "") for name in (listed_name(line, data.surname_first)
                 for line in text.splitlines()) if name]
    require(1 <= len(items) <= 50, "За раз можно добавить от 1 до 50 учеников.")
    return items


HEADINGS = {"фио", "имя", "имя фамилия", "фамилия имя", "фамилия имя отчество", "фамилия и имя"}


def listed_name(line: str, surname_first: bool) -> str:
    """Строка списка → «Имя Фамилия»: без номера по порядку, дат и телефонов."""
    line = re.sub(r"^\s*(№\s*)?\d+\s*[.)]?(?=\s|[^\d\s])", " ", line)
    words = [w for w in re.split(r"[\s;,]+", line.strip().strip('"'))
             if any(c.isalpha() for c in w) and not any(c.isdigit() for c in w)]
    if " ".join(words).casefold() in HEADINGS:
        return ""
    if surname_first and len(words) > 1:
        words = [words[1], words[0]]       # отчество на пропуске не нужно
    return " ".join(words)


def clean(value):
    return " ".join(value.split())


def snapshot(db, season):
    groups = {}
    for g in db.execute("""SELECT g.id, g.name, g.status, g.capacity, count(m.id) AS size
            FROM v4_groups g LEFT JOIN v4_group_memberships m
              ON m.group_id=g.id AND m.left_at IS NULL
            WHERE g.season_id=? GROUP BY g.id ORDER BY g.name""", (season,)):
        key = clean(g["name"]).casefold()
        require(key not in groups, "Есть отряды с одинаковыми названиями. Уточните их названия.", 409)
        groups[key] = dict(g)
    accounts = db.execute("""SELECT a.id, a.display_name AS name, e.provider_subject AS login,
        s.status AS membership, m.group_id, m.membership_role, g.name AS squad,
        EXISTS (SELECT 1 FROM v4_role_assignments r WHERE r.account_id=a.id
          AND r.role_code='operator' AND r.revoked_at IS NULL
          AND (r.season_id IS NULL OR r.season_id=?)) AS operator
        FROM v4_accounts a LEFT JOIN v4_external_identities e
          ON e.account_id=a.id AND e.provider_code='local'
        LEFT JOIN v4_season_memberships s ON s.account_id=a.id AND s.season_id=?
        LEFT JOIN v4_group_memberships m ON m.season_membership_id=s.id AND m.left_at IS NULL
        LEFT JOIN v4_groups g ON g.id=m.group_id
        WHERE a.status='active' AND a.id NOT IN (SELECT account_id FROM v4_bot_accounts)
        ORDER BY a.display_name, a.id""", (season, season))
    return groups, [dict(a) for a in accounts]


def prepare(db, data, actor, skipped=None):
    # A request may have waited for another writer which revoked a grant.
    roles = {r[0] for r in db.execute("""SELECT role_code FROM v4_role_assignments r
        JOIN v4_accounts a ON a.id=r.account_id WHERE a.id=? AND a.status='active'
        AND r.season_id IS NULL AND r.revoked_at IS NULL""", (actor.account_id,))}
    require(roles & {"architect", "system_admin"}, "Нет доступа к составу сезона.", 403)
    season = db.execute("SELECT id,name,status FROM v4_seasons WHERE id=?", (data.season,)).fetchone()
    require(season and season["status"] in ("draft", "active"), "Сезон недоступен.", 409)
    groups, accounts = snapshot(db, data.season)
    taken = {r[0] for r in db.execute(
        "SELECT provider_subject FROM v4_external_identities WHERE provider_code='local'")}
    plan = []
    here = {same_person(a["name"]): a for a in accounts if a["membership"] is not None}
    listed = set()
    for n, row in enumerate(rows(data), 1):
        prefix = f"Запись {n}. "
        require(len(row) == 3, prefix + "Нужны имя, логин и отряд.")
        only_name = row[1] is None
        if only_name:                       # из списка имён: логин подбираем, отряд назначат потом
            name, login, group = clean(row[0]), "", ""
            person = same_person(name)
            require(person not in listed,
                    prefix + f"{name} повторяется. Если это тёзки, второго добавьте кнопкой «+ Новый».")
            listed.add(person)
            if person in here:
                if skipped is not None:
                    skipped.append(dict(name=name, login=here[person]["login"]))
                continue
            login = login_for(name, taken)
        else:
            name, login, group = map(clean, row)
            require(1 <= len(group) <= 64, prefix + "Укажите отряд до 64 символов.")
        g = groups.setdefault(group.casefold(), dict(id=None, name=group, status="active", capacity=None, size=0)) \
            if group else dict(id=None, name="", capacity=None, size=0, status="active")
        require(g["status"] == "active", prefix + "Отряд в архиве.")
        old = None
        if data.mode == "assign":
            wanted = data.accounts[n - 1] if data.accounts else data.account
            found = [a for a in accounts if a["id"] == wanted]
            require(len(found) == 1, "Аккаунт недоступен или состоит в нескольких отрядах.", 409)
            old = found[0]
            name, login = old["name"], old["login"]
            require(old["membership"] in (None, "invited", "active"), "Участие в сезоне завершено.")
            require(old["membership_role"] != "leader", "Старосту нельзя перевести этой формой.")
            require(data.staff or not (old["operator"] or old["membership_role"] == "operator"),
                    "Вожатого нельзя перевести в ученики этой формой.")
            require(not (g["id"] and old["group_id"] == g["id"] and
                         old["membership_role"] == ("operator" if data.staff else "member")
                         and old["membership"] == "active" and (not data.staff or old["operator"])),
                    "Назначение уже действует.", 409)
        else:
            require(1 <= len(name) <= 100, prefix + "Укажите имя до 100 символов.")
            try:
                login = normalize_local_username(login)
            except ValueError:
                raise HTTPException(400, prefix + "Логин от 3 до 64 знаков. Начните с латинской буквы или цифры, допустимы . _ -") from None
            require(login not in taken, prefix + "Логин занят или повторяется. Для существующего аккаунта выберите «Распределить».", 409)
            taken.add(login)
        grant = data.staff and not (old and old["operator"])
        require(not grant or "system_admin" in roles,
                "Выдать права вожатого может системный администратор.", 403)
        if not old or not g["id"] or old["group_id"] != g["id"]:
            g["size"] += 1
        require(not g["capacity"] or g["size"] <= g["capacity"], prefix + "В отряде нет свободных мест.", 409)
        plan.append(dict(name=name, login=login, group=g["name"], group_id=g["id"],
                         old=old, staff=data.staff, grant=grant))
    require(plan, "Все из этого списка уже добавлены.")
    body = json.dumps([actor.account_id, dict(season), plan], sort_keys=True).encode()
    return plan, hashlib.sha256(body).hexdigest()


def apply_plan(db, season, actor, plan):
    created = {}
    passwords = []
    now = utc_text()
    for item in plan:
        old, group = item["old"], item["group"]
        gid = item["group_id"] or created.get(group)
        if not gid and group:
            gid = db.execute("""INSERT INTO v4_groups(season_id,code,name,created_by_account_id)
                VALUES (?,?,?,?)""", (season, "team-"+secrets.token_hex(8), group, actor)).lastrowid
            created[group] = gid
        if not old:
            password = passphrase() if item["staff"] else pin()
            aid = provision_local_account(
                db, username=item["login"], password=password, display_name=item["name"],
                role_code="operator" if item["staff"] else "participant", season_id=season,
                actor_account_id=actor, password_min_length=12 if item["staff"] else PIN_LENGTH)["id"]
            passwords.append(dict(login=item["login"], password=password, name=item["name"], group=group))
        else:
            aid = old["id"]
            if item["grant"]:
                db.execute("""INSERT INTO v4_role_assignments(account_id,role_code,season_id,
                    granted_by_account_id,reason) VALUES (?,'operator',?,?,'season roster')""",
                           (aid, season, actor))
        db.execute("""INSERT INTO v4_season_memberships(season_id,account_id,status,joined_at)
            VALUES (?,?,'active',?) ON CONFLICT(season_id,account_id) DO UPDATE
            SET status='active',joined_at=coalesce(joined_at,excluded.joined_at)""", (season, aid, now))
        mid = db.execute("SELECT id FROM v4_season_memberships WHERE season_id=? AND account_id=?",
                         (season, aid)).fetchone()[0]
        if old and old["group_id"]:
            db.execute("""UPDATE v4_group_memberships SET left_at=?
                WHERE season_membership_id=? AND group_id=? AND left_at IS NULL""", (now, mid, old["group_id"]))
        role = "operator" if item["staff"] else "member"
        if gid:
            db.execute("""INSERT INTO v4_group_memberships(season_id,group_id,season_membership_id,membership_role)
                       VALUES (?,?,?,?)""", (season, gid, mid, role))
        db.execute("""INSERT INTO v4_audit_log(actor_account_id,season_id,action,entity_type,entity_id,after_json)
            VALUES (?,?,'season.enrolled','account',?,?)""",
                   (actor, season, str(aid), json.dumps(dict(group_id=gid, role=role,
                    granted_operator=item["grant"], previous_group=old and old["group_id"]))))
    return passwords


# «Добавить ребёнка»: списка заранее нет, дети пишут по одному — вводится только имя.
TRANSLIT = dict(zip("абвгдеёжзийклмнопрстуфхцчшщъыьэюя",
                    ("a", "b", "v", "g", "d", "e", "e", "zh", "z", "i", "y", "k", "l", "m", "n", "o", "p", "r", "s",
                     "t", "u", "f", "h", "ts", "ch", "sh", "sch", "", "y", "", "e", "yu", "ya")))


class NewKid(BaseModel):
    model_config = ConfigDict(extra="forbid")
    name: str = Field(min_length=1, max_length=100)
    again: bool = False          # тёзка: добавить, хотя такое имя уже есть


def login_for(name: str, taken: set[str]) -> str:
    """Короткий логин из имени: «Саша Иванов» → sasha.i."""
    words = ["".join(c for c in "".join(TRANSLIT.get(c, c) for c in word) if c.isascii() and c.isalnum())
             for word in name.lower().split()]
    words = [w[:30] for w in words if w] or ["kid"]
    first, rest = words[0], words[1] if len(words) > 1 else ""
    base = f"{first}.{rest[0]}" if rest else first
    if len(base) < 3:
        base = f"kid.{base}"
    candidates = [base] + [f"{first}.{rest[:size]}" for size in range(2, len(rest) + 1)]
    for login in candidates:
        if len(login) >= 3 and login not in taken:
            return login
    number = 2
    while f"{base}{number}" in taken:
        number += 1
    return f"{base}{number}"


def same_person(name: str) -> tuple:
    """«Саша Иванов» и «иванов  саша» — один человек; ё равна е."""
    return tuple(sorted(name.casefold().replace("ё", "е").split()))


def add_kid(db, season_id: int, actor: int, data: NewKid) -> dict:
    season = db.execute("SELECT status FROM v4_seasons WHERE id=?", (season_id,)).fetchone()
    require(season and season["status"] in ("draft", "active"), "Сезон недоступен.")
    name = clean(data.name)
    require(any(c.isalpha() for c in name), "Напишите имя участника.")
    if not data.again:
        known = db.execute("""SELECT a.display_name, e.provider_subject AS login FROM v4_season_memberships m
            JOIN v4_accounts a ON a.id=m.account_id LEFT JOIN v4_external_identities e
              ON e.account_id=a.id AND e.provider_code='local' WHERE m.season_id=?""", (season_id,))
        for row in known:
            require(same_person(row["display_name"]) != same_person(name),
                    f"{row['display_name']} уже в списке, логин {row['login']}. Нужен новый пароль — выдайте в списке ниже.", 409)
    taken = {r[0] for r in db.execute(
        "SELECT provider_subject FROM v4_external_identities WHERE provider_code='local'")}
    login, password = login_for(name, taken), pin()
    aid = provision_local_account(db, username=login, password=password, display_name=name,
                                  role_code="participant", season_id=season_id, actor_account_id=actor,
                                  password_min_length=PIN_LENGTH)["id"]
    db.execute("""INSERT INTO v4_season_memberships(season_id,account_id,status,joined_at)
        VALUES (?,?,'active',?)""", (season_id, aid, utc_text()))
    db.execute("""INSERT INTO v4_audit_log(actor_account_id,season_id,action,entity_type,entity_id,after_json)
        VALUES (?,?,'season.enrolled','account',?,?)""",
               (actor, season_id, str(aid), json.dumps(dict(role="member", quick=True))))
    return {"account_id": aid, "name": name, "login": login, "password": password}


def register_roster(app, reader, writer):
    @app.post("/api/v4/seasons/{season_id}/participants")
    def participant(season_id: int, data: NewKid, principal=Depends(writer)):
        with closing(connect_database(app.state.db_path)) as db, immediate_transaction(db):
            return add_kid(db, season_id, principal.account_id, data)

    @app.get("/api/v4/admin/roster/{season}")
    def roster(season: int, principal=Depends(reader)):
        with closing(connect_database(app.state.db_path)) as db:
            groups, accounts = snapshot(db, season)
            return {"groups": [g for g in groups.values() if g["status"] == "active"],
                    "accounts": accounts}

    @app.post("/api/v4/admin/roster")
    def enroll(data: Enrollment, principal=Depends(writer)):
        with closing(connect_database(app.state.db_path)) as db, immediate_transaction(db):
            skipped = []
            plan, review = prepare(db, data, principal, skipped)
            if data.review is None:
                return {"plan": plan, "review": review, "skipped": skipped}
            require(data.review == review, "Данные изменились. Проверьте список ещё раз.", 409)
            passwords = apply_plan(db, data.season, principal.account_id, plan)
            return {"count": len(plan), "passwords": passwords}

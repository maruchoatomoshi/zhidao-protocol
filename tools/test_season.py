"""Тестовый сезон для живой проверки: один-два человека играют по-настоящему, не трогая боевой сезон.

Три шага (каждый без --apply только показывает план):

  python -m tools.test_season create --db /var/lib/zhidao-v4/zhidao.db \
      --people maria:Мария --apply
  python -m tools.test_season status --db ...
  python -m tools.test_season close  --db ... --apply

create: заводит сезон-полигон (код hainan-test), даты — «вчера + 16 дней», чтобы кампания
уже шла; заводит учётки с случайными паролями, включает их в сезон и переводит его в active.
Логины и пароли пишет в файл (права 600) и печатает путь.
close: переводит сезон в closed. Данные остаются (смотреть итоги), но сезон больше не «активный»:
вожатые снова попадают в боевой сезон.

ВАЖНО: пока тестовый сезон active и новее боевого, вожатые и Архитектор без членства попадают в НЕГО
(так выбирается «текущий сезон», см. campus.active_season_id). Не держите его активным дольше теста.
Скрипт отказывается работать с кодом hainan-v4. Запись — короткие ручные транзакции, как provision.py.
"""
from __future__ import annotations

import argparse
import csv
import os
import sys
from datetime import datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo

from zhidao_v4 import season_roster
from zhidao_v4.auth import ProvisioningError, provision_local_account, utc_text
from zhidao_v4.cases import encoded
from zhidao_v4.db import connect_database, immediate_transaction
from zhidao_v4.provision import generate_password
from zhidao_v4.seasons import create_draft_season

FORBIDDEN = {"hainan-v4"}
DAYS = 16


def admin_id(conn) -> int:
    row = conn.execute(
        """SELECT a.id FROM v4_accounts a JOIN v4_role_assignments r ON r.account_id = a.id
           WHERE r.role_code = 'system_admin' AND r.season_id IS NULL AND r.revoked_at IS NULL
             AND a.status = 'active' LIMIT 1""").fetchone()
    if row is None:
        raise SystemExit("Нет активного system_admin — нечем подписать создание.")
    return int(row["id"])


def parse_people(items: list[str]) -> list[tuple[str, str]]:
    people = []
    for item in items:
        login, _, name = item.partition(":")
        if not login.strip():
            raise SystemExit(f"Пустой логин в {item!r}. Формат: логин:Имя")
        people.append((login.strip(), name.strip() or login.strip()))
    return people


def cmd_create(args) -> int:
    code = args.code
    if code in FORBIDDEN:
        raise SystemExit(f"Отказ: {code!r} — боевой сезон.")
    people = parse_people(args.people)
    zone = ZoneInfo("Asia/Shanghai")
    start = (datetime.now(zone).date() - timedelta(days=1)) if not args.start else datetime.fromisoformat(args.start).date()
    end = start + timedelta(days=DAYS - 1)
    conn = connect_database(args.db)
    try:
        with immediate_transaction(conn):
            actor = admin_id(conn)
            season = conn.execute("SELECT * FROM v4_seasons WHERE code=?", (code,)).fetchone()
            print(f"Сезон {code}: " + (f"уже есть (#{season['id']}, {season['status']})" if season else
                  f"будет создан, {start} — {end}, часовой пояс Asia/Shanghai"))
            others = conn.execute("SELECT code, status FROM v4_seasons WHERE status='active' AND code<>?", (code,)).fetchall()
            for o in others:
                print(f"  ВНИМАНИЕ: активен сезон {o['code']} — пока тестовый активен, вожатые без членства попадут в тестовый.")
            print("Люди: " + ", ".join(f"{l} ({n})" for l, n in people))
            if not args.apply:
                print("Это план (--apply не передан). Ничего не записано.")
                return 0
            if season is None:
                create_draft_season(conn, actor_account_id=actor, idempotency_key=f"test-season-{code}",
                                    code=code, name="Тестовый сезон", starts_on=start, ends_on=end,
                                    timezone="Asia/Shanghai", theme_key=None)
            rows, ids = [], []
            for login, name in people:
                password = generate_password(args.password_length)
                try:
                    account = provision_local_account(conn, username=login, password=password, display_name=name,
                                                      role_code="participant", actor_account_id=actor)
                except ProvisioningError as exc:
                    print(f"  {login}: логин занят ({exc}) — не трогаю, пароль прежний")
                    existing = conn.execute("SELECT account_id FROM v4_external_identities WHERE provider_code='local' AND provider_subject=?",
                                            (login.lower(),)).fetchone()
                    if existing:
                        ids.append(int(existing["account_id"]))
                    continue
                ids.append(int(account["id"]))
                rows.append({"username": login.lower(), "password": password, "display_name": name})
            season_roster.configure(conn, season_code=code, actor_id=actor, account_ids=ids, activate=True, apply=True)
            if rows:
                out = Path(args.credentials_out)
                with out.open("w", newline="", encoding="utf-8") as handle:
                    writer = csv.DictWriter(handle, fieldnames=["username", "password", "display_name"])
                    writer.writeheader()
                    writer.writerows(rows)
                os.chmod(out, 0o600)
                print(f"Логины и пароли: {out.resolve()} (права 600). Передайте и удалите файл.")
            print("Готово: сезон active, участники включены.")
    finally:
        conn.close()
    return 0


def cmd_status(args) -> int:
    conn = connect_database(args.db)
    try:
        for s in conn.execute("SELECT id, code, status, starts_on, ends_on FROM v4_seasons ORDER BY id"):
            n = conn.execute("SELECT COUNT(*) FROM v4_season_memberships WHERE season_id=? AND status='active'", (s["id"],)).fetchone()[0]
            print(f"#{s['id']} {s['code']:<14} {s['status']:<8} {s['starts_on']} — {s['ends_on']}  участников: {n}")
    finally:
        conn.close()
    return 0


def cmd_close(args) -> int:
    if args.code in FORBIDDEN:
        raise SystemExit(f"Отказ: {args.code!r} — боевой сезон.")
    conn = connect_database(args.db)
    try:
        with immediate_transaction(conn):
            season = conn.execute("SELECT * FROM v4_seasons WHERE code=?", (args.code,)).fetchone()
            if season is None or season["status"] != "active":
                raise SystemExit("Активного сезона с таким кодом нет.")
            print(f"Закрою сезон {args.code} (#{season['id']}). Данные останутся в базе.")
            if not args.apply:
                print("Это план (--apply не передан).")
                return 0
            now = utc_text()
            conn.execute("UPDATE v4_seasons SET status='closed', closed_at=?, updated_at=?, revision=revision+1 WHERE id=?",
                         (now, now, season["id"]))
            conn.execute("""INSERT INTO v4_audit_log(actor_account_id, season_id, action, entity_type, entity_id, after_json)
                            VALUES (?,?,'season.closed','season',?,?)""",
                         (admin_id(conn), season["id"], str(season["id"]), encoded({"by": "tools.test_season"})))
            print("Готово: сезон closed.")
    finally:
        conn.close()
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = parser.add_subparsers(dest="cmd", required=True)
    for name in ("create", "status", "close"):
        p = sub.add_parser(name)
        p.add_argument("--db", required=True)
        if name != "status":
            p.add_argument("--code", default="hainan-test")
            p.add_argument("--apply", action="store_true")
        if name == "create":
            p.add_argument("--people", nargs="+", required=True, help="логин:Имя, например maria:Мария")
            p.add_argument("--start", help="первый день кампании (по умолчанию вчера по Шанхаю)")
            p.add_argument("--password-length", type=int, default=12)
            p.add_argument("--credentials-out", default="test-season-credentials.csv")
    args = parser.parse_args()
    return {"create": cmd_create, "status": cmd_status, "close": cmd_close}[args.cmd](args)


if __name__ == "__main__":
    sys.exit(main())

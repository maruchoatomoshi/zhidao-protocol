"""Имя команды на пропуске: `python -m zhidao_v4.rename --db ...`.

Без `--name` показывает учётные записи команды с логинами и именами. С
`--username` и `--name` меняет отображаемое имя; логин, пароль, роли и
весь журнал остаются теми же. Пишет в базу напрямую одной короткой
транзакцией, как `zhidao_v4.passwd`.
"""
from __future__ import annotations

import argparse
import json

from .auth import utc_text
from .db import connect_database, immediate_transaction
from .security import normalize_local_username

STAFF = """SELECT e.provider_subject AS login, a.id, a.public_id, a.display_name,
    group_concat(DISTINCT r.role_code) AS roles
    FROM v4_accounts a
    JOIN v4_external_identities e ON e.account_id=a.id AND e.provider_code='local'
    JOIN v4_role_assignments r ON r.account_id=a.id AND r.revoked_at IS NULL
         AND r.role_code IN ('operator','architect','system_admin')
    GROUP BY a.id, e.provider_subject ORDER BY a.id"""


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="python -m zhidao_v4.rename",
                                     description="Show or change staff display names")
    parser.add_argument("--db", required=True, help="SQLite database path")
    parser.add_argument("--username", help="Local login of the account")
    parser.add_argument("--name", help="New display name")
    args = parser.parse_args(argv)
    if (args.username is None) != (args.name is None):
        raise SystemExit("Give both --username and --name, or neither to list the team")

    conn = connect_database(args.db)
    try:
        if args.username is None:
            for row in conn.execute(STAFF):
                print(f"{row['login']}\t{row['display_name']}\t{row['roles']}")
            return 0
        login = normalize_local_username(args.username)
        name = args.name.strip()
        if not 0 < len(name) <= 80:
            raise SystemExit("Name must be 1–80 characters")
        with immediate_transaction(conn):
            row = conn.execute(
                """SELECT a.id, a.public_id, a.display_name FROM v4_external_identities e
                   JOIN v4_accounts a ON a.id=e.account_id
                   WHERE e.provider_code='local' AND e.provider_subject=?""", (login,)).fetchone()
            if row is None:
                raise SystemExit(f"No local account with login {login!r}")
            conn.execute("UPDATE v4_accounts SET display_name=?, updated_at=? WHERE id=?",
                         (name, utc_text(), row["id"]))
            conn.execute(
                """INSERT INTO v4_audit_log(actor_account_id,action,entity_type,entity_id,metadata_json)
                   VALUES (?,'account.renamed','account',?,?)""",
                (row["id"], row["public_id"],
                 json.dumps({"from": row["display_name"], "to": name}, ensure_ascii=False)))
        print(f"{login}: {row['display_name']} → {name}")
    finally:
        conn.close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

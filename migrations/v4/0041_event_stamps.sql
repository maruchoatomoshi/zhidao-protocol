-- Печати вожатого в «Паспорте путешественника»: прилёт, первый разговор, экскурсия, покупка.
-- Открывают обложки пропуска; звёзд и REP не дают.
CREATE TABLE v4_event_stamps (
    season_id INTEGER NOT NULL REFERENCES v4_seasons(id) ON DELETE CASCADE,
    account_id INTEGER NOT NULL REFERENCES v4_accounts(id) ON DELETE CASCADE,
    code TEXT NOT NULL CHECK (code IN ('arrival','talk','visit','buy')),
    day TEXT NOT NULL,
    granted_by_account_id INTEGER NOT NULL REFERENCES v4_accounts(id) ON DELETE RESTRICT,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
    PRIMARY KEY (season_id, account_id, code)
) WITHOUT ROWID;

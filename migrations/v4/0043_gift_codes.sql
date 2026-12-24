-- Подарочный код вожатого: объявляется вслух, звёзды получают первые успевшие.
CREATE TABLE v4_gift_codes (
    id INTEGER PRIMARY KEY,
    season_id INTEGER NOT NULL REFERENCES v4_seasons(id) ON DELETE CASCADE,
    code TEXT NOT NULL CHECK (length(code) BETWEEN 3 AND 20),
    reward INTEGER NOT NULL CHECK (reward BETWEEN 1 AND 50),
    places INTEGER NOT NULL CHECK (places BETWEEN 1 AND 200),
    expires_at TEXT NOT NULL,
    stopped_at TEXT,
    created_by_account_id INTEGER NOT NULL REFERENCES v4_accounts(id) ON DELETE RESTRICT,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX v4_gift_codes_season ON v4_gift_codes(season_id, id);
CREATE TABLE v4_gift_claims (
    code_id INTEGER NOT NULL REFERENCES v4_gift_codes(id) ON DELETE CASCADE,
    account_id INTEGER NOT NULL REFERENCES v4_accounts(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
    PRIMARY KEY (code_id, account_id)
) WITHOUT ROWID;

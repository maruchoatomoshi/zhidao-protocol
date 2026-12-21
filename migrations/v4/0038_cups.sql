-- Кубки витрины «Награды»: только коллекция, без звёзд и REP. Раз полученный кубок не отбирается.
CREATE TABLE v4_cups (
    season_id INTEGER NOT NULL REFERENCES v4_seasons(id) ON DELETE CASCADE,
    account_id INTEGER NOT NULL REFERENCES v4_accounts(id) ON DELETE CASCADE,
    code TEXT NOT NULL,
    earned_at TEXT NOT NULL,
    PRIMARY KEY (season_id, account_id, code)
) WITHOUT ROWID;

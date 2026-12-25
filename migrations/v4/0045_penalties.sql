-- Штрафы вожатых. Здесь то, что нужно для дневного предела и отмены; само
-- списание идёт в журнал экономики (penalty.apply / penalty.refund).
-- stars_taken и rep_taken — сколько снято на самом деле, ровно это и вернётся.
CREATE TABLE v4_penalties (
    id INTEGER PRIMARY KEY,
    season_id INTEGER NOT NULL,
    account_id INTEGER NOT NULL,
    actor_account_id INTEGER NOT NULL REFERENCES v4_accounts(id),
    level TEXT NOT NULL CHECK (level IN ('warning', 'minor', 'regime', 'serious')),
    reason TEXT NOT NULL CHECK (length(reason) BETWEEN 3 AND 200),
    stars_taken INTEGER NOT NULL CHECK (stars_taken >= 0),
    rep_taken INTEGER NOT NULL CHECK (rep_taken >= 0),
    day TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    cancelled_at TEXT,
    cancelled_by INTEGER REFERENCES v4_accounts(id),
    FOREIGN KEY (season_id, account_id)
        REFERENCES v4_season_memberships(season_id, account_id) ON DELETE RESTRICT
);
CREATE INDEX v4_penalties_by_child ON v4_penalties(season_id, account_id, day);

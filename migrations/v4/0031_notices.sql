CREATE TABLE v4_notices (
    id INTEGER PRIMARY KEY,
    season_id INTEGER NOT NULL REFERENCES v4_seasons(id),
    author_id INTEGER NOT NULL REFERENCES v4_accounts(id),
    request_key TEXT NOT NULL,
    fingerprint TEXT NOT NULL,
    audience TEXT NOT NULL,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    via_max INTEGER NOT NULL CHECK(via_max IN (0,1)),
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
    UNIQUE(author_id,request_key)
);
CREATE INDEX v4_notices_history ON v4_notices(season_id,id);
CREATE TABLE v4_notice_recipients (
    notice_id INTEGER NOT NULL REFERENCES v4_notices(id),
    account_id INTEGER NOT NULL REFERENCES v4_accounts(id),
    read_at TEXT,
    binding TEXT,
    delivery TEXT NOT NULL CHECK(delivery IN ('app','unlinked','queued','sending','sent','failed','unknown','skipped')),
    PRIMARY KEY(notice_id,account_id)
);
CREATE INDEX v4_notice_inbox ON v4_notice_recipients(account_id,notice_id);

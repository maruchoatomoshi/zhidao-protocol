-- Запись на стирку: время и число мест задаёт вожатый, участник занимает одно место.
CREATE TABLE v4_laundry_slots (
    id INTEGER PRIMARY KEY,
    season_id INTEGER NOT NULL REFERENCES v4_seasons(id) ON DELETE CASCADE,
    day TEXT NOT NULL CHECK (day GLOB '????-??-??'),
    starts TEXT NOT NULL CHECK (starts GLOB '??:??'),
    places INTEGER NOT NULL CHECK (places BETWEEN 1 AND 20),
    created_by_account_id INTEGER NOT NULL REFERENCES v4_accounts(id) ON DELETE RESTRICT,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
    UNIQUE (season_id, day, starts)
);
CREATE TABLE v4_laundry_bookings (
    slot_id INTEGER NOT NULL REFERENCES v4_laundry_slots(id) ON DELETE CASCADE,
    account_id INTEGER NOT NULL REFERENCES v4_accounts(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
    PRIMARY KEY (slot_id, account_id)
) WITHOUT ROWID;

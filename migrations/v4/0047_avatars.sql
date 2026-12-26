-- Своя аватарка: один маленький квадратный JPEG на человека. Лежит в базе,
-- чтобы попадать в обычную резервную копию.
CREATE TABLE v4_avatars (
    account_id INTEGER PRIMARY KEY REFERENCES v4_accounts(id) ON DELETE CASCADE,
    image BLOB NOT NULL CHECK (length(image) <= 153600),
    hash TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

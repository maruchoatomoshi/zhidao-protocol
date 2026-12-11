-- Свои точки на карте и карта вожатых.
--
-- Ребёнок ставит точку там, где стоит, и называет её сам (коротко, иконка из набора).
-- state: private — видит только автор; pending — предложена всем и ждёт вожатого;
-- approved — одобрена, видна всем (автор детям не показывается); rejected — отклонена
-- с причиной из готового списка. Точки вожатых (kind='staff') — state 'staff'
-- (видит только персонал) или 'approved' (вожатый открыл детям).
-- Дневной лимит считается по строкам с этим днём; удаление мягкое, чтобы
-- «поставил и удалил» не возвращало лимит.
CREATE TABLE v4_map_places (
    id INTEGER PRIMARY KEY,
    season_id INTEGER NOT NULL,
    account_id INTEGER NOT NULL,
    kind TEXT NOT NULL CHECK (kind IN ('kid', 'staff')),
    title TEXT NOT NULL CHECK (length(title) BETWEEN 2 AND 40),
    icon TEXT NOT NULL CHECK (length(icon) BETWEEN 1 AND 8),
    category TEXT CHECK (category IS NULL OR category IN ('food', 'sight', 'shop')),
    note TEXT CHECK (note IS NULL OR length(note) <= 200),
    lon REAL NOT NULL,
    lat REAL NOT NULL,
    state TEXT NOT NULL CHECK (state IN ('private', 'pending', 'approved', 'rejected', 'staff')),
    reject_reason TEXT,
    reviewed_by_account_id INTEGER,
    reviewed_at TEXT,
    day TEXT NOT NULL,
    created_at TEXT NOT NULL,
    deleted_at TEXT,
    FOREIGN KEY (season_id) REFERENCES v4_seasons(id) ON DELETE RESTRICT,
    FOREIGN KEY (account_id) REFERENCES v4_accounts(id) ON DELETE RESTRICT,
    FOREIGN KEY (reviewed_by_account_id) REFERENCES v4_accounts(id) ON DELETE RESTRICT
);

CREATE INDEX v4_map_places_season_idx ON v4_map_places(season_id, state);
CREATE INDEX v4_map_places_author_idx ON v4_map_places(season_id, account_id, day);

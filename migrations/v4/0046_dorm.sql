-- Кто в какой комнате живёт. Комната — это просто номер: отдельного списка
-- комнат нет, пустая комната исчезает сама. Одна запись на человека в поездке.
CREATE TABLE v4_dorm_places (
    season_id INTEGER NOT NULL,
    account_id INTEGER NOT NULL,
    room TEXT NOT NULL CHECK (length(room) BETWEEN 1 AND 12),
    placed_by_account_id INTEGER NOT NULL REFERENCES v4_accounts(id),
    placed_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    PRIMARY KEY (season_id, account_id),
    FOREIGN KEY (season_id, account_id)
        REFERENCES v4_season_memberships(season_id, account_id) ON DELETE CASCADE
);
CREATE INDEX v4_dorm_places_by_room ON v4_dorm_places(season_id, room);

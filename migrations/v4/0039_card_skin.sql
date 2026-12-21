-- Надетая карточка участника. Отдельная таблица: у v4_cosmetics_equipped набор слотов зашит в CHECK.
CREATE TABLE v4_card_worn (
    season_id INTEGER NOT NULL,
    account_id INTEGER NOT NULL,
    item_code TEXT NOT NULL CHECK (length(item_code) BETWEEN 1 AND 40),
    PRIMARY KEY (season_id, account_id),
    FOREIGN KEY (season_id, account_id)
        REFERENCES v4_season_memberships(season_id, account_id) ON DELETE RESTRICT
);

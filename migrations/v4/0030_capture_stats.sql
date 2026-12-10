-- Личные счётчики Захвата за войну: сколько точек человек взял и сколько дуэлей выиграл.
-- Видит их только сам человек, на экране итогов войны; другим и в рейтинги они не отдаются.
CREATE TABLE v4_capture_stats (
    season_id INTEGER NOT NULL,
    war INTEGER NOT NULL CHECK (war >= 1),
    account_id INTEGER NOT NULL,
    takes INTEGER NOT NULL DEFAULT 0 CHECK (takes >= 0),
    duels_won INTEGER NOT NULL DEFAULT 0 CHECK (duels_won >= 0),
    PRIMARY KEY (season_id, war, account_id),
    FOREIGN KEY (season_id, account_id)
        REFERENCES v4_season_memberships(season_id, account_id) ON DELETE RESTRICT
);

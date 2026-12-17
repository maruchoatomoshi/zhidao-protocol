-- PROJECT ZERO, ядро (черновик 2026-12-17): допуск и метка ребёнка, личные выборы, ключ-фраза,
-- итоги общих голосований и режим «режиссёра». Сюжетные тексты и правильные ответы лежат в
-- zhidao_v4/zero_scenario.json, а не в базе. Решение по голосу считается по допускам (ZERO_*.md).
CREATE TABLE v4_zero_players (
    season_id INTEGER NOT NULL,
    account_id INTEGER NOT NULL,
    faction TEXT NOT NULL CHECK (faction IN ('agent', 'engineer', 'netrunner', 'liaison', 'observer')),
    label INTEGER NOT NULL CHECK (label BETWEEN 1 AND 20),
    holder INTEGER NOT NULL CHECK (holder BETWEEN 0 AND 2),
    assigned_at TEXT NOT NULL,
    PRIMARY KEY (season_id, account_id),
    FOREIGN KEY (season_id) REFERENCES v4_seasons(id) ON DELETE RESTRICT
);

CREATE TABLE v4_zero_answers (
    season_id INTEGER NOT NULL,
    account_id INTEGER NOT NULL,
    event_code TEXT NOT NULL CHECK (length(event_code) BETWEEN 1 AND 40),
    option_code TEXT NOT NULL CHECK (length(option_code) BETWEEN 1 AND 40),
    answered_at TEXT NOT NULL,
    PRIMARY KEY (season_id, account_id, event_code),
    FOREIGN KEY (season_id) REFERENCES v4_seasons(id) ON DELETE RESTRICT
);

CREATE TABLE v4_zero_solved (
    season_id INTEGER NOT NULL,
    account_id INTEGER NOT NULL,
    puzzle_code TEXT NOT NULL CHECK (length(puzzle_code) BETWEEN 1 AND 40),
    solved_at TEXT NOT NULL,
    PRIMARY KEY (season_id, account_id, puzzle_code),
    FOREIGN KEY (season_id) REFERENCES v4_seasons(id) ON DELETE RESTRICT
);

-- Итог общего голосования записывается один раз и больше не меняется.
CREATE TABLE v4_zero_results (
    season_id INTEGER NOT NULL,
    event_code TEXT NOT NULL CHECK (length(event_code) BETWEEN 1 AND 40),
    result TEXT NOT NULL CHECK (length(result) BETWEEN 1 AND 40),
    detail_json TEXT NOT NULL,
    resolved_at TEXT NOT NULL,
    PRIMARY KEY (season_id, event_code),
    FOREIGN KEY (season_id) REFERENCES v4_seasons(id) ON DELETE RESTRICT
);

-- Режиссёр: принудительный день кампании (пауза или перенос) и открытая подсказка к ключу.
CREATE TABLE v4_zero_season (
    season_id INTEGER PRIMARY KEY,
    forced_day INTEGER CHECK (forced_day IS NULL OR forced_day BETWEEN 0 AND 18),
    hints_open INTEGER NOT NULL DEFAULT 0 CHECK (hints_open IN (0, 1)),
    updated_at TEXT NOT NULL,
    FOREIGN KEY (season_id) REFERENCES v4_seasons(id) ON DELETE RESTRICT
);

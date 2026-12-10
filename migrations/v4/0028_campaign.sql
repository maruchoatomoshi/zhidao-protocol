-- Кампания поездки: Дома, Приказы штаба, серия (V4_CAMPAIGN.md).
-- Дом = строка v4_capture_factions; отдельной таблицы Домов нет.

-- Свидетельства действий, которых нет в других таблицах в удобном виде:
-- партия за столом доиграна (пишет rooms.save). Одна строка на комнату в день.
CREATE TABLE v4_campaign_events (
    season_id INTEGER NOT NULL,
    account_id INTEGER NOT NULL,
    day TEXT NOT NULL,
    kind TEXT NOT NULL,
    ref TEXT NOT NULL,
    created_at TEXT NOT NULL,
    PRIMARY KEY (season_id, account_id, day, kind, ref)
);

-- Три приказа человека на сезон-день.
CREATE TABLE v4_campaign_orders (
    season_id INTEGER NOT NULL,
    account_id INTEGER NOT NULL,
    day TEXT NOT NULL,
    slot INTEGER NOT NULL CHECK (slot BETWEEN 0 AND 2),
    kind TEXT NOT NULL,
    done_at TEXT,
    PRIMARY KEY (season_id, account_id, day, slot)
);

-- Подведённый день: награда за три приказа выдаётся один раз.
CREATE TABLE v4_campaign_days (
    season_id INTEGER NOT NULL,
    account_id INTEGER NOT NULL,
    day TEXT NOT NULL,
    complete INTEGER NOT NULL CHECK (complete IN (0, 1)),
    settled_at TEXT NOT NULL,
    PRIMARY KEY (season_id, account_id, day)
);

-- Отметки серии (3 дня, 7 дней) — один раз за сезон.
CREATE TABLE v4_campaign_milestones (
    season_id INTEGER NOT NULL,
    account_id INTEGER NOT NULL,
    days INTEGER NOT NULL,
    granted_at TEXT NOT NULL,
    PRIMARY KEY (season_id, account_id, days)
);

-- «День без приказов» (экскурсия на весь день): вожатый.
CREATE TABLE v4_campaign_skip_days (
    season_id INTEGER NOT NULL,
    day TEXT NOT NULL,
    actor_account_id INTEGER NOT NULL,
    created_at TEXT NOT NULL,
    PRIMARY KEY (season_id, day)
);

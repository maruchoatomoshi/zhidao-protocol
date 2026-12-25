-- Чипы: один обычный и один легендарный, который вставляется вместе с ним.
-- Что чип даёт, описано в assets/chips/chips.json; начисления идут в журнал
-- экономики операцией chip.bonus.
CREATE TABLE v4_chip_slots (
    season_id INTEGER NOT NULL,
    account_id INTEGER NOT NULL,
    slot TEXT NOT NULL CHECK (slot IN ('chip', 'legend')),
    item_code TEXT NOT NULL,
    changed_day TEXT NOT NULL,
    PRIMARY KEY (season_id, account_id, slot),
    FOREIGN KEY (season_id, account_id)
        REFERENCES v4_season_memberships(season_id, account_id) ON DELETE RESTRICT
);

-- Захват кампуса: вожатый сам задаёт окно боёв (расписание занятий станет
-- известно на месте). Строка действует с момента `since`: очки, набранные
-- раньше, считаются по прежнему окну и не пересчитываются. Пока строк нет,
-- действуют окна из capture.json.
CREATE TABLE v4_capture_windows (
    id INTEGER PRIMARY KEY,
    season_id INTEGER NOT NULL,
    since TEXT NOT NULL,
    starts TEXT NOT NULL CHECK (length(starts) = 5),
    ends TEXT NOT NULL CHECK (length(ends) = 5 AND ends > starts),
    updated_by_account_id INTEGER NOT NULL,
    FOREIGN KEY (season_id) REFERENCES v4_seasons(id) ON DELETE RESTRICT,
    FOREIGN KEY (updated_by_account_id) REFERENCES v4_accounts(id) ON DELETE RESTRICT
);

CREATE INDEX v4_capture_windows_season_idx ON v4_capture_windows(season_id, since);

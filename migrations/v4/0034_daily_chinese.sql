-- Only correct completions. No submitted answers, names or device information.
CREATE TABLE v4_daily_chinese (
    season_id INTEGER NOT NULL REFERENCES v4_seasons(id) ON DELETE CASCADE,
    account_id INTEGER NOT NULL REFERENCES v4_accounts(id) ON DELETE CASCADE,
    day TEXT NOT NULL,
    task INTEGER NOT NULL CHECK(task BETWEEN 0 AND 2),
    lesson INTEGER NOT NULL CHECK(lesson BETWEEN 0 AND 17),
    PRIMARY KEY (season_id, account_id, day, task)
) WITHOUT ROWID;

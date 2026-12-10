-- Финал поездки: аукцион Архитектора и Кубок поездки (V4_CAMPAIGN.md §3).

-- Закрытая ставка человека на лот. Звёзды замораживаются сразу (списываются
-- операцией auction.bid) и возвращаются, если ставку сняли или она не выиграла.
CREATE TABLE v4_auction_bids (
    season_id INTEGER NOT NULL,
    account_id INTEGER NOT NULL,
    lot_code TEXT NOT NULL,
    amount INTEGER NOT NULL CHECK (amount > 0),
    placed_at TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'held' CHECK (status IN ('held', 'won', 'refunded')),
    PRIMARY KEY (season_id, account_id, lot_code)
);

-- Итоги: одна строка на сезон. Её наличие и есть «аукцион закрыт» —
-- подведение итогов идемпотентно.
CREATE TABLE v4_auction_results (
    season_id INTEGER PRIMARY KEY,
    settled_at TEXT NOT NULL,
    closed_early_by INTEGER,
    results_json TEXT NOT NULL
);

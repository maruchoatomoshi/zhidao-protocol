CREATE TABLE v4_campaigns (
    id INTEGER PRIMARY KEY,
    season_id INTEGER NOT NULL REFERENCES v4_seasons(id),
    author_id INTEGER NOT NULL REFERENCES v4_accounts(id),
    request_key TEXT NOT NULL,
    kind TEXT NOT NULL CHECK(kind IN ('holiday','challenge','shop')),
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    starts TEXT NOT NULL,
    ends TEXT NOT NULL CHECK(ends > starts),
    state TEXT NOT NULL DEFAULT 'draft' CHECK(state IN ('draft','published','cancelled')),
    UNIQUE(author_id,request_key)
);
CREATE INDEX v4_campaign_window ON v4_campaigns(season_id,state,ends);

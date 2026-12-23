-- Permanent collectibles and consumables have independent slots from the original cabinet.
CREATE TABLE v4_street_items(
 season_id INTEGER NOT NULL, account_id INTEGER NOT NULL, code TEXT NOT NULL,
 qty INTEGER NOT NULL CHECK(qty>=0), worn TEXT, tint TEXT,
 PRIMARY KEY(season_id,account_id,code),
 UNIQUE(season_id,account_id,worn),
 FOREIGN KEY(season_id,account_id) REFERENCES v4_season_memberships(season_id,account_id)
);
CREATE TABLE v4_street_mail(
 id INTEGER PRIMARY KEY, season_id INTEGER NOT NULL, sender INTEGER NOT NULL,
 recipient INTEGER NOT NULL, code TEXT NOT NULL, gift TEXT, seen INTEGER NOT NULL DEFAULT 0,
 FOREIGN KEY(season_id,sender) REFERENCES v4_season_memberships(season_id,account_id),
 FOREIGN KEY(season_id,recipient) REFERENCES v4_season_memberships(season_id,account_id)
);
CREATE INDEX street_inbox ON v4_street_mail(season_id,recipient,seen);

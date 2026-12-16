-- Keep participation when transient rooms are cleared. No answers, roles or room codes.
-- Capture already uses local calendar days. Other sources carry UTC timestamps.
CREATE TABLE v4_game_participation (
    season_id INTEGER NOT NULL REFERENCES v4_seasons(id) ON DELETE CASCADE,
    account_id INTEGER NOT NULL REFERENCES v4_accounts(id) ON DELETE CASCADE,
    game TEXT NOT NULL,
    stamp TEXT NOT NULL,
    PRIMARY KEY (season_id, account_id, game, stamp)
) WITHOUT ROWID;

INSERT OR IGNORE INTO v4_game_participation
SELECT g.season_id,p.account_id,g.game,p.joined_at FROM v4_game_rooms g JOIN v4_game_room_players p ON g.id=p.room_id;
CREATE TRIGGER v4_analytics_room AFTER INSERT ON v4_game_room_players
BEGIN
    INSERT INTO v4_game_participation
    SELECT g.season_id,NEW.account_id,g.game,NEW.joined_at FROM v4_game_rooms g WHERE g.id=NEW.room_id ON CONFLICT DO NOTHING;
END;

INSERT OR IGNORE INTO v4_game_participation
SELECT g.season_id,p.account_id,'royale',p.joined_at FROM v4_royale_games g JOIN v4_royale_players p ON g.id=p.game_id;
CREATE TRIGGER v4_analytics_royale AFTER INSERT ON v4_royale_players
BEGIN
    INSERT INTO v4_game_participation
    SELECT g.season_id,NEW.account_id,'royale',NEW.joined_at FROM v4_royale_games g WHERE g.id=NEW.game_id ON CONFLICT DO NOTHING;
END;

INSERT OR IGNORE INTO v4_game_participation
SELECT g.season_id,p.account_id,'sabotage',p.joined_at FROM v4_sabotage_games g JOIN v4_sabotage_players p ON g.id=p.game_id;
CREATE TRIGGER v4_analytics_sabotage AFTER INSERT ON v4_sabotage_players
BEGIN
    INSERT INTO v4_game_participation
    SELECT g.season_id,NEW.account_id,'sabotage',NEW.joined_at FROM v4_sabotage_games g WHERE g.id=NEW.game_id ON CONFLICT DO NOTHING;
END;

INSERT OR IGNORE INTO v4_game_participation
SELECT g.season_id,p.account_id,'zombie',p.joined_at FROM v4_zombie_games g JOIN v4_zombie_players p ON g.id=p.game_id;
CREATE TRIGGER v4_analytics_zombie AFTER INSERT ON v4_zombie_players
BEGIN
    INSERT INTO v4_game_participation
    SELECT g.season_id,NEW.account_id,'zombie',NEW.joined_at FROM v4_zombie_games g WHERE g.id=NEW.game_id ON CONFLICT DO NOTHING;
END;

INSERT OR IGNORE INTO v4_game_participation
SELECT season_id,account_id,'agent',joined_at FROM v4_agent_players;
CREATE TRIGGER v4_analytics_agent AFTER INSERT ON v4_agent_players
BEGIN
    INSERT INTO v4_game_participation
    SELECT NEW.season_id,NEW.account_id,'agent',NEW.joined_at ON CONFLICT DO NOTHING;
END;

INSERT OR IGNORE INTO v4_game_participation
SELECT season_id,account_id,'market',joined_at FROM v4_market_players;
CREATE TRIGGER v4_analytics_market AFTER INSERT ON v4_market_players
BEGIN
    INSERT INTO v4_game_participation
    SELECT NEW.season_id,NEW.account_id,'market',NEW.joined_at ON CONFLICT DO NOTHING;
END;

INSERT OR IGNORE INTO v4_game_participation
SELECT season_id,account_id,'capture',activity_day FROM v4_capture_activity;
CREATE TRIGGER v4_analytics_capture AFTER INSERT ON v4_capture_activity
BEGIN
    INSERT INTO v4_game_participation
    SELECT NEW.season_id,NEW.account_id,'capture',NEW.activity_day ON CONFLICT DO NOTHING;
END;

INSERT OR IGNORE INTO v4_game_participation
SELECT season_id,a_account_id,'duel',created_at FROM v4_capture_duels UNION ALL
SELECT season_id,b_account_id,'duel',created_at FROM v4_capture_duels;
CREATE TRIGGER v4_analytics_duel AFTER INSERT ON v4_capture_duels
BEGIN
    INSERT INTO v4_game_participation
    SELECT NEW.season_id,NEW.a_account_id,'duel',NEW.created_at UNION ALL
    SELECT NEW.season_id,NEW.b_account_id,'duel',NEW.created_at ON CONFLICT DO NOTHING;
END;

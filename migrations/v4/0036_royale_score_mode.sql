-- Протокол 60, режим «по очкам» (решения пользователя 2026-12-14): без выбывания, три уровня
-- (★ первый шаг, ★★ средний, ★★★ эксперт), общий рейтинг с коэффициентами ×1 / ×1,2 / ×1,5,
-- игра идёт всей сменой, призы и REP — по набранным очкам. Режим «битва» остаётся.
ALTER TABLE v4_royale_games ADD COLUMN mode TEXT NOT NULL DEFAULT 'battle' CHECK (mode IN ('battle', 'score'));
ALTER TABLE v4_royale_players ADD COLUMN level INTEGER NOT NULL DEFAULT 1 CHECK (level BETWEEN 1 AND 3);
ALTER TABLE v4_royale_players ADD COLUMN score INTEGER NOT NULL DEFAULT 0;
ALTER TABLE v4_royale_answers ADD COLUMN risk INTEGER NOT NULL DEFAULT 0 CHECK (risk IN (0, 1));
ALTER TABLE v4_royale_answers ADD COLUMN points INTEGER NOT NULL DEFAULT 0;

CREATE TABLE `leaderboard` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`player_name` text NOT NULL,
	`total_rev` real DEFAULT 0 NOT NULL,
	`prestige_level` integer DEFAULT 0 NOT NULL,
	`prestige_multiplier` real DEFAULT 1 NOT NULL,
	`spinners_unlocked` integer DEFAULT 1 NOT NULL,
	`flux` real DEFAULT 0 NOT NULL,
	`total_clicks` integer DEFAULT 0 NOT NULL,
	`created_at` integer,
	`updated_at` integer
);

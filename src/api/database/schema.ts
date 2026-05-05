import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

// Re-export auth schema
export * from "./auth-schema";

export const leaderboard = sqliteTable("leaderboard", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  playerName: text("player_name").notNull(),
  userId: text("user_id"),
  totalRev: real("total_rev").notNull().default(0),
  prestigeLevel: integer("prestige_level").notNull().default(0),
  prestigeMultiplier: real("prestige_multiplier").notNull().default(1),
  spinnersUnlocked: integer("spinners_unlocked").notNull().default(1),
  flux: real("flux").notNull().default(0),
  totalClicks: integer("total_clicks").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

export const gameSaves = sqliteTable("game_saves", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id").notNull(),
  saveData: text("save_data").notNull(), // JSON blob of entire game state
  totalClicks: integer("total_clicks").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

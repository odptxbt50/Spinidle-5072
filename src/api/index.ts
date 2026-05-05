import { Hono } from 'hono';
import { cors } from "hono/cors";
import { drizzle } from "drizzle-orm/d1";
import { leaderboard, gameSaves } from "./database/schema";
import { desc, eq } from "drizzle-orm";
import { createAuth } from "./auth";
import { authMiddleware, authenticatedOnly } from "./middleware/authentication";

type Bindings = { DB: D1Database; BETTER_AUTH_SECRET: string };
const app = new Hono<{ Bindings: Bindings }>().basePath('api');

app.use(cors({ origin: "*" }));

// Auth routes — Better Auth handles /api/auth/*
app.on(["POST", "GET"], "/auth/**", (c) => {
  const url = new URL(c.req.url);
  const auth = createAuth(`${url.protocol}//${url.host}`);
  return auth.handler(c.req.raw);
});

app.get('/ping', (c) => c.json({ message: `Pong! ${Date.now()}` }));

// ── GET current user ──
app.use("/me", authMiddleware);
app.get('/me', (c) => {
  const user = c.get("user");
  if (!user) return c.json({ user: null });
  return c.json({ user: { id: user.id, name: user.name, email: user.email } });
});

// ── LEADERBOARD ──
app.get('/leaderboard', async (c) => {
  const db = drizzle(c.env.DB);
  const rows = await db.select().from(leaderboard).orderBy(desc(leaderboard.totalRev)).limit(100);
  return c.json({ leaderboard: rows });
});

app.post('/leaderboard/submit', async (c) => {
  const body = await c.req.json();
  const { playerName, totalRev, prestigeLevel, prestigeMultiplier, spinnersUnlocked, flux, totalClicks } = body;

  if (!playerName || typeof playerName !== 'string' || playerName.trim().length === 0) {
    return c.json({ error: 'Player name is required' }, 400);
  }
  if (playerName.trim().length > 20) {
    return c.json({ error: 'Player name must be 20 characters or less' }, 400);
  }
  if (typeof totalRev !== 'number' || totalRev < 0) {
    return c.json({ error: 'Invalid totalRev' }, 400);
  }

  const db = drizzle(c.env.DB);
  const name = playerName.trim().toUpperCase();
  const existing = await db.select().from(leaderboard).where(eq(leaderboard.playerName, name)).limit(1);

  if (existing.length > 0) {
    if (totalRev > existing[0].totalRev) {
      await db.update(leaderboard).set({
        totalRev: totalRev || 0,
        prestigeLevel: prestigeLevel || 0,
        prestigeMultiplier: prestigeMultiplier || 1,
        spinnersUnlocked: spinnersUnlocked || 1,
        flux: flux || 0,
        totalClicks: totalClicks || 0,
        updatedAt: new Date(),
      }).where(eq(leaderboard.playerName, name));
      return c.json({ success: true, action: 'updated' });
    }
    return c.json({ success: true, action: 'no_change' });
  }

  await db.insert(leaderboard).values({
    playerName: name,
    totalRev: totalRev || 0,
    prestigeLevel: prestigeLevel || 0,
    prestigeMultiplier: prestigeMultiplier || 1,
    spinnersUnlocked: spinnersUnlocked || 1,
    flux: flux || 0,
    totalClicks: totalClicks || 0,
  });

  return c.json({ success: true, action: 'created' });
});

// ── CLOUD SAVE / LOAD (requires auth) ──
app.use("/save/*", authMiddleware);
app.use("/save/*", authenticatedOnly);

app.post('/save/upload', async (c) => {
  const user = c.get("user");
  const body = await c.req.json();
  const { saveData, totalClicks } = body;

  if (!saveData || typeof saveData !== 'string') {
    return c.json({ error: 'Invalid save data' }, 400);
  }
  // Limit save data to 500KB
  if (saveData.length > 500000) {
    return c.json({ error: 'Save data too large' }, 400);
  }

  const db = drizzle(c.env.DB);
  const existing = await db.select().from(gameSaves).where(eq(gameSaves.userId, user.id)).limit(1);

  if (existing.length > 0) {
    await db.update(gameSaves).set({
      saveData,
      totalClicks: totalClicks || 0,
      updatedAt: new Date(),
    }).where(eq(gameSaves.userId, user.id));
    return c.json({ success: true, action: 'updated' });
  }

  await db.insert(gameSaves).values({
    userId: user.id,
    saveData,
    totalClicks: totalClicks || 0,
  });

  return c.json({ success: true, action: 'created' });
});

app.get('/save/load', async (c) => {
  const user = c.get("user");
  const db = drizzle(c.env.DB);
  const rows = await db.select().from(gameSaves).where(eq(gameSaves.userId, user.id)).limit(1);

  if (rows.length === 0) {
    return c.json({ save: null });
  }

  return c.json({ save: { saveData: rows[0].saveData, totalClicks: rows[0].totalClicks, updatedAt: rows[0].updatedAt } });
});

export default app;

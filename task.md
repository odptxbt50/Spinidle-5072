# SPIN REV Managed Website

## Plan
1. Database schema: leaderboard table (name, totalRev, prestigeLevel, prestigeMultiplier, spinners, flux, timestamp)
2. API: POST /api/leaderboard/submit, GET /api/leaderboard
3. Frontend: Game page embeds game as inline HTML (dangerouslySetInnerHTML in a full-page div, or iframe approach)
4. Game HTML: Update to 100 spinners, add leaderboard tab, add postMessage bridge to parent for API calls
5. Actually simplest: Put game.html in public/, iframe it, use postMessage for leaderboard

## Approach
- Keep game as standalone HTML in `public/game.html` 
- Main React page: thin wrapper with iframe + leaderboard API integration
- Game communicates to parent via postMessage when user submits score
- Parent React handles API calls and shows leaderboard overlay
- OR: Just build the leaderboard UI INSIDE the game HTML itself, calling fetch() to /api/leaderboard directly
  - This is simpler. Game HTML calls fetch('/api/leaderboard') directly since it's served from same origin.
  - **Going with this approach.**

## Files to create/modify
- src/api/database/schema.ts — leaderboard table
- src/api/index.ts — leaderboard routes
- public/game.html — the full game (100 spinners, leaderboard tab, admin panel)
- src/web/pages/index.tsx — just iframe to /game.html fullscreen
- Run migrations

## Status
- [ ] Schema
- [ ] API routes
- [ ] Game HTML (100 spinners + leaderboard tab)
- [ ] Index page (iframe)
- [ ] Test

# ErgRank

Verified rowing leaderboard + workout feed. Only workouts synced from the **Concept2 Logbook** or **Strava** (`Rowing` / `VirtualRow`) are ranked; manual entries never are. A row synced to both is counted once (Concept2 copy wins).

## Setup
```bash
npm install
cp .env.example .env.local   # fill in
npx drizzle-kit push         # needs DATABASE_URL (Postgres)
npm run dev
```
Without `DATABASE_URL` the app runs on seeded mock data.

## Integrations
- OAuth: `/api/oauth/{strava|concept2}` → `/callback` (initial backfill)
- Strava webhook: `/api/webhooks/strava` (set callback URL + `STRAVA_VERIFY_TOKEN`)
- Polling sync: `GET /api/cron/sync` with `Authorization: Bearer $CRON_SECRET`, every ~15 min

## Scripts
`npm run lint | typecheck | test | build`

## TODO
Real auth (replace `src/lib/session.ts`), SQL-side leaderboard aggregation, encrypt stored tokens.

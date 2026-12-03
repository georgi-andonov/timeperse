# TimePerse

World clock, time zone converter, meeting planner and countdowns.

## Stack
- **Next.js** (App Router, TypeScript, Tailwind CSS)
- **PostgreSQL 16** with `pg_trgm` and `unaccent` (fuzzy, accent-insensitive search)
- Plain SQL migrations in `db/migrations/` (Flyway-style `V001__name.sql`)

## Time handling rules
1. Past events are stored as `timestamptz` (UTC).
2. Store IANA zone names (`Europe/Oslo`), never fixed offsets (`+01:00`).
3. Future events are stored as **local time + zone name**; the UTC instant is
   computed when read, so tz rule changes (DST policy) never break them.
4. The database session time zone is UTC.

## Local development
```bash
docker compose up -d          # start PostgreSQL (or use your own)
cp .env.example .env.local    # set DATABASE_URL
npm install
npm run db:migrate            # apply SQL migrations
npm run dev                   # http://localhost:3000
```
Health check: `GET /api/health` → `200` with DB info, `503` if the DB is down.

## Migrations
- Add a new file `db/migrations/V00N__description.sql`; never edit an applied one
  (the runner verifies checksums and refuses).
- Each file runs in its own transaction and is recorded in `schema_migrations`.

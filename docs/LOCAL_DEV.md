# Local development (database)

The intel dashboard reads from PostgreSQL via Drizzle. Without a running database you used to get opaque `Failed query: …` errors; connection failures should now degrade to empty HUD/feeds when the patch in `scripts/patch-db-graceful.mjs` has been applied.

## Quick start

1. **Start Postgres** (port **5433** by default):

   ```bash
   bash scripts/db-up.sh
   ```

2. **Configure env** — create `.env.local` in the project root (see `docs/env.local.example`):

   ```env
   DATABASE_URL=postgresql://YOUR_MAC_USERNAME@127.0.0.1:5433/intel
   CRON_SECRET=replace-with-openssl-rand-hex-32
   ```

3. **Soften DB errors** (optional, once):

   ```bash
   node scripts/patch-db-graceful.mjs
   ```

   Generate a secret: `openssl rand -hex 32`

4. **Migrate**:

   ```bash
   npm run db:migrate
   ```

5. **Ingest feeds** (optional, needs network):

   ```bash
   curl -sS -H "Authorization: Bearer $CRON_SECRET" "http://localhost:3000/api/cron/ingest"
   ```

6. **Run the app**:

   ```bash
   npm run dev
   ```

### After a reboot

Postgres does not auto-start. Run `bash scripts/db-up.sh` again.

Data directory:

- This repo: `.pgdata/` (created by `db-up.sh` if missing), or
- Legacy clone: `../intel-dashboard/.pgdata` (reused automatically if present)

`.pgdata/` is gitignored.

## Production database: Supabase vs Neon vs self-hosted

All are “just Postgres” for this app. `lib/db/index.ts` already picks:

- **Neon** (`*.neon.tech`) → HTTP driver (good for serverless).
- **Anything else** (local, Supabase, RDS, …) → `pg` pool.

| Option | Best for | Notes |
|--------|----------|--------|
| **Local Postgres** | Day-to-day dev | Fast, offline-friendly, no bill. |
| **Supabase** | Prod + future auth/storage | Use the **connection pooling** URI for Vercel/serverless; direct URI for migrations/`drizzle-kit`. |
| **Neon** | Serverless-heavy prod | Already first-class in this codebase via the HTTP driver. |
| **Docker Postgres** | Teams that don’t want `initdb` on the host | Same `DATABASE_URL`; point `db-up.sh` logic at a compose service instead. |

**Practical recommendation:** keep **local Postgres for dev**; for production choose **Supabase** if you want one vendor for DB + auth later, or **Neon** if you want the smallest change (HTTP driver path already exists). You can switch later by changing `DATABASE_URL` and running migrations — no schema fork required.

## Troubleshooting

| Symptom | Cause | Fix |
|---------|--------|-----|
| `ECONNREFUSED 127.0.0.1:5433` | Postgres not running | `bash scripts/db-up.sh` |
| Empty overview, no error | `DATABASE_URL` unset | Add `.env.local` |
| `Failed query` with SQL in the message | Real SQL/permissions issue | Check logs; run the SQL in `psql` |
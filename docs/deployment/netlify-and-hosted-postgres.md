# NORTH — Netlify + Hosted PostgreSQL (Stage C)

Status: preparation only. **No account provisioned, no production database
created, no migration applied, no deploy performed.** Every step marked
FOUNDER ACTION requires explicit founder approval/execution.

Verified baseline (2026-12-26): Next.js 16.5.2 App Router · React 19 ·
Better Auth 1.7.31 (sign-up closed, DB sessions) · Drizzle ORM ·
55 tables locally (migrations `0000`+`0001` applied to local `north_dev`) ·
founder Platform Owner exists locally and sign-in works locally ·
signed-in profile DB sync implemented and tested locally.

## 1. Hosted PostgreSQL recommendation: Neon (Free plan)

Current official limits (fetched 2026-12-26 from neon.tech/pricing and
supabase.com/pricing — re-verify before provisioning, plans change):

| Dimension | Neon Free | Supabase Free |
|---|---|---|
| Price | $0 permanent, no card required | $0 |
| DB storage | 1 GB / project (20 GB account) | 500 MB / project |
| Compute | 100 CU-hours / project / month, autoscale ≤2 CU, **scale-to-zero after 5 min idle (never "paused")** | Shared CPU 500 MB RAM; **project pauses after 1 week of inactivity** (manual restore) |
| Inactivity behaviour | Wakes on next query (~hundreds of ms); same URL/data | Paused = site DB-down until founder restores in dashboard |
| Pooling | Built-in PgBouncer-style pooler, up to 10,000 pooled conns/compute; separate direct endpoint for migrations | Supavisor pooler (transaction/session modes) + direct connection |
| Branching | 10 branches/project included | Not on Free |
| Backups | 6-hour history window; 1 manual snapshot; **no continuous backup on Free** | **No automatic backups on Free** |
| Egress | 5 GB / project / month | 5 GB (+5 GB cached) |
| Extras | pgvector etc.; 5 GB Object Storage / project included | Storage 1 GB, Auth/Realtime bundled (unused by NORTH) |

**Why Neon for NORTH:** (1) no inactivity pause — a first deployment that
sits idle a week keeps working, which matters more than raw specs right now;
(2) double the free storage; (3) first-class pooled + direct endpoints suit
Netlify Functions + Drizzle migrations without extra services; (4) branches
map cleanly to preview/staging later; (5) permanent free tier, no card,
no trial cliff. **Risks to accept knowingly:** 100 CU-hours/month project
cap (compute suspends until next month if exhausted — plenty for one
founder + early testers, monitor after launch); 6-hour history only on
Free (mitigated by scheduled `pg_dump` habit below); 1 GB cap.

Rejected for now: Supabase (pause risk + smaller free DB; revisit only if
its bundled Storage/Auth becomes attractive). Self-hosting: rejected
(ops burden). Other providers: none genuinely better on free-first terms
at inspection time.

## 2. Netlify compatibility (official docs, fetched 2026-12-26)

Netlify supports Next.js 13.5+ via its OpenNext adapter
(`@netlify/plugin-nextjs` v5.x): App Router, Server Components, Server
Actions, Route Handlers, SSR/SSG/ISR, middleware (Edge Functions), image
optimization, Turbopack builds — all supported. NORTH surface audit:

- App Router + RSC + dynamic routes (`ƒ`): supported (SSR functions).
- Server Actions (`/profile` sync): supported.
- Route Handlers `/api/auth/[...all]`, `/api/jamb/grade`: supported (functions).
- Middleware/proxy: **none present** in this repo — nothing to adapt.
- Cookies/sessions (Better Auth DB sessions): standard function responses; secure cookies under HTTPS. Verify on first preview.
- `experimental.authInterrupts` (`forbidden()`): newest Next 16 surface — **verify on preview deploy**; adapter is tested per Next release but this flag is experimental.
- Static generation: 13 prerendered routes build without DB access; dynamic routes must not be force-static (already `ƒ`).
- No filesystem-dependent code at runtime (storage is browser-local today).
- Pinned `@netlify/plugin-nextjs@5.16.13` (MIT) for reproducible builds +
  local `netlify build` verification; upstream recommends *not* pinning
  (auto-update per build) — upgrade deliberately instead: bump, run
  `netlify build` + full checks, commit.

Local `next build` is unaffected by the plugin (Netlify-only build step).
Local `netlify build` emulation additionally requires a linked Netlify site
(`netlify link`) — a founder account action; attempted 2026-12-26 and
blocked at the project-ID check before building. First real adapter
verification happens on the founder-approved preview deploy.

## 3. Dev/prod separation (target architecture)

```
DEV (founder machine)                PROD (hosted)
local PostgreSQL 18  north_dev       Neon project → database north_dev (separate instance)
  north_app      (DML only)            north_app      (pooled endpoint, DML only)
  north_migrate  (DDL, local only)     north_migrate  (direct endpoint, founder machine/CI ONLY)
.env.local (gitignored)              Netlify env vars (runtime) / founder machine (migration)
BETTER_AUTH_SECRET = local secret    BETTER_AUTH_SECRET = FRESH production secret
```

Rules: production never connects to the local DB; local credentials never
copied to Netlify; migration credential never present in Netlify runtime
env; no `NEXT_PUBLIC_` secrets (only the public app URL is public).

### Hosted roles (FOUNDER ACTION at provisioning — SQL sketch, adjust to Neon console mechanics)
Run as the Neon database owner via Neon SQL editor / direct `psql`:

```sql
CREATE ROLE north_app LOGIN PASSWORD '<strong-random>';
CREATE ROLE north_migrate LOGIN PASSWORD '<strong-random-different>';
GRANT CONNECT ON DATABASE north_dev TO north_app, north_migrate;
GRANT USAGE ON SCHEMA public TO north_app;
-- north_migrate creates objects during migrations:
GRANT CREATE ON SCHEMA public TO north_migrate;
```
After applying migrations (objects owned by the migration login), grant
the runtime role DML only (least privilege — no CREATE, ever):

```sql
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO north_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO north_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO north_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT USAGE, SELECT ON SEQUENCES TO north_app;
```
Runtime `DATABASE_URL` uses Neon's **pooled** endpoint (`-pooler` host);
`DATABASE_MIGRATION_URL` uses the **direct** endpoint. The existing `pg`
Pool (`max: 10` per function instance) is fine behind a pooler.

## 4. Production migration plan (FOUNDER APPROVAL required before step 4)

1. Founder creates Neon account + project + database `north_dev` (region:
   closest to current users, e.g. EU/US — decide with first users in mind).
2. Founder creates `north_app` / `north_migrate` roles + passwords
   (password manager; charset `[A-Za-z0-9_-]` avoids URL-encoding issues).
3. Founder puts **direct** migration URL in a local-only env file on their
   machine (never Netlify, never chat, never git).
4. Take a pre-migration `pg_dump` habit from day one (Free has no automatic
   backups): `pg_dump` of the hosted DB before every migration.
5. Apply existing history in order — do **not** recreate tables by hand:
   `npm run db:migrate` with the hosted direct URL (applies `0000`, `0001`).
6. Apply the least-privilege grants in §3 (runtime role).
7. Seed: `npm run db:seed` against hosted DB (idempotent; same NORTH-authored
   pilot content; **local dev data/users are NOT copied**).
8. Create the production Platform Owner with the existing bootstrap CLI,
   run from the founder's machine against the hosted DB (the gate checks
   the CLI process env, so run it with the hosted env file and a
   non-production `NODE_ENV` in that shell only):
   `npx tsx --env-file=.env.prod.local scripts/bootstrap-founder.ts`
   (file named `.env.prod.local` on the founder machine, gitignored like
   `.env.local`; masked TTY password prompt as designed).
9. Smoke-test production sign-in + `/profile` sync (founder in browser).
10. Only then trigger the first Netlify deploy (preview) with §5 env vars.

Rollback: Netlify previous-deploy restore for code; DB restore from the
pre-migration `pg_dump` (see `docs/development/migration-runbook.md`).

## 5. Netlify environment variables (exact list, no values in git)

Build-time (in `netlify.toml`): `NODE_VERSION=22`. The build also reads
runtime server vars below (Next build loads env for prerendering; no
current static route queries the DB, but set them for parity).

Runtime, server-only (Netlify UI/API — founder sets):
- `DATABASE_URL` — Neon **pooled** endpoint, `north_app`.
- `BETTER_AUTH_SECRET` — **fresh** production secret (generate locally,
  paste only into Netlify; never reuse the local development secret, which
  was exposed in chat historically and must be treated as compromised).
  Generate: `[Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(32)).ToLower()`
- `BETTER_AUTH_URL` — `https://<site>.netlify.app` (or custom domain later).
- `BETTER_AUTH_TRUSTED_ORIGINS` — same site origin (production list is
  env-driven; dev loopbacks auto-add only outside production).
- `NEXT_PUBLIC_APP_URL` — public site URL (the only public variable).

Never in Netlify: `DATABASE_MIGRATION_URL` (migration-only, founder machine).
Disabled/future (present in `.env.example`, leave unset/false in Netlify):
`GOOGLE_CLIENT_ID/SECRET` (OAuth stays off), `AI_TUTOR_ENABLED=false` +
`AI_*` (no provider selected), `STORAGE_*`/`S3_*` (storage not implemented).

Session/security notes: Better Auth issues Secure/HttpOnly cookies over
HTTPS automatically; session expiry 7 days (existing config); registration
stays closed (`disableSignUp`) in production; Google OAuth stays disabled;
email verification/password recovery remain inoperable until an email
provider is chosen (future founder decision — no paid service implied).

## 6. File storage (future — no code exists today)

Study Studio uploads are not implemented (only env names exist). Options
when built: **Neon Object Storage** (5 GB/project free, S3-compatible,
same account — simplest alongside the DB), **Netlify Blobs** (Netlify-native,
zero extra account), Supabase Storage (1 GB free). Recommendation deferred
until Study Studio is built; the existing `STORAGE_DRIVER=local` dev
adapter plan still applies locally. No files migrated or deleted.

## 7. First-deploy safety

Registration closed + founder-only account ⇒ a preview deploy exposes no
registration and no student data (production DB starts with seed content
only). Still: first deploy should be a manually triggered preview, smoke-
tested by the founder (sign-in, `/profile` sync, `/learn`, `/practice`
grading) before any production publish or DNS consideration. No DNS
changes in Stage C.

## 8. Founder actions checklist (in order)
1. Approve Neon + this plan (or redirect to Supabase).
2. Create Neon account/project/DB; create the two roles (§3).
3. Generate fresh production `BETTER_AUTH_SECRET` (locally → Netlify only).
4. Approve production migration run (§4 steps 4–8).
5. Approve first Netlify preview deploy (§5 env vars set in Netlify UI).
6. Decide app icon (Direction 1/2/3 at `/brand/icons`) — independent track.

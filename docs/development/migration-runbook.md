# NORTH Database Migration Runbook

Applies to all PostgreSQL/Drizzle migrations. Founder-approved plan, Phase 1+.

## Credentials (never paste into chat, never commit)

- `.env.local` (gitignored) holds `DATABASE_URL` (role `north_app`, DML only)
  and `DATABASE_MIGRATION_URL` (role `north_migrate`, DDL + migration history).
- Create it locally from `.env.example`. The app never runs migrations with
  `DATABASE_URL`; Drizzle Kit never serves app traffic with the migration URL.

## Before every migration

1. **Backup:** `pg_dump` the target database to a timestamped file outside git.
   Verify the dump exists and is non-empty. For a brand-new empty `north_dev`
   there is no user data to lose, but the step still documents intent.
2. **Review generated SQL** in `src/infrastructure/database/migrations/` —
   confirm tables/indexes/constraints, and that nothing destructive
   (DROP/table truncation/data deletion) is unintended.
3. **Confirm target environment explicitly** (database name `north_dev` for
   local dev). Never rely on ambient shell state.

## Apply

```bash
npm run db:migrate   # uses DATABASE_MIGRATION_URL via .env.local
npm run db:seed      # idempotent seed (subjects, lessons, programmes, boards, legal drafts, Terry)
```

Apply only with the migration credential. Record the applied migration
filenames in the release/commit notes.

## Rollback

- Drizzle migrations are **forward-only**: never edit an applied migration.
- Development (disposable data): restore the pre-migration `pg_dump`, or drop
  and recreate `north_dev`, re-apply, re-seed.
- Production: restore backup to a point-in-time target, or write a new
  forward-fix migration. Destructive rollback of user data requires explicit
  founder approval.

## First migration status

Generated for founder review; application to `north_dev` requires a local
`.env.local` (not present in this workspace at generation time).

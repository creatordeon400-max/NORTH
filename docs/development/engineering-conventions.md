# NORTH Engineering Conventions

## TypeScript and naming

- TypeScript strict mode is enabled (`tsconfig.json`). All new code is typed; `any` is avoided.
- File names use kebab-case (`site-header.tsx`, `engineering-conventions.md`).
- Component and type names use PascalCase (`SiteHeader`, `NorthMark`).
- Utility and function names use camelCase (`getSiteConfig`).
- Directory names use lowercase kebab-case (`components/ui`, `modules/identity`).
- Path alias `@/*` maps to `./src/*` (already configured in `tsconfig.json`).

## Server/client boundaries

- `'use server'` is used for data mutations and database access. Server code never reaches the browser.
- `'use client'` is used only for interactive UI that requires browser state. Client components never import database or auth modules.
- Route handlers and server actions live in `app/` or are called from `app/`; business logic lives in `modules/`.
- Database code is server-only. Future database infrastructure lives in `src/infrastructure/database/` and module-owned schema/query code lives in approved module server files. Neither is ever imported by client components.

## Database access and ownership (future stage, when approved)

When database infrastructure is introduced:

- `src/infrastructure/database/client.ts` is the single shared Drizzle ORM client singleton.
- `src/infrastructure/database/connection.ts` (or equivalent server-only module) owns PostgreSQL connection/connection-pool configuration and server-only env validation.
- `src/infrastructure/database/schema/index.ts` is the infrastructure-owned central schema registry/composition for Drizzle configuration and migration tooling only.
- `src/infrastructure/database/migrations/` holds generated SQL migration output and migration metadata/journal.
- `drizzle.config.ts` (repository root) owns Drizzle migration tooling configuration.
- Each product module owns its domain-specific Drizzle schema/table definitions and typed database queries/repositories (recommended future location: `src/modules/<module>/server/schema.ts` and `src/modules/<module>/server/queries.ts`). Domain definitions must not be relocated into infrastructure.
- App routes and server actions call module public APIs. Modules expose approved domain functions/types; they do not expose raw tables or private DB details across modules.
- Client components never access database code. Keep database-facing code server-only. Modules never import `pg` or database drivers directly.
- Read and write operations are exposed via typed query functions/repositories, not raw SQL strings (raw SQL only by explicit, reviewed exception).
- **Narrow technical exception:** the normal rule is that infrastructure does not import product modules, but this is not an absolute prohibition. Infrastructure may import approved module schema exports exclusively for central schema registry composition and migration tooling. Infrastructure must never import module business services, repositories, or domain workflows, must never own product-domain business logic, and this arrangement must not create circular dependencies.

## Environment variables and secret management

- Server-only variables are never committed to Git and never exposed with a `NEXT_PUBLIC_` prefix.
- `.env`, `.env.*` (except `.env.example`) are already gitignored.
- `.env.example` is committed with placeholder values and descriptions only — never real secrets.
- Developers copy `.env.example` to `.env.local` and fill in actual values.
- Required server-only variables are validated at application startup; the app fails fast with a clear error if missing.
- Secrets are never printed or logged and must never appear in source code, Git history, logs, or client bundles.

Future database environment variables (not implemented in this stage):
- `DATABASE_URL`: application runtime credential (used only by the application runtime/shared Drizzle client).
- `DATABASE_MIGRATION_URL`: migration tooling credential (used only by Drizzle migration tooling/scripts).

Runtime permissions (`DATABASE_URL`):
- Only required DML privileges (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) on required objects.
- Required sequence permissions where applicable.
- No schema alteration, role administration, or superuser privileges.

Migration permissions (`DATABASE_MIGRATION_URL`):
- Necessary DDL and migration-history privileges within the application database.
- Never used by the application runtime.

## Migration workflow (future stage, when approved)

1. **Approved module schema change:** make the schema change only for an explicitly approved stage/module.
2. **Central schema registration where necessary:** register approved module schema exports in the infrastructure-owned central schema registry at `src/infrastructure/database/schema/index.ts` for Drizzle configuration and migration tooling (narrow technical exception only; domain definitions remain module-owned).
3. **Drizzle migration generation:** generate SQL migration output with Drizzle migration tooling using `DATABASE_MIGRATION_URL`.
4. **Human SQL review:** review generated SQL before applying it. Confirm intent, data safety, indexes/constraints, and no unintended destructive operations or privilege escalation.
5. **Explicit target-environment verification:** confirm the exact target environment/database before applying; never rely on ambient shell state.
6. **Migration application:** apply migrations using migration credentials only (`DATABASE_MIGRATION_URL`), never the application runtime credential.
7. **Migration history tracking:** commit generated migration SQL/metadata and track applied migrations in Drizzle migration history.
8. **Backup and restoration planning:** require tested backups and an approved recovery procedure before production migrations.

Never silently apply destructive migrations. Prefer reviewed forward-fix migrations. Never edit an already-applied migration; create a new forward migration.

## Error handling

- Errors are caught at the boundary (route handler / server action) and returned as a standardised error shape.
- No error details (stack traces, database internals, secrets) are exposed to the client.
- Next.js `error.tsx` and `not-found.tsx` are used per route segment for UI error boundaries.
- Logging is server-only and never records secrets or credentials.

## Accessibility and maintainability

- Every page has exactly one `<main>` landmark; skip links target the actual main content landmark.
- `:focus-visible` outlines are preserved; keyboard focus remains visible.
- Colour contrast follows the established red/black/white/neutral design tokens from `globals.css`.
- No new hardcoded colours; use CSS custom properties and Tailwind theme tokens.
- Components are small, single-purpose, and easy to test in isolation.

## Lightweight testing principles

- Type checking (`tsc --noEmit`) and linting (ESLint) are the first line of defence — both already pass.
- Unit tests use a lightweight runner (Vitest, future stage) — fast, low memory, suitable for 8 GB RAM hardware.
- Browser tests (Playwright, future stage) are limited to critical paths and specific viewports (375 × 812, 768 × 1024, 1440 × 900).
- Database migration tests run against a local test database, not production.
- No resource-heavy services or paid testing platforms are introduced.

## Deferred decisions (explicitly unapproved)
- PostgreSQL installation and database creation.
- Drizzle dependency installation and configuration.
- Authentication library.
- Identity/session schema.
- UUID versus integer ID strategy.
- Product-domain tables.
- Deletion and retention policies.
- Production hosting/provider.
- Paid services and subscriptions.

# NORTH Infrastructure

## Purpose

This directory holds shared technical infrastructure for the NORTH application. Infrastructure supports product modules; it never owns product-domain logic.

## Responsibilities

- Future database infrastructure: PostgreSQL connection/connection pooling, shared Drizzle ORM client, migration tooling/configuration, and a central schema registry.
- Shared technical transaction helpers (future, when approved).
- Shared server-only utilities used across modules.
- Future shared configuration for external services (if any, free only).

## Future database infrastructure ownership

When the database stage is approved:

- `src/infrastructure/database/client.ts` is the single shared Drizzle ORM client singleton.
- `src/infrastructure/database/connection.ts` owns server-only PostgreSQL connection/connection-pool configuration and env validation.
- `src/infrastructure/database/schema/index.ts` is the infrastructure-owned central schema registry that composes **module-owned** schema exports for Drizzle configuration and migration tooling only.
- `src/infrastructure/database/migrations/` holds generated SQL migration output and migration metadata/journal.
- `drizzle.config.ts` (repository root) owns Drizzle migration tooling configuration.
- Infrastructure exports a narrow public DB surface (client/connection/transaction helpers/types). It does not export product-domain query functions.

## Narrow technical exception (schema composition)

- The normal dependency rule is that infrastructure does not import product modules, but this is not an absolute prohibition.
- Infrastructure may import approved module schema exports exclusively for central schema registry composition and migration tooling.
- Infrastructure must never import module business services, repositories, or domain workflows.
- Infrastructure must never own product-domain business logic.
- This arrangement must not create circular dependencies.

## Server-only restrictions

All code in `infrastructure/` is server-only:

- Never imported by client components (`'use client'`).
- Never exposed to the browser.
- Future database credentials are server-only environment variables: `DATABASE_URL` (application runtime credential) and `DATABASE_MIGRATION_URL` (migration tooling credential).
- `DATABASE_URL` is used only by the application runtime and must have only required DML privileges plus required sequence permissions where applicable; no schema alteration, role administration, or superuser privileges.
- `DATABASE_MIGRATION_URL` is used only by Drizzle migration tooling and must have necessary DDL and migration-history privileges within the application database; never used by the application runtime.
- Secrets are never logged or printed and never exposed through `NEXT_PUBLIC_`, source code, Git, logs, or client bundles.

## Infrastructure is not a second home for product logic

- Product-domain business logic lives exclusively in `src/modules/`.
- Domain-specific Drizzle schema/table definitions and typed database queries/repositories are owned by their product modules and must not be relocated into infrastructure.
- `infrastructure/` contains only technical concerns: connections, client, migrations, central schema registry/composition, transaction helpers, shared server utilities.
- If a function contains business rules (e.g. "calculate a student's grade"), it belongs in a module, not infrastructure.
- If a function is purely technical (e.g. "create a database connection"), it belongs in infrastructure.

## Server/client boundary

- Infrastructure modules are imported only by server code (`'use server'`, route handlers, server actions).
- Client components receive data via props or server actions, never by importing infrastructure directly.
## Deferred decisions (explicitly unapproved)

- PostgreSQL installation and database creation.
- Product-domain tables.
- Deletion and retention policies.
- Production hosting/provider.
- Paid services and subscriptions.

Drizzle migration tooling configuration exists in `drizzle.config.ts` (repository root), with `db:generate` and `db:migrate` scripts in `package.json`. The central schema registry at `src/infrastructure/database/schema/index.ts` exists and is empty (`tables = []`) until the first product module is separately approved. No product-domain migrations have been generated or applied, and no database connection has been established.

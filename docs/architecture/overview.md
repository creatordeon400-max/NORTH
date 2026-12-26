# NORTH Architecture Overview

## Modular monolith

NORTH is built as a single Next.js application — a modular monolith. One codebase, one deployment unit, and (when approved) one PostgreSQL database with one shared connection pool, with clearly separated domain modules and strict boundaries between them.

This is not a collection of microservices. Microservices and distributed infrastructure are explicitly deferred. The team should add infrastructure only when a real, measurable need arises, never preemptively.

## Approved directory architecture

```
src/
  app/                     # Next.js App Router: routes, layouts, framework boundaries
  components/
    ui/                    # shared presentational components
    layout/                # shell UI (header, footer)
  config/                  # application configuration and constants
  lib/                     # domain-neutral, pure shared utilities
  modules/
    identity/              # account identity (auth is a future, separately approved stage)
    students/              # student profiles (separate from identity)
    learning/              # learning content
    exams/                 # examination centre
    study/                 # study studio
    intelligence/          # academic intelligence
    tutor/                 # AI tutor (Terry)
    community/             # moderated discussion boards
  infrastructure/
    database/              # future database infrastructure (Drizzle) - technical plumbing only
```

**Responsibilities:**

- `app/`: Next.js routes, layouts, and framework boundaries only. No business logic and no direct database access.
- `components/`: Shared visual components. Presentational only.
- `config/`: Application configuration and constants (e.g. `siteConfig`).
- `lib/`: Domain-neutral, pure shared utilities. No database or auth imports.
- `modules/`: Product-domain ownership. Each module owns its domain entities/validation, business logic, domain-specific Drizzle schema/table definitions, and typed database queries/repositories.
- `infrastructure/`: Shared technical infrastructure. It owns PostgreSQL connection/connection pooling, the shared Drizzle client, migration tooling/configuration, the central schema registry/composition, and shared technical transaction helpers. It does not own product-domain logic.

## Boundaries

### Application boundary
The `app/` directory is a framework boundary. It handles HTTP routing, request/response, and server/client rendering. It must not contain product-domain business logic or direct database access. Route handlers and server actions call module public APIs.

### Product-module boundary
Each directory under `modules/` is a product domain. A module owns its entities, validation, domain rules, domain-specific Drizzle schema/table definitions, and typed database queries/repositories. Modules are created only for separately approved stages — no empty product modules are created preemptively.

### Infrastructure boundary
`infrastructure/` hosts shared technical concerns (future database client, connection/connection pooling, migration tooling, central schema registry/composition, shared technical transaction helpers). It does not own product-domain logic.
- Product modules may depend on the narrow public infrastructure database surface for technical DB access.
- Normal dependency rule: infrastructure does not import product modules. This is not an absolute prohibition.
- Narrow technical exception: infrastructure may import approved module schema exports exclusively for central schema composition and migration tooling. Infrastructure must never import module business services, repositories, or domain workflows, and must never own product-domain logic.

### Database ownership (approved; Phase 1 schema implemented)
- **Infrastructure owns:** PostgreSQL connection/connection pooling, shared Drizzle client, migration tooling and configuration, the central schema registry/composition, and shared technical transaction helpers.
- **Each product module owns:** its domain-specific Drizzle schema/table definitions, typed database queries/repositories, and domain-specific business logic. Domain definitions must not be relocated into infrastructure.
- **Central schema registry (narrow technical exception):** the infrastructure-owned central schema registry composes approved module schema exports for Drizzle configuration and migration tooling. Infrastructure may import module schema exports exclusively for this purpose. This is a narrow technical exception to the normal dependency rule (infrastructure does not import product modules); it is not permission for infrastructure to import module business services, repositories, or domain workflows. It does not transfer domain ownership to infrastructure, and it must not create circular dependencies.
- **Access rules:** client components never access database code. Modules never import database drivers directly. Cross-module data access uses the target module's public API; modules never read/write another module's tables directly.
- **Existing infrastructure locations:** `src/infrastructure/database/client.ts` (shared Drizzle client), `src/infrastructure/database/connection.ts` (server-only connection config), `src/infrastructure/database/schema/index.ts` (central schema registry/composition; imports approved module schema exports only), `src/infrastructure/database/migrations/` (migrations output directory; `0000_init_platform.sql` generated and applied to local `north_dev`), and `drizzle.config.ts` (Drizzle migration config).
- **Future product-module locations (not created in this stage):** `src/modules/<module>/server/schema.ts` (module-owned domain-specific Drizzle schema/table definitions) and `src/modules/<module>/server/queries.ts` (module-owned typed database queries/repositories).

## Database infrastructure status

PostgreSQL with Drizzle ORM is the approved database direction. Drizzle infrastructure files exist in `src/infrastructure/database/`:
- `client.ts` — shared Drizzle client over `pg.Pool`, configured with `DATABASE_URL`.
- `connection.ts` — PostgreSQL pool and query helper, configured with `DATABASE_URL`.
- `schema/index.ts` — central schema registry composing module-owned schema exports (54 product-domain tables across 11 modules).
- `migrations/` — migrations output directory (`0000_init_platform.sql` generated and applied to local `north_dev`).
- `drizzle.config.ts` — Drizzle Kit configuration (`postgresql` dialect, `DATABASE_MIGRATION_URL`), with `db:generate` and `db:migrate` scripts in `package.json`.

Runtime and migration credentials are separated through `DATABASE_URL` (application runtime) and `DATABASE_MIGRATION_URL` (migration tooling).

Phase 1 defines 54 product-domain tables across module schemas, composed by the central registry; the initial migration (`0000_init_platform.sql`) has been applied to the local `north_dev` database and the initial seed populated 112 records across 12 tables. The seeded Terry tutor row is profile metadata only and does not mean operational AI or 3D functionality exists. The demo learning UI still uses hardcoded content; real module-to-database integrations are not yet implemented.

No paid services, hosting, or subscriptions are introduced. All tooling is free and open-source.

## Deferred decisions (explicitly unapproved)
- PostgreSQL installation and database creation.
- Drizzle base dependencies and configuration exist; product-domain schema definitions and migration generation/application are outstanding.
- Authentication library.
- Identity/session schema.
- UUID versus integer ID strategy.
- Product-domain tables.
- Deletion and retention policies.
- Production hosting/provider.
- Paid services and subscriptions.

## Founder decisions preserved

- Pilot subjects: English, Mathematics, Biology and Chemistry.
- Initial examinations: JAMB, WAEC and NECO.
- AI approach: hybrid.
- Initial AI tutor: Terry only.
- Community: moderated discussion boards.
- ORM: Drizzle (direction only; not implemented).
- Authentication: credentials-based direction; library not yet selected.
- No DMs at launch.
- Learning loop: EXPLORE → THINK → TEST → REFLECT → ADAPT.

## Authentication: Better Auth (approved; foundation implemented)

**Auth.js** (official documentation, accessed 2026-12-17):
- Credentials provider does not automatically persist users; `authorize` callback returns a user object or `null`, with password hashing, rate-limiting, and password reset supplied by the caller.
- Credentials provider requires JWT sessions and cannot use database sessions.
- JWT sessions are stateless and do not provide the same immediate server-side revocation model as database sessions.
- Database sessions are available for compatible providers/adapter configurations via `session: { strategy: "database" }` + `sessionsTable`.
- Auth.js remains maintained for security and critical fixes under Better Auth's stewardship.
- Official documentation recommends Better Auth for new projects unless a particular requirement justifies Auth.js.

**Better Auth** (official documentation, accessed 2026-12-17):
- Supports PostgreSQL and Drizzle integration via `@better-auth/drizzle-adapter` with `provider: "pg"`.
- Provides built-in email/password workflows with scrypt hashing, email verification, password reset, and `revokeSessionsOnPasswordReset`.
- Supports database-backed sessions stored in a `session` table with `revokeSession`, `revokeOtherSessions`, `revokeSessions` operations; immediate DB revocation supported (cookie caching may delay revocation on other devices unless disabled/short `maxAge`).
- Session cookie caching (`session.cookieCache`) must be considered when designing revocation.
- Google OAuth available via `socialProviders.google` but remains subject to NORTH's legal acceptance requirements.
- Schema generation via `npx auth@latest generate` then `npx drizzle-kit generate`/`migrate` must be reconciled with NORTH's central Drizzle migration workflow (`drizzle.config.ts`).
- Additional fields via `user.additionalFields`/`session.additionalFields` with `input`/`returned` controls; server-owned fields (e.g. role) at `input: false`.
- Database hooks (before/after) can abort operations (e.g. TOS check).

**Decision status:**
Better Auth 1.7.31 is approved and its authentication foundation is implemented in the identity module: email/password enabled, public registration closed, database-backed sessions, server-owned roles with no admin plugin, and no social providers. The founder remains the sole Platform Owner. Legal-document activation, age/safeguarding policy and email verification remain unresolved, so public registration stays closed.

## Legal foundation recovery

Earlier Legal Foundation v1 (eight draft documents and associated routes/components) existed in a previous NORTH project phase. The original source material is **not present** in the current workspace or inspected Git history (`git log --all` returns a single commit `6131be8`). Recovery or founder-provided source material is required. Earlier drafts were not approved or published legal documents. The earlier privacy audit is historical evidence only and not automatically valid for the fresh architecture. Legal/Compliance is a proposed architectural domain. Google OAuth remains unauthorized until the legal foundation is recovered or properly prepared, reviewed, and implemented.

## Founder governance requirements (global release authorization)

- The founder is the sole NORTH Platform Owner.
- School Owners have institution-scoped authority only.
- Platform administrators cannot independently approve or publish global releases.
- All global releases require explicit founder authorization.
- Release authorization must bind to the exact release candidate, source revision, artifact digest, and target environment.
- Deployment infrastructure independently verifies authorization before execution.
- Rollback requires founder authorization.
- Emergency releases do not bypass founder authorization.

No signing, key management, release automation, or governance interfaces are implemented in this stage.

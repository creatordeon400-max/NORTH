# NORTH Modules

## Purpose

This directory holds product-domain modules for the NORTH modular monolith. Each module owns a distinct business domain: its entities, validation, domain logic, domain-specific Drizzle schema/table definitions, and typed database queries/repositories.

## Approved modules

| Module | Domain |
|---|---|
| `identity` | Account identity. Better Auth 1.7.31 foundation implemented server-side (email/password, registration closed); auth UI and legal/safeguarding gates pending. |
| `students` | Student profiles (separate from identity) |
| `learning` | Learning content and learning loop |
| `exams` | JAMB, WAEC, NECO examination centre |
| `study` | Study Studio |
| `intelligence` | Academic intelligence |
| `tutor` | AI tutor (Terry) |
| `community` | Moderated discussion boards |

## Proposed future architectural domains — not yet approved for implementation

The following domains are proposed architectural boundaries. They are **not** approved modules, not implemented modules, and not existing modules. Implementation requires separate founder approval.

| Domain | Proposed responsibility |
|---|---|
| `legal` / `compliance` | Legal document identifiers and versions, document lifecycle and publication history, legal acceptance records and evidence, required re-acceptance rules, legal-document version status. Identity enforces registration gates using legal-owned acceptance data but does not own legal policy or document lifecycle. Earlier Legal Foundation v1 drafts existed in a previous NORTH project phase but are not present in the current workspace or Git history; recovery or founder-provided source material is required. Earlier drafts were not approved or published legal documents. The earlier privacy audit is historical evidence only. Google OAuth remains unauthorized until the legal foundation is recovered, reviewed, and implemented. |
| `governance` | Founder-only platform authority, platform-wide permission policy, release approval and governance audit. Release authorization must bind to the exact release candidate, source revision, artifact digest, and target environment. Deployment infrastructure independently verifies authorization. Rollback requires founder authorization. Emergency releases do not bypass founder authorization. No signing, key management, release automation, or governance interfaces are implemented in this stage. |

### Domain ownership boundaries (proposed)

**Learning owns:**
- Subjects and learning resources.
- Lessons and explanations.
- Instructional activities.
- Learning paths and progression.
- Learning-related content and version history.

**Exams owns:**
- Examination programmes.
- Examination question banks.
- Questions and question versions.
- Answer options and marking rules.
- Examination attempts and attempt items.
- Scoring and completed results.
- Regrading operations and their audit history.

**Academic Intelligence owns:**
- Progress analysis.
- Performance trends.
- Learning and examination insights.
- Derived analytical views and snapshots.

Academic Intelligence must not own or silently modify source examination data. A question used within an instructional activity may be represented in Learning as an activity or reference; the canonical examination question and marking history remain owned by Exams.

**Identity** enforces applicable legal registration and access gates using legal-owned acceptance and document-version information, but does not own legal policy or document lifecycle.

**Institutions** owns institutional memberships and institution-scoped roles and authority. Avoids duplicate sources of truth for permissions.


## How to create a future module

1. **Wait for founder approval.** No module is created or implemented without an approved stage.
2. Create `src/modules/<name>/` with a public `index.ts` (or `api.ts`) exporting the module's public surface.
3. Keep private implementation files under `src/modules/<name>/internal/` and server-only DB/business files under `src/modules/<name>/server/`; these are off-limits to other modules.
4. Define domain types, validation schemas, domain-specific Drizzle schema/table definitions, typed database queries/repositories, and business logic inside the module only.
5. Export only what other modules need to consume. Never export raw tables or private DB details.

## Ownership and communication rules

- A module owns its data, domain-specific Drizzle schema/table definitions, typed database queries/repositories, and domain business logic. Domain definitions must not be relocated into infrastructure.
- No other module reads or writes its tables directly.
- Cross-module communication uses the target module's public exports only.
- Private implementation imports across modules are prohibited (see `docs/architecture/module-boundaries.md`).
- Modules never import database drivers directly. Modules may depend on the infrastructure's approved database client interface (narrow public `src/infrastructure/database` surface for shared technical infrastructure: client/connection/transaction helpers/types).
- App routes and server actions call module public APIs. Client components never access database code. Keep database-facing code server-only.

## Narrow technical exception (schema composition)

- The normal dependency rule is that infrastructure does not import product modules, but this is not an absolute prohibition.
- Infrastructure may import approved module schema exports exclusively for central schema registry composition and migration tooling (`src/infrastructure/database/schema/index.ts`).
- Infrastructure must never import module business services, repositories, or domain workflows.
- Infrastructure must never own product-domain business logic.
- This arrangement must not create circular dependencies.

## Preventing duplicated business logic

- If logic is shared between two modules, promote it to `src/lib/` (domain-neutral utility) or to a shared module, never duplicate it.
- Validation schemas are defined once and reused.
- Domain types are exported from their owning module and imported by consumers — never redefined locally.
- When in doubt, add the shared concern to `src/lib/` rather than copying it into multiple modules.

## Database file conventions (future, when approved)

- Module-owned domain-specific Drizzle schema/table definitions: `src/modules/<name>/server/schema.ts` (or `src/modules/<name>/server/schema/`).
- Module-owned typed database queries/repositories: `src/modules/<name>/server/queries.ts` (or `src/modules/<name>/server/queries/`).
- All DB-facing module files are server-only and never imported by client components.

## Gating

Product functionality is implemented only in separately approved stages. Empty placeholder modules are not created preemptively. The existence of a module name in this document does not authorise implementation.

## Deferred decisions (explicitly unapproved)
- PostgreSQL installation and database creation.
- Drizzle base dependencies and configuration exist; product-domain schema definitions and migration generation/application are outstanding.
- Public registration opening, email-verification transport, and legal/safeguarding policy.
- Identity/session schema.
- UUID versus integer ID strategy.
- Product-domain tables.
- Deletion and retention policies.
- Production hosting/provider.
- Paid services and subscriptions.

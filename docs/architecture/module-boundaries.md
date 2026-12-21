# NORTH Module Boundaries

## Purpose

This document defines the responsibility, ownership, and communication rules for every product module in the NORTH modular monolith. It exists to keep modules independent, prevent accidental coupling, and ensure product functionality is implemented only in separately approved stages.

## Approved modules

| Module | Responsibility |
|---|---|
| `identity` | Account identity foundation. Holds email and account-level timestamps. Authentication (passwords, sessions, sign-in/sign-up) is a future, separately approved stage — not implemented here. |
| `students` | Student profiles. Profile data linked to an identity record. Explicitly separate from account identity. |
| `learning` | Learning content, subjects, and the learning loop (EXPLORE → THINK → TEST → REFLECT → ADAPT). |
| `exams` | Examination centre. JAMB, WAEC and NECO focus. |
| `study` | Study Studio. |
| `intelligence` | Academic intelligence and progress measurement. |
| `tutor` | AI tutor. Terry only (male identity locked). |
| `community` | Moderated discussion boards. No DMs at launch. |

## Proposed future architectural domains — not yet approved for implementation

The following domains are proposed architectural boundaries. They are **not** approved modules, not implemented modules, and not existing modules. Implementation requires separate founder approval.

| Domain | Proposed responsibility |
|---|---|
| `legal` / `compliance` | Legal document identifiers and versions, document lifecycle and publication history, legal acceptance records and evidence, required re-acceptance rules, legal-document version status. Does not enforce registration gates (identity enforces gates using legal-owned acceptance data). Earlier Legal Foundation v1 drafts existed in a previous NORTH project phase but are not present in the current workspace or Git history; recovery or founder-provided source material is required. Earlier drafts were not approved or published legal documents. The earlier privacy audit is historical evidence only. Google OAuth remains unauthorized until the legal foundation is recovered, reviewed, and implemented. |
| `governance` | Founder-only platform authority, platform-wide permission policy, release approval and governance audit. Release authorization must bind to the exact release candidate, source revision, artifact digest, and target environment. Deployment infrastructure independently verifies authorization. Rollback requires founder authorization. Emergency releases do not bypass founder authorization. No signing, key management, release automation, or governance interfaces are implemented in this stage. |

### Domain ownership boundaries (proposed)

**Learning owns:**
- Subjects and learning resources.
- Lessons and explanations.
- Instructional activities.
- Learning paths and learning progression.
- Learning-related content and its version history.

**Exams owns:**
- Examination programmes.
- Examination question banks.
- Examination questions and question versions.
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


## Module ownership

Each module owns:

- Its domain entities and validation rules.
- Its business logic and domain services.
- Its domain-specific Drizzle schema/table definitions (future, when approved).
- Its typed database queries/repositories (future, when approved).
- Its public API surface (exported functions/types from a module index).

No module owns another module's data. Domain definitions must not be relocated into infrastructure. Cross-module reads/writes go through the target module's public API, never through direct imports of private implementation files and never through direct access to another module's tables.

## Permitted cross-module communication

- Module A may import the public exports of Module B (from `modules/b/index.ts` or `modules/b/api.ts`).
- Module A must **never** import from `modules/b/internal/*`, `modules/b/server/*` private files, or any non-public path.
- Modules communicate via function calls and shared types, not via shared mutable state or direct database table access across module boundaries.
- App routes and server actions call module public APIs. Client components never access database code.

## Database ownership and access rules (future stage, not implemented)

- `src/infrastructure/database/` owns the PostgreSQL connection/connection pooling, shared Drizzle client, migration tooling and configuration, the central schema registry, and shared technical transaction helpers.
- Each product module owns its domain-specific Drizzle schema/table definitions and typed database queries/repositories for its own data.
- Modules may depend on the infrastructure's approved database client interface (narrow public surface, e.g. shared client/transaction helpers/types). Modules must never import `pg` or database drivers directly.
- Modules must never query another module's tables directly. Cross-module data access goes through the target module's public API only.
- **Narrow technical exception:** the normal dependency rule is not an absolute prohibition on infrastructure importing modules. Infrastructure may import approved module schema exports exclusively for central schema composition and migration tooling. Infrastructure must never import module business services, repositories, or domain workflows, and must never own product-domain logic. This arrangement must not create circular dependencies.
- No database access is allowed from client components or from `app/` UI code. Keep database-facing code server-only.

## Private implementation imports prohibited

Every module may keep private implementation files (e.g. `modules/learning/internal/validator.ts` or server-only DB files). These are off-limits to all other modules. Violating this rule creates hidden coupling and breaks the modular boundary.

Violations include:
- `import { ... } from "@/modules/learning/internal/..."`
- `import { ... } from "@/modules/learning/server/queries"`
- `import { ... } from "@/modules/learning/private-helper"`
- Direct file imports bypassing a module's public index

## Identity separated from student profiles

`identity` and `students` are distinct modules. A student profile references an identity record by foreign key; it does not duplicate identity data. Authentication concerns (passwords, sessions, tokens) belong to a future auth stage and are not part of either module in Stage 0B.1.

## Product functionality gated by approval

No product module functionality is implemented in this stage. Module directories under `modules/` may not exist yet. When a stage is approved (e.g. Study Studio, Exam Centre), its module is created and implemented. Empty placeholder modules are not created preemptively.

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

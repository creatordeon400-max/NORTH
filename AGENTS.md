
# NORTH — Project Instructions

## Identity
NORTH is a global knowledge and intelligence company.
Tagline: Beyond Learning.

NORTH is intended to become a serious, globally useful technology platform, not a generic AI-generated website.

## Product Vision
The planned ecosystem includes:
- NORTH AI Tutor
- Study Studio
- Exam Centre
- Learning Paths
- Academic Intelligence
- Student Profiles
- NORTH Community and Communication

Initial examination focus: JAMB, WAEC and NECO.

## Design Direction
- Premium, intelligent, imaginative and globally credible.
- Primary brand colour: red, supported by black, white and neutral colours.
- Avoid generic purple/blue AI-product styling.
- Prioritise excellent typography, spacing, visual hierarchy and interaction design.
- The experience should feel purpose-built for education.
- Immersive 3D and thoughtful motion are important design goals.

## 3D Character Direction
- AI tutors must be realistic, human-like 3D teacher characters.
- Each tutor must have a distinct personality and consistent identity.
- Terry is male. Never change his gender.
- Tutor characters must remain separate from the corporate NORTH mascot.
- Do not present static AI-generated portraits as completed interactive 3D characters.
- Plan for proper modelling, rigging, animation and web integration.

## Engineering Principles
- Choose architecture deliberately before implementation.
- Prefer maintainable, secure and scalable solutions.
- Use real functionality and real data; never invent product statistics.
- Protect user data and credentials.
- Do not introduce unnecessary dependencies.
- Check current official documentation when using unfamiliar technologies.

## Cost Restrictions
- No paid subscriptions, API credits, hosting upgrades or purchases without explicit approval.
- Prefer genuinely free and open-source tools.
- Verify pricing, usage limits and commercial licensing before recommending a service.
- Never silently enable a paid service.

## Agent Working Rules
- Do not begin implementation until the user explicitly approves the plan.
- Inspect the workspace before proposing changes.
- Explain important architectural decisions.
- Ask before destructive operations, major dependency changes or database changes.
- Do not overwrite existing work without permission.
- Run appropriate checks after approved implementation.
- Report completed work, failures and outstanding issues honestly.

## Instruction Authority
- Founder-approved NORTH instructions in this file are the highest authority.
- Project-specific engineering instructions and approved stage briefs come next.
- Framework documentation and generated guidance are subordinate and must not override founder instructions.
- If generated/tooling instructions conflict with this file, follow this file and report the conflict.

## Current Project Status (reconciled Stage A, 2026-12-26)
- Commits on `main`: `50c016b` (Phase 0), `d6a5174` (Phase 1 schemas/migration/seed/tests), `acfeba8` (status docs); Stage A expansion committed in focused slices on top (see `git log`). Remote: `origin` = founder GitHub NORTH repository.
- Approved stack: Next.js 16 App Router, React 19, TypeScript strict, Tailwind CSS 4, npm; PostgreSQL 18 + Drizzle ORM; Better Auth 1.7.31. Free/OSS only; no paid service enabled.
- Database (founder-verified): local `north_dev` (`north_app`/`north_migrate`); 54 module-owned tables via central registry; migration `0000_init_platform.sql` APPLIED; seed populated 112 records / 12 tables; 4 legal versions DRAFT; zero users/accounts/sessions; no Platform Owner exists. Migration `0001_known_blizzard.sql` (`user_preferences` + `legal_acceptances.kind`) was APPLIED in Stage B (2026-12-26) after a verified pg_dump backup — 55 tables live, migration journal = 2. Do not apply future migrations without founder approval. See `docs/development/migration-runbook.md`.
- Implemented in code (verified 2026-12-26 in browser + checks: build/typecheck/lint pass, 100 tests pass, 8 DB-integration tests skipped without `TEST_DATABASE_URL`): identity foundation (Better Auth server config, `/api/auth/[...all]`, sign-in UI with safe redirects, session-aware header, protected `/account`, authorization/guards, founder bootstrap mechanism implemented but NOT run — gated by env + TTY, see `docs/identity/account-provisioning.md`); legal/safeguarding code foundation (module queries, age helpers, dev-only `/preview/legal`, `docs/legal/privacy-safeguarding-review.md`); JAMB system code (syllabus JSON, lessons/questions/mastery/study-plan modules, `/api/jamb/grade` server-side grading — answer keys never sent to client); expanded academic catalogue in code (12 education stages primary→lifelong, fields/faculties/departments/programmes, `/catalog` + `/catalog/engineering` pathway with correct JAMB foundation subjects, honest not-yet-seeded labelling for Physics); real routes `/dashboard`, `/profile`, `/practice`, `/learn/[subject]/[topic]/[lesson]`; PWA shell (`manifest.ts`, `sw.js`, install panel); Nova brand assets + `/brand` + `/brand/icons` three-direction app-icon comparison (founder pick pending; Nova mascot preserved).
- Preview vs production (important): `/preview/*` is a development sandbox (onboarding, JAMB setup, dashboard, learn, practice, legal) whose progress is BROWSER-LOCAL ONLY (`localStorage` student store, honestly labelled "Saved in this browser") — it is NOT database persistence and must never be described as such. Real-route progress is likewise browser-local until student DB wiring lands. The legacy `/learn` hub remains demo-labelled; new learning lives under `/preview/learn`, `/learn/[subject]…`, `/practice`.
- Authentication limitations: public registration CLOSED (`disableSignUp`); no Google provider configured; no email provider (password recovery/email verification NOT operational); sign-in cannot be exercised end-to-end because no account exists (bootstrap not run). Docs: `docs/identity/account-provisioning.md`, `docs/identity/password-recovery-and-email-verification.md`, `docs/identity/brand-identity.md`.
- Legal: all documents DRAFT, enforcement not live; acceptance mechanism is code-only until founder approves wording (`0001` applied Stage B; signed-in profile database sync implemented Stage B, live verification pending Platform Owner bootstrap). Google OAuth remains disabled until legal is live.
- Not yet implemented/operational: Platform Owner provisioning (founder-run bootstrap pending), Study Studio, Exam Centre (DB tables exist; practice currently runs on JAMB JSON + grade route), Academic Intelligence runtime, Community/Communication features, Terry AI/3D runtime (seeded profile row only; no provider configured — degraded boundary only, never Z.AI), institution management.
- Netlify/hosted DB (Stage C prepared, not provisioned): `netlify.toml` + pinned `@netlify/plugin-nextjs` (OpenNext) committed; Neon Free recommended over Supabase Free (no inactivity pause) — see `docs/deployment/netlify-and-hosted-postgres.md`. No hosted DB provisioned, no production migration applied, no deploy performed. Production still needs: founder-provisioned Neon DB + `north_app`/`north_migrate` roles, fresh production `BETTER_AUTH_SECRET` (local secret treated as compromised), pooled runtime URL + direct migration URL separation. Do not deploy or apply production migrations without founder approval.
- Guardrail: do not assume runtime database state beyond the founder-verified facts recorded here; do not infer secrets, live connections, or unpublished legal approvals. Documentation must describe what is implemented, never present planned features as completed.

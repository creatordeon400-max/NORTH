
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

## Current Project Status
Stage 0A foundation has been explicitly approved by the founder and implemented (foundation only).
- Approved stack (Stage 0A): Next.js App Router, React, TypeScript, Tailwind CSS, npm.
- Current state: minimal application shell/foundation exists; no product features are implemented.
- Database direction: PostgreSQL with Drizzle ORM. PostgreSQL and the local `north_dev` database with `north_app` and `north_migrate` roles were established and their logins tested. Drizzle infrastructure files and configuration exist in `src/infrastructure/database/` and `drizzle.config.ts`. No product-domain database schemas or tables have been implemented. No product-domain migration files have been generated or applied. No database connection was initiated during Stage 0B.6 verification. Do not infer current connection activity from historical login tests.
- Not yet implemented: product-domain database schemas and tables, authentication, AI provider integrations, Terry 3D integration, Study Studio, Exam Centre, Learning Paths, Academic Intelligence, Student Profiles, or Community/messaging features.
- Do not assume product-domain database tables, applied migrations, or running database connections exist merely because Drizzle infrastructure tooling is present.

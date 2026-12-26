# NORTH

**Beyond Learning.**

NORTH is a global knowledge and intelligence company building a serious, education-focused platform.

## Current status (reconciled Stage A, 2026-12-26)

- Commits on `main`: `50c016b`, `d6a5174`, `acfeba8`, plus Stage A slices (see `git log`). Stack: Next.js 16 App Router, React 19, TypeScript strict, Tailwind CSS 4, npm, PostgreSQL 18 + Drizzle ORM, Better Auth 1.7.31.
- Database (founder-verified): 54 domain tables; migration `0000` applied to local `north_dev`; seed populated 112 records / 12 tables; four legal versions remain DRAFT; zero users; no Platform Owner exists. Migration `0001_known_blizzard.sql` was **applied in Stage B (2026-12-26)** after a verified backup (55 tables live).
- Verified 2026-12-26 (`next build`, typecheck, lint, tests pass; 8 DB-integration tests skipped without `TEST_DATABASE_URL`): identity foundation (sign-in UI, safe redirects, session-aware header, protected `/account` → `/sign-in?redirect=%2Faccount`, registration CLOSED, founder bootstrap implemented but not run, no email provider so recovery/verification not operational); legal/safeguarding code foundation (documents still draft, enforcement not live); JAMB code (syllabus JSON, mastery/study-plan engines, server-side grading at `/api/jamb/grade`); academic catalogue code (12 stages primary→lifelong, `/catalog`, `/catalog/engineering`); real routes `/dashboard`, `/profile`, `/practice`, `/learn/[subject]/[topic]/[lesson]`; PWA shell; Nova brand + `/brand/icons` three-direction comparison (founder pick pending).
- Honesty boundaries: `/preview/*` is a development sandbox with **browser-local** progress only (`localStorage`, labelled "Saved in this browser") — not database persistence. Legacy `/learn` hub remains demo-labelled. Terry has a seeded profile row only — no AI provider or 3D runtime exists. Study Studio, Exam Centre runtime, Academic Intelligence, Community features are not operational yet (schemas/queries exist).
- Netlify/hosted DB (Stage C): `netlify.toml` + pinned Next.js plugin prepared; Neon Free recommended (see `docs/deployment/netlify-and-hosted-postgres.md`). Hosted DB not yet provisioned by founder; do not deploy or migrate production without founder approval.

## Development

```bash
npm install
npm run dev
```

Open NORTH at:

- Primary: http://north.localhost:3000
- Fallback: http://localhost:3000

`north.localhost` resolves to loopback in modern browsers; no hosts-file change is normally required. The `dev` script binds to `127.0.0.1` (local only, not publicly exposed). Keep localhost working as a fallback.

## Checks

```bash
npm run lint
npm run typecheck
npm run build
```

## Notes

- Pilot subjects: English, Mathematics, Biology and Chemistry.
- Initial examinations: JAMB, WAEC and NECO.
- AI tutor: Terry (identity locked; not operational in this stage).
- Preserve founder decisions and AGENTS.md authority for all project work.

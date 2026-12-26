# JAMB Study System — Data and Implementation Audit

Scope: the JAMB study system stage (subjects: Use of English, Mathematics, Chemistry, Physics; 10-week preparation programme; six focused hours daily; four subject tutors; shared teaching engine; question engine; topic mastery tracking; spaced revision; provider-neutral AI boundary; study UI routes Today / Learn / Practice / Revision / Progress).

This audit records what is reusable, what is incomplete, what already exists in the database, what is new, and what migration is proposed (none in this stage).

## Reusable

Existing product modules, database tables, UI, design tokens and test infrastructure that the JAMB study system can reuse without duplication:

- `identity` — account identity foundation (email/password, sign-in UI, session-aware header, protected `/account`). Auth is server-side via Better Auth 1.7.31.
- `students` — student profiles (separate from identity).
- `learning` — subjects, topics, lessons, learning questions, question options, lesson steps, path enrolments, lesson progress, step attempts. Includes the demo JAMB Preview data (hardcoded, not syllabus-derived).
- `exams` — exam programmes, programme subjects, question banks, exam questions, question versions, question options, exam sessions, exam attempt items, regrade records.
- `study` — note folders, study notes, flashcards, flashcard decks, flashcard reviews, study documents, saved resources.
- `intelligence` — mastery snapshots, recommendations, student achievements.
- `tutor` — tutors, tutor conversations, tutor messages (Terry only; no live AI provider is configured).
- `community`, `communication`, `governance`, `legal` — existing foundations (community moderation, legal documents/versions/acceptance records, governance audit).
- UI: design tokens in `src/app/globals.css` (NORTH Red `#c81e2a`, Ink, Gallery White, Studio Mist; utility classes such as `.container-shell`, `.section-pad`, `.surface-card`, `.btn-primary`), existing routes `/`, `/learn`, `/learn/[subject]`, `/practice`, `/preview`, `/sign-in`, `/account`, `/dashboard`, `/download`, `/brand`.
- Test infrastructure: vitest (node environment, `src/**/*.test.ts`), `npm run typecheck`, `npm run lint`, `npm run build`.

Database tables (all currently defined in module schema files; no new tables exist for this stage):

- identity: `user`, `session`, `account`, `verification`
- students: `student_profiles`
- learning: `subjects`, `topics`, `lessons`, `learning_questions`, `learning_question_options`, `lesson_steps`, `path_enrolments`, `lesson_progress`, `step_attempts`
- exams: `exam_programmes`, `exam_programme_subjects`, `question_banks`, `exam_questions`, `exam_question_versions`, `exam_question_options`, `exam_sessions`, `exam_attempt_items`, `regrade_records`
- study: `note_folders`, `study_notes`, `flashcards`, `flashcard_decks`, `flashcard_reviews`, `study_documents`, `saved_resources`
- intelligence: `mastery_snapshots`, `recommendations`, `student_achievements`
- tutor: `tutors`, `tutor_conversations`, `tutor_messages`
- legal: `legal_documents`, `legal_document_versions`, `legal_acceptances`
- governance: `audit_logs` (plus other governance tables found in the schema inventory)

## Incomplete

What the JAMB study system still needs (from the implementation brief):

- No verified syllabus ingestion for the four subjects: Use of English (3 topics), Mathematics (23 topics), Chemistry (18 topics), Physics (39 topics). Each topic needs contents and objectives; the data is now extracted and staged (see `src/modules/jamb/syllabus-data.json`) but not yet wired into any module or database.
- No ten-week study plan engine (10 weeks, 360 focused minutes per day: English 75, Mathematics 90, Chemistry 90, Physics 90, daily recall 15) and no daily session generation.
- No subject-specific lesson experiences, worked examples, or practice-question generation for the four subjects.
- No server-side grading path for new questions (existing `exams`/`learning` grading infrastructure is present but not yet connected to the new syllabus-derived questions).
- No topic mastery tracking rules wired: topic states (Not started / Learning / Needs revision / Mastered), mastery requires >= 80% accuracy across two separate attempts, spaced revision offsets 1, 3, 7, 14 days.
- No question provenance model (verified official JAMB / original NORTH practice / demonstration) and no protection rule that answer keys are server-side only.
- No provider-neutral AI integration boundary; no live AI provider is configured, so tutor conversations for the four subject specialists must degrade safely without inventing AI responses.
- No study UI routes Today / Learn / Practice / Revision / Progress (existing `/preview` JAMB demo pages are static/hardcoded and not part of the real journey).
- The English prescribed reading text ("Wounds to Wings") is not encoded in the syllabus data yet.

## Existing DB

See "Reusable" for the table inventory. No new database tables are defined for this stage.

## New implementation

New files (no existing functionality is duplicated):

- `src/modules/jamb/index.ts` — public module surface: the staged syllabus data (`jambSyllabus`), subject lookup (`getJambSubject`), and data validation (`validateJambSyllabus`: expected topic counts 3/23/18/39, at least one content and one objective per topic, objectives unique within each topic, sequential topic numbers, general objectives present, lastChecked verification date present).
- `src/modules/jamb/syllabus-data.json` — extracted syllabus data for the four subjects (source: https://jambsyllabus.com/english-language/, /mathematics/, /chemistry/, /physics/), with per-topic contents and objectives, general objectives, recommended texts, FAQs and lastChecked date (2026-12-06 for all four).
- `src/modules/jamb/index.test.ts` — validation tests for the data invariants.
- Planned (later stages, not built yet): ten-week study plan engine, mastery + spaced revision engine, question engine with provenance and server-side grading, provider-neutral tutor boundary, and the study UI routes.

## Proposed migration

None in this stage. Migration preparation is explicitly out of scope; existing Drizzle migration files are not applied by this stage, and no database access is performed by the new code.

## Syllabus source and verification status

- Source pages: https://jambsyllabus.com/english-language/, https://jambsyllabus.com/mathematics/, https://jambsyllabus.com/chemistry/, https://jambsyllabus.com/physics/
- Last checked: 2026-12-06 (per page footers).
- Revision notes (from page FAQs):
  - Use of English: revised on IBASS (2 December 2026) — Section A renamed from "Comprehension and Summary" to "Comprehension"; Lexis and Structure and Oral Forms unchanged.
  - Chemistry: revised on IBASS (7 October 2026) — Air and Water restored as separate topics; Nuclear Chemistry part of Atomic Structure and Bonding.
  - Physics: revised on IBASS (7 October 2026) — 39 topics; Introduction to Fibre Optics and Lasers removed; Work, Energy and Power moved before Friction.
  - Mathematics: no change (re-issued PDF on IBASS).
- Live IBASS confirmation (https://ibass.jamb.gov.ng/e-syllabus) could not be performed (JS-only); the staged data is mirrored from jambsyllabus.com, which states it is verified against IBASS for the 2027 UTDE.
- The staged data must not be presented as "official JAMB" content without noting the source; original NORTH questions are kept separate from verified JAMB questions (provenance labels).

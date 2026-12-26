# LEGAL, PRIVACY & SAFEGUARDING FOUNDATION — Founder Review Record

Status: prepared (schema and query foundations only; nothing applied to the database
until the founder approves the migration).

## Implemented foundations

- Versioned legal documents: `legal_documents` and `legal_document_versions`
  (version numbers, markdown bodies, draft | published | superseded status).
- Four document keys: `terms`, `learning`, `privacy`, `cookies`
  (Terms of Service, Privacy Policy, Learning Terms, Cookie Notice).
- Document acceptance records in `legal_acceptances`, now kind-distinct
  (`kind`: `terms` | `learning` | `privacy` | `cookies`) so acceptance is recorded
  per document kind rather than as a single combined consent.
- Optional, separate user preferences for `processing_consent` and
  `cookie_preferences` (new `user_preferences` table).
- Age-aware onboarding foundation: student profile reuse (`date_of_birth`,
  `guardian_consent_given`, `class_level`, `school_name`, `onboarding_completed_at`)
  plus `computeAgeYears` and `getStudentSafeguardingState` helpers. No age
  threshold or safeguarding rules are invented here.
- Security and authorization rules:
  - Acceptance records are scoped to the authenticated user (`userId` from the
    session; `recordLegalAcceptance` takes the user id as input and callers must
    pass the session user id).
  - `recordLegalAcceptance` only allows acceptance of versions whose status is
    `published`; current seeded versions are drafts, so no acceptance can
    currently be recorded.
  - Acceptance records are append-only: rows are never updated or deleted by
    application code.
  - Re-recording the same version for the same user is idempotent (returns the
    existing record instead of duplicating it).
  - Public registration stays closed (`disableSignUp: true`); no account flows
    were activated.
- Internal dev-only previews under `/preview/legal` (document list and document
  detail). The preview gate makes these unavailable in production.

## Constraints and founder decisions still required

- All four seeded legal documents remain drafts. Publication, document wording,
  the legal age threshold, jurisdiction handling and any safeguarding policy
  decisions are founder decisions and are not implemented.
- The schema changes (the `kind` column on `legal_acceptances` and the new
  `user_preferences` table) are prepared as a Drizzle migration only. The
  migration has NOT been applied to the database.
- Accepting the Terms of Service is not treated as consent to optional data
  processing; processing consent and cookie preferences are separate,
  optional preferences.

# PASSWORD RECOVERY AND EMAIL VERIFICATION

Status: documented architecture only. Neither flow is operational in the
current build; no email provider is configured, so no recovery or
verification email can currently be sent.

## Verified endpoint surface (Better Auth, route prefix `api/auth`)

Probed against the running dev server:

| Endpoint | Behaviour in current build |
| --- | --- |
| `GET /api/auth/get-session` | Returns `null` JSON when no session; session data when a session cookie is present. |
| `POST /api/auth/sign-in/email` | Email + password sign-in (registration disabled). |
| `POST /api/auth/sign-out` | Ends the session (cookie invalidation). |
| `POST /api/auth/reset-password` | Route exists (body validation applies), but a reset token can only be obtained through the password-reset request flow. |
| `POST /api/auth/forgot-password` | **Not registered** (404). Password recovery request is unavailable. |
| `POST /api/auth/send-verification-email` | Route exists (email is required), but no email provider is configured. |
| `GET /api/auth/verify-email` | Route exists (token is required); token issuance is not available because no recovery/verification emails are ever sent. |
| `POST /api/auth/sign-up/email` | Route exists but registration is disabled (`disableSignUp: true`). |

## Current limitations

- No email provider is configured (`.env.local` contains no SMTP/email
  provider settings), so reset and verification emails cannot be sent.
- No password-reset request flow (`forgot-password`) exists, so the
  `reset-password` endpoint is unreachable.
- The `verification` table exists (Better Auth schema), but there is no code
  that creates verification records or sends verification emails.
- `requireEmailVerification` is not set in the Better Auth configuration,
  so verification is not enforced for sign-in.
- The sign-in UI intentionally shows "Password recovery is not available
  yet." and no registration.

## Proposed architecture (founder decision required)

- A founder-controlled email provider integration (free/open-source SMTP
  or an equivalent free service) configured via environment variables.
- Enable the Better Auth password-reset and email-verification flows
  (`forgot-password`, `reset-password`, `send-verification-email`,
  `verify-email`) only after the founder approves the legal basis for
  recovery and verification emails.
- Enforce email verification per the founder's safeguarding decision
  (`requireEmailVerification`).
- Do not enable any flow that could create accounts publicly (registration
  stays closed until the founder re-opens it).

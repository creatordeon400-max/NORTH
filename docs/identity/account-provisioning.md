# ACCOUNT PROVISIONING

Status: the founder-only bootstrap mechanism is implemented and covered by unit
and database-gated integration tests, but it has not been run. The live database
contains zero users, accounts and sessions, and no Platform Owner exists, so the
founder identity required for any provisioning has not been established. Public
registration remains closed. This is a pending, founder-authorized action, not a
completed feature.

## Implemented: founder-only bootstrap

- `src/modules/identity/server/bootstrap.ts` — `assertBootstrapGate`,
  `assertPasswordPolicy`, `promptMaskedPassword`, `promptConfirmedPassword`,
  `runBootstrap` and `bootstrapFounder`.
- `scripts/bootstrap-founder.ts` — CLI entry; `--verify-terminal` runs only
  the masked prompt verification mode (non-destructive), otherwise it runs
  the bootstrap; exits non-zero with the refusal message when the gate or
  the TTY requirement fails.
- `src/modules/identity/server/bootstrap.test.ts` — unit tests covering the
  gate, the password policy, the TTY requirement, the masked prompt
  configuration (explicit `terminal: true` with a silent output), the
  cancellation paths (interface close/EOF/Ctrl-C, terminal restoration via
  `rl.close()`), the confirmation prompt, the non-destructive
  `--verify-terminal` mode (match/mismatch reports, EOF/Ctrl-C safety, no
  database access), preconditions, and the success path with a fake DB.
- `src/modules/identity/server/bootstrap.integration.test.ts` — 5
  database-gated integration tests (creation, one-shot refusal, founder email
  refusal, platform-owner refusal, and a real sign-in/session for the created
  account). Skipped unless `TEST_DATABASE_URL` is set to a dedicated test
  database; the suite refuses `TEST_DATABASE_URL` values that resolve to the
  development database (same user, password, host, port and database), and it
  never creates databases or runs migrations.
- `src/modules/identity/server/test-database-guard.test.ts` — unit tests for
  the development-database guard (exact and alternate-representation refusal).
- `src/modules/identity/server/test-database-cleanup.test.ts` — unit tests for
  the targeted cleanup (only the created user rows and their audit rows).

### Gate

`assertBootstrapGate` refuses unless all of the following hold (read from
`process.env` at runtime):

- `NODE_ENV` is not `production`;
- `NORTH_BOOTSTRAP_ENABLED` is exactly `"true"`;
- `NORTH_BOOTSTRAP_EMAIL` is exactly `creatordeon400@gmail.com`.

Refusals are explicit `BootstrapRefusedError` messages. No bootstrap values are
written into the repository or `.env.local`.

### Password

- Masked TTY-only prompt (`promptMaskedPassword` requires both stdin and
  stdout to be a TTY, and creates the readline interface with
  `terminal: true` so the tty driver does not echo typed characters; the
  interface output is a silent stream): asked twice, with equality checked.
- Policy: 12–128 characters, matching the Better Auth `emailAndPassword`
  policy (`minPasswordLength: 12`, `maxPasswordLength: 128` in
  `src/modules/identity/server/auth.ts`); the parity is asserted in
  `auth.test.ts`.
- The plaintext password is never logged or written to disk. It is hashed with
  `hashPassword` from `better-auth/crypto` before any insert.

### Atomic, one-shot transaction

`runBootstrap` executes inside a single DB transaction:

1. Acquires `pg_advisory_xact_lock(4242)` to serialize concurrent boots.
2. Refuses if any user has `role = "platform_owner"` (the message contains
   "Bootstrap already completed").
3. Refuses if the founder email already exists.
4. Refuses if an `audit_logs` row with `action = "account_provisioned"` already
   exists.
5. Inserts the user (`role: "platform_owner"`, `emailVerified: false`, name
   from the email local part), the credential account (`providerId:
   "credential"`, `accountId` and `userId` set to the new user id, `password`
   = hash), and the audit record (`action: "account_provisioned"`, `entityKind:
   "user"`, `entityId` = new user id, `actorUserId: null`, metadata
   `{ email, method: "bootstrap" }`).

Any error rolls back. After a successful run the audit row prevents a second
bootstrap, and the mechanism is not remotely invocable: there is no HTTP route,
no admin plugin, and public registration is closed.

### Email verification

The bootstrap deliberately sets `emailVerified: false`. No email provider is
configured, so verification cannot be sent; verification must be completed
out-of-band once an approved provider exists (see
`docs/identity/password-recovery-and-email-verification.md`). A verified founder
is a founder decision, not something the bootstrap should assume.

## Running it (founder-only, manual, out of band)

The values below are documented here only; do not put them in `.env.local` or
commit them.

- `NORTH_BOOTSTRAP_ENABLED=true`
- `NORTH_BOOTSTRAP_EMAIL=creatordeon400@gmail.com`
- Ensure `NODE_ENV` is not `production`.
- Suggested command form (not run automatically by this project):
  `npx tsx --env-file=.env.local scripts/bootstrap-founder.ts`, with the two
  variables exported in the shell for that one command.
- Terminal verification mode (non-destructive; for testing the masked prompt
  interaction in a real terminal):

  `npx tsx --env-file=.env.local scripts/bootstrap-founder.ts --verify-terminal`

  This mode requires the same gate variables but never invokes the founder
  bootstrap: it prompts for a harmless temporary test password twice (masked),
  reports only whether the two entries match (`Password entries match`), never
  prints either password, and never opens a database connection or creates or
  modifies any record. Ctrl+C, Ctrl+D/EOF, or a mismatched confirmation exit
  cleanly with an error.
- The command prompts for the password twice (masked). The gate and TTY
  checks run before any database access. The transaction's precondition
  refusals (bootstrap already completed, founder email already exists, bootstrap
  already recorded) run inside the transaction: they read the guard rows,
  roll back, and write no rows; any error rolls back.

Guardrails:

- Run only against a database whose schema you have verified (migration
  `0001_known_blizzard.sql` remains unapplied and must not be assumed present)
  and after taking a backup.
- Do not run it against `north_dev` as part of automated setup, and do not run
  it in production.
- Do not re-run after success; the audit record makes a second run refuse.
- This is the only privileged creation path. Do not add a public route, admin
  plugin or default account to work around it.

Verified refusal behaviour (safe to exercise, no DB access):

- Missing flag: `NORTH_BOOTSTRAP_ENABLED must be "true"`.
- Wrong email: `NORTH_BOOTSTRAP_EMAIL must be "creatordeon400@gmail.com"`.
- Production: `Bootstrap is only available outside production`.

## Blocker: no founder identity is established in the live database

Controlled provisioning requires an already authorized Platform Owner (the
`platform_owner` role, server-owned, exact match only). The bootstrap machinery
exists to establish that first identity out of band, but it has not been
authorized or run:

- The live `north_dev` database contains zero rows in the `user` table (verified
  by direct query: `SELECT ... FROM "user"` returned no rows).
- Therefore no session can exist, no user can hold `platform_owner`, and no
  Platform Owner can authorize general provisioning.
- The seed (`scripts/seed.ts`) contains no user or platform_owner rows.
- No founder credentials or founder identity exist in the repository or
  environment (checked `.env.local` key names; no founder email, password, or
  role value is present).

Per the project rules, no default founder account may be invented. General
account provisioning is therefore blocked until the founder establishes the
founder identity (for example, a founder-controlled one-time, out-of-band
Platform Owner creation), after which provisioning can only run through
server-side actions guarded by `requirePlatformOwner` / `isPlatformOwner`, with
audit records in the existing `audit_logs` table (governance schema) that never
include secrets.

## Proposed secure design for general provisioning (founder decision required)

Account provisioning beyond the founder should be founder-controlled only:

- Provisioning is performed by an internal, founder-run operation (for example
  a script run manually with credentials supplied from a secret store), not
  through a public HTTP route.
- New users are created server-side, with the server-owned `role` field (default
  `"student"`); the role is never accepted from client input.
- No hardcoded credentials, no seeded default accounts, no public admin route,
  and no self-service privileged role grants.
- The founder must decide who may provision accounts, where the provisioning
  credentials come from, and whether email verification is required at creation
  time.

## Related decisions still required

- Legal, safeguarding and email-verification decisions for new accounts (see
  `docs/legal/privacy-safeguarding-review.md`).

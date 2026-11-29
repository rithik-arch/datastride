# I01 · Seed demo accounts and implement login

## Outcome

Provide a simple server-side login for the four assessment identities.

## Requirements

- [03-users-and-roles](../../plan/03-users-and-roles.md)
- [09-submission](../../plan/09-submission.md)

## Dependencies

- `F04-database-config`

## Implementation steps

- Seed Alice as Admin, Bob and Charlie as Editors, and David as Viewer.
- Implement credential verification and session creation, current-user lookup, and sign-out using the approved session approach.
- Make demo seeding safe to rerun and pass the demo credentials to the README task.

## Acceptance checks

- [x] All four seeded accounts can sign in and receive the correct role.
- [x] Invalid credentials and missing sessions are rejected. Signing out ends the session.

## Decision

Use lowercase demo usernames, salted scrypt hashes, and 24-hour MongoDB sessions with an HttpOnly cookie.

## Verification

All four demo users signed in against MongoDB. Re-seeding preserved account IDs, password hashes, and existing roles.

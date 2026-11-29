# I04 · Verify login, sessions, and role boundaries

## Outcome

Automate tests for demo access and the baseline policy.

## Requirements

- [03-users-and-roles](../../plan/03-users-and-roles.md)
- [05-6-authorization-tests](../../plan/05-6-authorization-tests.md)

## Dependencies

- `I01-login-api`
- `I02-policy`
- `Q01-test-harness`

## Implementation steps

- Use each seeded identity and an unauthenticated client.
- Verify successful and rejected login and session behavior and assertions for the base role ceilings.

## Acceptance checks

- [x] The suite passes on an isolated database and demonstrates all three roles and the two separate Editor identities.

## Verification

The consolidated suite checked session expiry, logout invalidation, missing credentials, separate Editor identities, and live role reads.

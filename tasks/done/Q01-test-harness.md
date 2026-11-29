# Q01 · Set up the automated authorization test harness

## Outcome

Establish a single documented command for the automated authorization suite.

## Requirements

- [05-6-authorization-tests](../../plan/05-6-authorization-tests.md)

## Dependencies

- `F04-database-config`

## Implementation steps

- Set up the approved framework, a disposable test database and file directory, seeded identities, and time controls.
- Ensure test setup and cleanup are repeatable from a clean checkout.

## Acceptance checks

- [x] The command starts a clean run, returns a failing exit code for a failed assertion, and leaves demo data untouched.

## Decision

Use the built-in Node test runner with explicit local MongoDB connection settings and disposable fixtures.

## Verification

The Node test harness uses disposable MongoDB databases and folders. An intentional assertion failure returned exit code 1 and the fixture was removed.

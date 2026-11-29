# H02 · Provide the environment settings template

## Outcome

Provide an environment template containing only safe example values.

## Requirements

- [02-technology](../../plan/02-technology.md)
- [09-submission](../../plan/09-submission.md)

## Dependencies

- `F04-database-config`
- `I01-login-api`
- `D01-file-api`

## Implementation steps

- List the MongoDB, application, session, and file-storage settings actually used.
- Document which values are local defaults and which must be supplied. Verify that the template contains no secrets.

## Acceptance checks

- [x] The template and README account for all required settings and support a fresh local setup.

## Verification

The backend environment template documents local MongoDB and private filesystem settings without credentials.

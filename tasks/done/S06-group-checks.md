# S06 · Verify admin-only group management

## Outcome

Test group and membership operations across all roles.

## Requirements

- [05-4-groups](../../plan/05-4-groups.md)
- [05-6-authorization-tests](../../plan/05-6-authorization-tests.md)

## Dependencies

- `S04-group-api`
- `S05-group-ui`
- `Q01-test-harness`

## Implementation steps

- Exercise group creation and membership changes using an Admin, Editor, Viewer, and unauthenticated client.

## Acceptance checks

- [x] Authorized membership changes persist. Denied requests leave group data unchanged.

## Verification

The suite allowed Admin membership changes and denied group changes from Editor and Viewer sessions.

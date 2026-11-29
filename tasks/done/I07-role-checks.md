# I07 · Verify immediate role changes

## Outcome

Prove that authorization uses current roles for already signed-in users.

## Requirements

- [05-3-role-changes](../../plan/05-3-role-changes.md)
- [05-6-authorization-tests](../../plan/05-6-authorization-tests.md)

## Dependencies

- `I05-role-api`
- `I06-role-ui`
- `Q01-test-harness`

## Implementation steps

- Keep the target user signed in while another session changes their role.
- Exercise allowed and denied actions before and immediately after the change.

## Acceptance checks

- [x] The next protected action reflects the new role without reauthentication.
- [x] The tests cover the approved ownership and role-grant behavior.

## Verification

Integration tests verified downgrade and promotion, preserving prior ownership and grants.

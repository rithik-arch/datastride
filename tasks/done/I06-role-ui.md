# I06 · Build the admin role management UI

## Outcome

Give admins a clear way to change a user’s role.

## Requirements

- [04-4-interface](../../plan/04-4-interface.md)
- [05-3-role-changes](../../plan/05-3-role-changes.md)

## Dependencies

- `I05-role-api`

## Implementation steps

- Show users and their current roles with controls backed by the admin API.
- Show confirmation of successful changes and explain failures.

## Acceptance checks

- [x] An admin can change a role and see the updated value. Non-admins cannot use the controls.

## Verification

Chrome changed Bob’s role under Administration and verified the existing Bob session reported the update.

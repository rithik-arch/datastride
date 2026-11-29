# S05 · Build group administration UI

## Outcome

Give admins a way to create groups and maintain membership.

## Requirements

- [04-4-interface](../../plan/04-4-interface.md)
- [05-4-groups](../../plan/05-4-groups.md)

## Dependencies

- `S04-group-api`
- `I03-login-ui`

## Implementation steps

- Show groups and members and connect creation and membership controls.
- Provide empty, loading, validation, and error states.

## Acceptance checks

- [x] An admin can create a group and add and remove members. Non-admins cannot use the controls.

## Verification

Chrome created a group and verified adding and removing a member.

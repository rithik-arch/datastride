# S08 · Build document sharing UI for groups

## Outcome

Extend sharing controls to display and manage group grants.

## Requirements

- [04-4-interface](../../plan/04-4-interface.md)
- [05-4-groups](../../plan/05-4-groups.md)

## Dependencies

- `S07-group-grants-api`
- `S02-sharing-ui`

## Implementation steps

- Show users and groups distinctly in the share controls.
- Enforce eligible grant options in the UI using API responses and explain rejected changes.

## Acceptance checks

- [x] An authorized user can grant eligible groups access and revoke it. The current group grants remain clear.

## Verification

Sharing uses one recipient control for users and groups, showing existing grants and their revoke controls.

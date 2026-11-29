# S02 · Build individual sharing UI

## Outcome

Let authorized users review and manage individual grants.

## Requirements

- [04-2-sharing](../../plan/04-2-sharing.md)
- [04-4-interface](../../plan/04-4-interface.md)

## Dependencies

- `S01-sharing-api`
- `D05-list-ui`

## Implementation steps

- Show existing grants, eligible users and grant levels, and controls for granting and revoking.
- Refresh the grant list after a server-confirmed change and surface validation errors.

## Acceptance checks

- [x] Owners and admins can manage shares within their permissions. Invalid grants receive clear feedback.

## Verification

Chrome shared the demo document with David and showed the saved individual grant.

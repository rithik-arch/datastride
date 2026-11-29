# I05 · Implement admin role changes API

## Outcome

Allow admins to change roles and enforce the new role on the target user’s next action.

## Requirements

- [05-3-role-changes](../../plan/05-3-role-changes.md)

## Dependencies

- `I02-policy`

## Implementation steps

- Expose authenticated admin operations for user listing and role changes.
- Validate the requested role and use current role data when authorizing protected actions.

## Acceptance checks

- [x] An admin can change a role. Editors and Viewers cannot.
- [x] An existing session gains or loses the appropriate permissions on its next request.

## Decision

Admins edit other users’ roles. Serialize changes in one API process. Ownership and grant records survive downgrade and use the current role ceiling.

## Verification

A current Admin can update another user’s role. The integration suite verified denials and immediate changes for existing sessions.

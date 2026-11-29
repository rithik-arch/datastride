# S01 · Implement individual sharing APIs

## Outcome

Allow owners and admins to grant and revoke access for specific users.

## Requirements

- [04-2-sharing](../../plan/04-2-sharing.md)

## Dependencies

- `I02-policy`
- `D04-list-api`

## Implementation steps

- Implement view and edit grant management.
- Enforce the Editor grant restriction and the Viewer role ceiling. Route visibility through the shared policy.

## Acceptance checks

- [x] An Editor owner grants view only. An admin can grant edit only to a role that supports it.
- [x] A revoked recipient loses visibility and access unless another valid grant applies.

## Verification

The integration suite checked owner view sharing, Admin edit grants, Viewer ceilings, and revocation.

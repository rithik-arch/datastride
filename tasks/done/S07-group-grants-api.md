# S07 · Implement group sharing and effective access

## Outcome

Apply the most permissive active individual or group grant within the user’s role.

## Requirements

- [04-2-sharing](../../plan/04-2-sharing.md)
- [05-4-groups](../../plan/05-4-groups.md)

## Dependencies

- `S01-sharing-api`
- `S04-group-api`

## Implementation steps

- Add group grant and revoke operations to document sharing.
- Evaluate current group membership and grants for lists, counts, direct requests, and versions.
- Apply the approved Viewer and Editor restrictions to group grants.

## Acceptance checks

- [x] Removing a member drops their group-derived permissions immediately.
- [x] An unaffected individual grant or another group grant can still provide access.

## Decision

Admin group edit grants may include Viewers capped at view. Editor owners can grant view access to both users and groups.

## Verification

The suite verified combined grants, view-only Viewer ceilings, and immediate removal of group-derived permissions.

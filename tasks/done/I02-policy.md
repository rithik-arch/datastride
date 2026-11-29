# I02 · Centralize server authorization

## Outcome

Use a shared policy for route checks and document visibility.

## Requirements

- [03-users-and-roles](../../plan/03-users-and-roles.md)
- [04-2-sharing](../../plan/04-2-sharing.md)
- [04-3-versions](../../plan/04-3-versions.md)
- [05-1-trash-and-restore](../../plan/05-1-trash-and-restore.md)
- [05-3-role-changes](../../plan/05-3-role-changes.md)
- [05-4-groups](../../plan/05-4-groups.md)

## Dependencies

- `I01-login-api`

## Implementation steps

- Resolve the current identity, role, and relevant grants on protected requests.
- Apply role ceilings and separate metadata visibility from allowed content and mutation actions.
- Use the same policy in lists, counts, direct requests, and version access.

## Acceptance checks

- [x] An Editor cannot manage another Editor’s document without the required permission, and a Viewer cannot mutate.
- [x] Hidden documents do not appear or reveal their existence via direct requests.

## Decision

A non-owner Editor with edit access can add versions. Trash requires an eligible owner or Admin. Hidden and missing identifiers share one 404.

## Verification

Shared policy tests covered guessed IDs, role ceilings, current memberships, and the same visibility scope for counts and downloads.

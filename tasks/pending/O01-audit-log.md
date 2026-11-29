# O01 · Add an admin audit log

## Outcome

Record important document and sharing actions and expose a view to admins.

## Requirements

- [08-1-audit-log](../../plan/08-1-audit-log.md)

## Dependencies

- `Q02-authorization-suite`
- `Q03-ux-checks`

## Implementation steps

- Record approved upload, download, deletion, sharing, and link events.
- Show the history in an admin-only interface and verify denial for other roles.

## Acceptance checks

- [ ] Important actions produce audit entries. Users without admin access cannot read them.

## Decisions for approval

- What event details should be recorded and how long should they be retained?

## What unblocks this task

- Complete the dependencies above.
- Get the user’s answers to the open decisions and record the approved choices here.
- Confirm that all required work is complete and get the user’s explicit approval for this extra.

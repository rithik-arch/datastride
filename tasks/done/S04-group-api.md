# S04 · Implement group administration APIs

## Outcome

Let admins create groups and add or remove members.

## Requirements

- [05-4-groups](../../plan/05-4-groups.md)

## Dependencies

- `I02-policy`

## Implementation steps

- Store groups and manage membership through admin-only endpoints.
- Use current membership data in the authorization policy.

## Acceptance checks

- [x] An admin can create a group and change membership. Editors and Viewers cannot manage groups.

## Decision

Use a unique, case-insensitive name and member accounts. Admins can create groups and manage membership.

## Verification

The group API enforces Admin access. Name uniqueness and membership updates use MongoDB.

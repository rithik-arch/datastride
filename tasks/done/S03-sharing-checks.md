# S03 · Verify individual grant and revoke behavior

## Outcome

Prove per-user access and role limits.

## Requirements

- [04-2-sharing](../../plan/04-2-sharing.md)
- [05-6-authorization-tests](../../plan/05-6-authorization-tests.md)

## Dependencies

- `S01-sharing-api`
- `S02-sharing-ui`
- `D06-list-checks`
- `Q01-test-harness`

## Implementation steps

- Test approved grant levels for each role, grant revocation, and unauthorized grant attempts.
- Verify visibility and direct requests before a grant, after granting, and after revocation.

## Acceptance checks

- [x] Revoked users lose the access conferred by the revoked grant. A grant never elevates a role ceiling.

## Verification

The integration suite checked allowed and denied individual grants and losing direct access on revocation.

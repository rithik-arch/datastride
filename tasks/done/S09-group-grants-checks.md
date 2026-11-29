# S09 · Verify combined grants and immediate group removal

## Outcome

Prove grant precedence, role ceilings, and removal in an existing session.

## Requirements

- [05-4-groups](../../plan/05-4-groups.md)
- [05-6-authorization-tests](../../plan/05-6-authorization-tests.md)

## Dependencies

- `S07-group-grants-api`
- `S08-group-grants-ui`
- `D09-versions-checks`
- `Q01-test-harness`

## Implementation steps

- Test overlapping individual and group grants and conflicting levels.
- Remove membership while the affected user stays signed in, including a case where another valid grant remains.

## Acceptance checks

- [x] The next request enforces the resulting access on list, direct, and version endpoints. The surviving grant remains effective.

## Verification

The next list and version requests reflected membership removal while the surviving direct grant remained effective.

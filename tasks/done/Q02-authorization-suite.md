# Q02 · Complete the authorization test matrix

## Outcome

Run one automated command that proves who can do what across the workspace.

## Requirements

- [04-2-sharing](../../plan/04-2-sharing.md)
- [05-6-authorization-tests](../../plan/05-6-authorization-tests.md)
- [10-evaluation](../../plan/10-evaluation.md)

## Dependencies

- `I04-session-checks`
- `I07-role-checks`
- `D03-file-checks`
- `D06-list-checks`
- `D09-versions-checks`
- `D11-concurrency-checks`
- `S03-sharing-checks`
- `S06-group-checks`
- `S09-group-grants-checks`
- `L04-trash-checks`
- `L08-links-checks`

## Implementation steps

- Audit each protected action against every role with allowed and denied cases. Include Bob and Charlie for ownership isolation and anonymous requests where applicable.
- Verify direct guessed identifiers and lifecycle cases. Add any missing cases to the suite.

## Acceptance checks

- [x] One run covers every role and action, trash, temporary links, group removal, and role changes. The command and results are recorded for submission.

## Verification

The consolidated suite passed across roles, guessed IDs, grant changes, versions, trash, temporary links, and concurrent writes.

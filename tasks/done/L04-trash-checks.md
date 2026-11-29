# L04 · Verify trash visibility, restoration, and automatic cleanup

## Outcome

Prove that trash protects content while retaining required deletion details.

## Requirements

- [05-1-trash-and-restore](../../plan/05-1-trash-and-restore.md)
- [05-6-authorization-tests](../../plan/05-6-authorization-tests.md)

## Dependencies

- `L02-trash-ui`
- `L03-trash-cleanup`
- `Q01-test-harness`

## Implementation steps

- Cover owner, Admin, shared user, and unrelated user, including prior versions and restore fidelity.
- Use controlled time to test the seven-day boundary and verify file and data removal.

## Acceptance checks

- [x] Trash metadata and content are visible only as specified. Restore preserves versions and grants. Manual and scheduled purge leave no accessible content.

## Verification

The real API and Chrome checked trash details and restore. Integration tests verified automatic and manual deletion.

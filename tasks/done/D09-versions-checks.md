# D09 · Verify version history and access control

## Outcome

Prove retention of previous versions and consistent permissions.

## Requirements

- [04-3-versions](../../plan/04-3-versions.md)
- [05-6-authorization-tests](../../plan/05-6-authorization-tests.md)

## Dependencies

- `D07-versions-api`
- `D08-versions-ui`
- `Q01-test-harness`

## Implementation steps

- Verify history metadata and download contents across multiple versions.
- Exercise allowed and denied version uploads and reads, including direct requests by version ID.

## Acceptance checks

- [x] All observable version data follows current document access, and prior files still match their original uploads.

## Verification

The integration suite denied hidden version access and checked that view-only recipients could download but could not upload versions.

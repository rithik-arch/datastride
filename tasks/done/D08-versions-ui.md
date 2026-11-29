# D08 · Build version history and upload UI

## Outcome

Show version history and provide authorized upload and historical download actions.

## Requirements

- [04-3-versions](../../plan/04-3-versions.md)
- [04-4-interface](../../plan/04-4-interface.md)

## Dependencies

- `D07-versions-api`
- `D05-list-ui`

## Implementation steps

- Display uploader, upload time, and size.
- Connect the version upload and download controls and show pending, validation, and failure states.

## Acceptance checks

- [x] An authorized user can add a version and download an earlier one. A view-only recipient cannot add a version.

## Verification

Chrome uploaded a new version and displayed both history entries and authorized download links.

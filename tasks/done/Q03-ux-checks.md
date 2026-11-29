# Q03 · Verify responsive UI and persistence

## Outcome

Confirm that core workflows are usable and persisted state is visible after refresh.

## Requirements

- [04-4-interface](../../plan/04-4-interface.md)
- [10-evaluation](../../plan/10-evaluation.md)

## Dependencies

- `D02-file-ui`
- `D08-versions-ui`
- `I06-role-ui`
- `S08-group-grants-ui`
- `L02-trash-ui`
- `L06-links-management-ui`
- `L07-anonymous-viewer`

## Implementation steps

- Check login, list, search, filters, uploads, downloads, sharing, history, and challenge flows at desktop and mobile widths.
- Exercise loading, empty, validation, and error states and refresh after successful changes.

## Acceptance checks

- [x] Core workflows are usable at both sizes and stored changes remain visible after refresh.

## Verification

Chrome verified desktop and 375 px layouts, input validation, searching, upload and version history, sharing, signed-in refresh, link lifecycle, trash, and admin workflows. Group sharing and revoke worked at mobile width.

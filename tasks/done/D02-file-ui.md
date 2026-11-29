# D02 · Build document upload and download controls

## Outcome

Let users upload and download documents through the workspace.

## Requirements

- [04-1-documents](../../plan/04-1-documents.md)
- [04-4-interface](../../plan/04-4-interface.md)

## Dependencies

- `D01-file-api`
- `I03-login-ui`
- `D05-list-ui`

## Implementation steps

- Show upload and download controls where permitted.
- Surface supported types, size limits, progress or busy states, and actionable errors.

## Acceptance checks

- [x] An Editor can upload and see the new document after refresh. An authorized user can download it.
- [x] Invalid files receive clear feedback and forbidden actions are unavailable.

## Verification

Chrome uploaded a TXT file through the workspace and verified its byte-identical authenticated download.

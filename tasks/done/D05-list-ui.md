# D05 · Build the document list and filters

## Outcome

Give users a responsive workspace for finding accessible documents.

## Requirements

- [04-1-documents](../../plan/04-1-documents.md)
- [04-4-interface](../../plan/04-4-interface.md)

## Dependencies

- `D04-list-api`
- `I03-login-ui`

## Implementation steps

- Render the document list with filename search and type filters.
- Provide loading, empty, and error states. Render actions from the server-provided permissions.

## Acceptance checks

- [x] A user can find visible documents by filename and type. The list remains usable at desktop and mobile widths.

## Decision

Continue the responsive visual style established by the sign-in screen.

## Verification

Chrome used filename search and type filters in the document workspace.

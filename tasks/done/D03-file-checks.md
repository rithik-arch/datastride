# D03 · Verify file validation and download authorization

## Outcome

Prove upload limits, safe failure handling, and protected downloads.

## Requirements

- [04-1-documents](../../plan/04-1-documents.md)
- [05-6-authorization-tests](../../plan/05-6-authorization-tests.md)

## Dependencies

- `D01-file-api`
- `D02-file-ui`
- `Q01-test-harness`

## Implementation steps

- Cover valid files, the size boundary, unsupported and oversized files, and denied requests.
- Check for missing metadata or unreferenced files after a failed upload.

## Acceptance checks

- [x] Allowed downloads match their uploaded bytes. Private documents and failed uploads do not expose data.

## Verification

Integration tests covered unsupported files, malformed bytes, missing sessions, role denial, and private downloads. Chrome checked direct static URLs.

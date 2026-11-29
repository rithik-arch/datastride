# D01 · Implement document upload and download APIs

## Outcome

Upload and serve authorized PDF, CSV, and TXT files up to 5 MB each.

## Requirements

- [02-technology](../../plan/02-technology.md)
- [04-1-documents](../../plan/04-1-documents.md)

## Dependencies

- `I02-policy`

## Implementation steps

- Validate supported types and size on the server and return clear validation errors.
- Store file contents privately on the local server and save filename, owner, type, size, and creation and update times in MongoDB.
- Apply the shared policy to file downloads and handle partial upload failures.

## Acceptance checks

- [x] Valid files for all three types round-trip with accurate metadata.
- [x] Oversize, unsupported, and unauthorized requests fail. Direct file paths do not bypass the API.

## Decision

Use 5,000,000 bytes and content checks for the supported extensions. Stage files under generated keys in configurable private storage and reconcile partial failures.

## Verification

PDF, CSV, and TXT bytes round-tripped. The suite checked exactly 5 MB, rejection above the cap, and a forced metadata publish failure.

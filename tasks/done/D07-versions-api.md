# D07 · Implement version upload, history, and downloads

## Outcome

Allow authorized users to append a version and retrieve current or earlier content.

## Requirements

- [04-3-versions](../../plan/04-3-versions.md)

## Dependencies

- `D01-file-api`
- `I02-policy`

## Implementation steps

- Store each version with its uploader, upload time, and size.
- Reuse file validation and the same access policy for the document and every version.
- Apply the approved rules to current-version selection and document metadata updates.

## Acceptance checks

- [x] A new version leaves earlier bytes and metadata available. Unauthorized users cannot list or download any version.

## Decision

Preserve the original filename and type. The last successful commit becomes the current version.

## Verification

Authorized users uploaded new versions and verified prior bytes, dates, uploader, sizes, and current version.

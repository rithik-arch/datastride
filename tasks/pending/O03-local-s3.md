# O03 · Add local S3-compatible storage

## Outcome

Support an S3-compatible local storage backend with the same workspace behavior.

## Requirements

- [08-3-local-s3-storage](../../plan/08-3-local-s3-storage.md)

## Dependencies

- `Q02-authorization-suite`
- `Q03-ux-checks`

## Implementation steps

- Connect the approved local service through the application’s file storage interface.
- Verify that uploads, version downloads, and deletion keep their existing access rules.

## Acceptance checks

- [ ] The workspace functions with the local backend, and files remain protected by the same server policy.

## Decisions for approval

- Which local S3-compatible service should we use and does existing file data need to move?

## What unblocks this task

- Complete the dependencies above.
- Get the user’s answers to the open decisions and record the approved choices here.
- Confirm that all required work is complete and get the user’s explicit approval for this extra.

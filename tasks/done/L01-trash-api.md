# L01 · Implement trash, restore, and permanent deletion APIs

## Outcome

Implement the document lifecycle with metadata-only visibility for shared users in trash.

## Requirements

- [04-1-documents](../../plan/04-1-documents.md)
- [05-1-trash-and-restore](../../plan/05-1-trash-and-restore.md)
- [06-architecture](../../plan/06-architecture.md)

## Dependencies

- `D07-versions-api`
- `S07-group-grants-api`

## Implementation steps

- Record who deleted a document and when. Preserve versions and shares until permanent removal.
- Allow owners and admins to read trashed content, restore the document, or purge it subject to the role ceiling.
- Apply the approved trash visibility policy and make permanent deletion recoverable after partial failure.

## Acceptance checks

- [x] Eligible shared users see the filename and deletion details without content. Unrelated users see no record.
- [x] Restore returns the original versions and sharing. Permanent removal clears content and metadata under the approved lifecycle.

## Decision

Use current grants and roles. A downgraded owner can see metadata only. Trash advances the lifecycle revision to invalidate links and prevent stale upload commits.

## Verification

The suite verified metadata-only shared trash, restoration, preserved versions and grants, manual purge, and denial of unrelated access.

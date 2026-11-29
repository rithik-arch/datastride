# D04 · Implement document list, search, filters, and counts

## Outcome

Return only documents the caller can see, including in derived counts.

## Requirements

- [04-1-documents](../../plan/04-1-documents.md)
- [04-2-sharing](../../plan/04-2-sharing.md)
- [06-architecture](../../plan/06-architecture.md)

## Dependencies

- `D01-file-api`
- `I02-policy`

## Implementation steps

- Apply visibility restrictions before filename search, type filters, and counting.
- Return the metadata and allowed-action information needed by the workspace.
- Coordinate trash metadata behavior with the trash API.

## Acceptance checks

- [x] Filename search and type filters respect permissions. Hidden records contribute no results or counts.

## Decision

Use case-insensitive literal substring matches, newest updated first, and 25 rows per page.

## Verification

Integration tests covered literal case-insensitive search, file-type filters, scoped counts, and pagination metadata.

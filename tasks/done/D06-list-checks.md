# D06 · Verify list, search, filter, and count visibility

## Outcome

Verify that each response and count reflects only visible documents.

## Requirements

- [04-1-documents](../../plan/04-1-documents.md)
- [04-2-sharing](../../plan/04-2-sharing.md)
- [05-6-authorization-tests](../../plan/05-6-authorization-tests.md)

## Dependencies

- `D04-list-api`
- `D05-list-ui`
- `Q01-test-harness`

## Implementation steps

- Seed similarly named documents owned by Bob and Charlie and expose selected documents to David.
- Exercise searches, type filters, counts, and empty results before and after changing grant fixtures. The sharing API tests cover the grant and revoke endpoints.

## Acceptance checks

- [x] Hidden documents cannot be inferred through listing, search, filtering, or counts.

## Verification

Bob’s hidden CSV and private documents contributed no rows or counts for Charlie.

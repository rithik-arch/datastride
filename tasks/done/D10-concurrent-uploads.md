# D10 · Handle overlapping version uploads

## Outcome

Preserve both files and consistent metadata when version uploads overlap.

## Requirements

- [05-5-concurrent-uploads](../../plan/05-5-concurrent-uploads.md)
- [06-architecture](../../plan/06-architecture.md)

## Dependencies

- `D07-versions-api`

## Implementation steps

- Apply the approved strategy for unique version entries, commit ordering, and file/metadata consistency.
- Handle errors without removing another upload’s file or exposing an incomplete version.

## Acceptance checks

- [x] Two authorized overlapping uploads produce two distinct usable versions and no unreferenced files.

## Decision

Reserve each version in its parent document and use an atomic update to publish. Reconcile abandoned reservations after 15 minutes.

## Verification

Version writes reserve separate file keys, publish through one atomic MongoDB update, and reconcile stale reservations.

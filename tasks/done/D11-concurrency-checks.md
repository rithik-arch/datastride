# D11 · Verify concurrent version uploads and recovery

## Outcome

Demonstrate correctness when both uploads start before either completes.

## Requirements

- [05-5-concurrent-uploads](../../plan/05-5-concurrent-uploads.md)
- [05-6-authorization-tests](../../plan/05-6-authorization-tests.md)

## Dependencies

- `D10-concurrent-uploads`
- `Q01-test-harness`

## Implementation steps

- Use a controlled overlap to submit two different files to the same document.
- Inspect history and stored files, and exercise the approved partial-failure case.

## Acceptance checks

- [x] Both successful uploads retain their bytes and have distinct records. File storage and metadata reconcile after verification.

## Verification

Two overlapping multipart streams returned distinct versions. The test retained all three files and removed an injected stale reservation.

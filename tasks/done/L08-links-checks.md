# L08 · Verify link scoping, expiry, and revocation

## Outcome

Verify anonymous link boundaries in both server behavior and the open viewer.

## Requirements

- [05-2-temporary-links](../../plan/05-2-temporary-links.md)
- [05-6-authorization-tests](../../plan/05-6-authorization-tests.md)

## Dependencies

- `L06-links-management-ui`
- `L07-anonymous-viewer`
- `Q01-test-harness`

## Implementation steps

- Test valid links, wrong-document requests, forbidden actions, expiry, early revocation, and approved trash and restore interactions.
- Use controlled time to verify both a request after expiry and a page that remains open across it.

## Acceptance checks

- [x] The server stops serving content when access ends. The open viewer removes content and displays the correct state.

## Verification

The suite proved that expired and revoked links stop serving content. Chrome confirmed an already-open preview clears in both cases.

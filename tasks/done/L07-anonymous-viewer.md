# L07 · Build the anonymous document viewer

## Outcome

Allow accountless viewing of the linked document within the approved view-only policy.

## Requirements

- [04-4-interface](../../plan/04-4-interface.md)
- [05-2-temporary-links](../../plan/05-2-temporary-links.md)

## Dependencies

- `L05-links-api`

## Implementation steps

- Render each supported file type with the approved preview or copy behavior.
- Remove document content and show a clear expiry message when the open viewer reaches expiration.
- Keep the page scoped to the linked document and handle early revocation according to the approved behavior.

## Acceptance checks

- [x] The page can be opened without signing in. It exposes no browse, share, or edit actions.
- [x] A viewer left open across expiry stops displaying the document and shows the expiry message.

## Decision

Show inline preview and poll every three seconds while visible. Bytes handed to the browser may be saved by the recipient.

## Verification

An unsigned-in Chrome session showed only the shared preview and removed it on expiry.

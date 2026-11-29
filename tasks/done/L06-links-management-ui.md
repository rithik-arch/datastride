# L06 · Build temporary-link management UI

## Outcome

Let eligible owners and admins create, copy, review, and end links.

## Requirements

- [04-4-interface](../../plan/04-4-interface.md)
- [05-2-temporary-links](../../plan/05-2-temporary-links.md)

## Dependencies

- `L05-links-api`
- `D05-list-ui`

## Implementation steps

- Provide the approved duration options and display active links for the document.
- Connect early revocation and show expiry and error states.

## Acceptance checks

- [x] An eligible creator can issue a link and revoke it from the workspace. A Viewer cannot manage links.

## Verification

Chrome created links from a document’s link panel and revoked an active link.

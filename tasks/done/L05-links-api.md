# L05 · Implement temporary-link lifecycle APIs

## Outcome

Let owners and admins issue, list, and revoke time-limited links for one document.

## Requirements

- [05-2-temporary-links](../../plan/05-2-temporary-links.md)
- [06-architecture](../../plan/06-architecture.md)

## Dependencies

- `I02-policy`
- `D07-versions-api`
- `L01-trash-api`

## Implementation steps

- Validate approved durations and authorize link management on the server.
- Scope each link to one document. Verify expiry, revocation, and current document lifecycle state before returning protected content.
- Enforce the approved version and creator permissions.

## Acceptance checks

- [x] A valid link provides only approved access to its document. Expired and revoked links stop serving content.
- [x] Unauthorized callers cannot create or manage links or use them for other documents.

## Decision

Use presets of 15 minutes, one hour, and 24 hours. Pin a link to its current version, allow creator or Admin management, and permanently invalidate it on trash.

## Verification

The suite checked a pinned version, configurable presets, invalid creation requests, early revocation, expiry, and invalidation after trash.

# Threat model

- Users can guess document or version IDs. Server checks scope list rows, counts, metadata, and file reads. Hidden document IDs return the same `404` as missing IDs.
- Users can keep an old session after a role or group change. The API reads the current identity and relevant memberships on each protected request.
- A client can submit an oversized, misnamed, or binary upload. The server validates the extension and content and uses generated keys in private storage.
- Cross-site pages can attempt actions using a signed-in browser. The session cookie is HTTP-only and same-site strict. The API rejects browser mutations flagged as cross-site or same-site across origins.
- Shared users can try to download trashed files or restore them. They receive deletion metadata only. Restore and purge require an eligible owner or admin.
- A leaked temporary URL is a bearer credential. Tokens are random and stored as hashes. Access ends on expiry, revocation, or trash. The viewer removes the preview, although recipients can copy what they already saw.
- Uploads can overlap or fail midway. Unique file keys and atomic metadata commits preserve versions. A maintenance job retries abandoned uploads and purges.
- PDF validation checks the header. Malware scanning, brute-force throttling, and per-user storage quotas are outside this local assessment.

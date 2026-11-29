# ARCHITECTURE

React runs on Vite and Express verifies its connection to local Docker MongoDB before serving requests. The workspace covers private uploads, search, sharing, versions, trash, temporary viewing links, role changes, and groups. [Assessment brief](<requirement/Datastride_Full Stack_Technical_Assessment.md>) · [Task backlog](tasks/README.md)

## 1. Request flow

```mermaid
flowchart LR
    Browser[React browser] -->|1. Request with session or share token| API[Express API]
    API -->|2. Read identity, grants and document state| DB[(MongoDB)]
    DB -->|3. Return records for policy check| API
    API -->|4. Open authorized version by storage key| Disk[Private server files]
    Disk -->|5. Read bytes| API
    API -->|6. Stream response| Browser
```

Locally, Vite proxies `/api` to Express. For uploads, Express checks permission, validates the file, and stores the bytes under a generated key outside the web root. MongoDB holds the filename for display and the storage key for retrieval. Every byte-serving route, including version downloads and public previews, authorizes the request before opening the file.

## 2. Data model and visibility queries

| Records | Storage model |
| --- | --- |
| Users and sessions | Users hold salted scrypt hashes and roles. Sessions store the SHA-256 hash of an opaque cookie token, a user ID, and a 24-hour expiry. |
| Documents | Owner, filename, type, current size, timestamps, lifecycle state, deletion details, direct and group grants, and a current-version reference. |
| Versions | Embed version IDs, storage keys, uploaders, upload times, and sizes in the parent document. Keep file bytes on disk so MongoDB can update history and the current version together. |
| Groups and links | Groups hold member IDs. Temporary links store a token hash, document scope, creator, expiry, and revocation state. |

The server combines ownership, direct grants, and group membership in the MongoDB scope for lists, counts, search, and direct lookups. Indexes combine lifecycle state with owner, direct recipient, group recipient, and purge time. A group membership index supports per-request lookups. The workspace searches filenames by case-insensitive substring and pages by most recently updated. Large collections could need a dedicated filename search index.

## 3. Server authorization

A protected router resolves the user from the session. Lists, counts, downloads, and earlier versions share the same visibility policy. Hidden and missing IDs return the same `404`. Admins have oversight. Editors manage owned documents and can only grant view access to users or groups. An Editor with edit access can add a version to a shared document. Viewer access remains read-only, including when it comes from a group edit grant. Tests exercise the real API across roles and guessed IDs.

## 4. Temporary view links

An eligible owner or admin chooses 15 minutes, one hour, or 24 hours. Express stores the hash of a random token and pins the link to one version. Each status and file request checks the token, expiry, revocation, and lifecycle revision. The page clears the preview at expiry and checks revocation every three seconds while visible and on focus. Creators can list and revoke their links, and admins can manage any link. The application has no save control on this page. Recipients can still copy, screenshot, or save bytes that their browser already received.

## 5. Trash, restore, and purge

Trash records who deleted the document and when, preserves files and grants, permanently invalidates links, and sets a seven-day purge deadline. Current recipients and downgraded owners can see deletion metadata. Admins and owners with Editor access can read the content, restore the original versions and grants, or purge it. The minute-by-minute cleanup uses the same purge operation. A conditional transition blocks access and restore before purge removes files, links, and metadata. Failed purges retain the metadata needed for retry.

## 6. Role and group changes

The browser sends an `HttpOnly`, `SameSite=Strict` session cookie. Protected requests resolve the current role and document checks also read current group memberships. On the next action after a downgrade or group removal, the API enforces the updated permissions even if the browser still shows an older button. Other active grants remain effective within the role limit.

## 7. Partial failures and concurrent uploads

Initial uploads create a pending record with a unique version and file key. Express writes the bytes to a staging file, moves them into private storage, and publishes the record with a conditional MongoDB update. If publication fails, the API claims the pending record before removing its files. If publication already succeeded, the file stays in place. An upload whose state cannot be confirmed stays available for reconciliation. [MongoDB atomic writes](https://www.mongodb.com/docs/manual/core/write-operations-atomicity/)

Version uploads reserve distinct embedded entries, then write each file under a unique key. A single conditional update removes the reservation, appends the finished version, and advances the current pointer. Two successful overlapping uploads remain in history and the last commit becomes current. A lifecycle revision prevents an upload reserved before trash from publishing after restore. Maintenance cancels stalled reservations before removing unreferenced files so it cannot race with a later commit.

## 8. AWS deployment

Serve the built frontend from S3 through CloudFront and send `/api` to Express on ECS Fargate through an HTTPS load balancer. Disable caching for protected API traffic. Build and test the container in CI, publish it to ECR, and deploy a rolling ECS update. Use a dedicated MongoDB Atlas cluster reachable through AWS PrivateLink, with credentials in Secrets Manager. Use a separate private S3 bucket with Block Public Access for documents. Give the Express task role access only to the storage it needs. Express checks access and streams objects so expiring and revoked links are still enforced by the application. [Atlas private endpoints](https://www.mongodb.com/docs/atlas/security-private-endpoint/) · [S3 Block Public Access](https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-control-block-public-access.html) · [ECS task roles](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/task-iam-roles.html)

## 9. Multiple application instances

Local disk works on a single host. Behind a load balancer, a download could reach an instance that never received the file. Use shared object storage and store session state centrally so requests can reach any task. Move local timers to a scheduled worker and use database claims with expiry so workers can retry without racing to purge the same document. Keep upload state and conditional updates in MongoDB so coordination survives instance restarts.

## 10. Scope and next work

Registration, password reset, and SSO are outside the assessment scope. AWS deployment is a production design. Before production, add malware scanning, authentication throttling and upload quotas, test backup restores, and move version history into its own collection if embedded histories grow too large. [Threat model](THREAT_MODEL.md) · [Decision notes](DECISIONS.md)

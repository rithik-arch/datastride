# Datastride Task Backlog

The backlog follows the [assessment plan](../plan/README.md). The approved stack is Node 24 with independent npm apps in `web/` and `api/`, React and Vite on the frontend, Express on the backend, TypeScript in both, and MongoDB in a local Docker container. Local file storage is required for the main assessment.

## How to work through the backlog

- `todo/` contains approved tasks ready to start. The scaffold can run independently of MongoDB.
- `pending/` contains tasks with unfinished dependencies, open decisions, an environment blocker, or optional-scope approval.
- Propose groups of related tasks, explain their outcomes and dependencies, and ask for decisions and approval for each group before implementation. Record the approved choices in the relevant task files.
- Run two approved groups in parallel when their dependencies allow. If a task depends on work within or across the groups, wait for that dependency before starting it.
- Move an approved pending task to `todo/` when its dependencies and other blockers are resolved. After its acceptance checks pass, move it to `done/` and record the result and verification evidence below. Update the index link when moving a file and use stable task IDs in dependency lists.
- When time is limited, implement approved work and run a consolidated final verification before moving completed tasks to `done/`. The 30-minute warning gave an approximate cutoff of 10:48 IST on 29 November 2026.
- Start the architecture document before feature implementation and maintain the design, threat-model, and decision notes during implementation. Keep the 2.5-hour assessment timebox in view and record the exact cutoff when supplied. The four optional extras require approval after required work is complete.

## Ready to start

No tasks are currently ready to start.

## Verification log

| Task | Result | Evidence |
| --- | --- | --- |
| [F01 · Scaffold React and Express](done/F01-scaffold.md) | Complete | On Node 24.19.0, `npm ci` and `npm run build` passed in both apps. Both `npm run dev` commands started, direct and proxied health requests returned HTTP 200, and headless Chrome displayed **API is online.** |
| [F02 · Run MongoDB in a local container](done/F02-mongodb-container.md) | Complete | A host-side MongoDB driver wrote a disposable record at `127.0.0.1:27017`. The same record was available after the user restarted `mongodb` and the driver confirmed a different MongoDB process ID. The disposable collection was removed. |
| [F03 · Draft the architecture design](done/F03-architecture.md) | Complete | `ARCHITECTURE.md` covers all ten assessment questions. The Mermaid request diagram rendered and the draft fit three pages in a print preview. |
| [F04 · Connect Express to MongoDB](done/F04-database-config.md) | Complete | The dev and compiled API connected to local MongoDB. Startup reported missing, invalid, and unreachable configurations. The integration suite passed against isolated test databases. |
| [F05 · Write the threat-model note](done/F05-threat-model.md) | Complete | The eight-line threat model records tested defenses and the local assessment’s accepted gaps. |
| [I01 · Seed demo accounts and implement login](done/I01-login-api.md) | Complete | All four demo users signed in against MongoDB. Re-seeding preserved account IDs, password hashes, and existing roles. |
| [I02 · Centralize server authorization](done/I02-policy.md) | Complete | Shared policy tests covered guessed IDs, role ceilings, current memberships, and the same visibility scope for counts and downloads. |
| [I03 · Build the login UI](done/I03-login-ui.md) | Complete | Chrome verified all four demo identities, bad credentials, refresh, and sign-out. |
| [I04 · Verify login, sessions, and role boundaries](done/I04-session-checks.md) | Complete | The consolidated suite checked session expiry, logout invalidation, missing credentials, separate Editor identities, and live role reads. |
| [I05 · Implement admin role changes API](done/I05-role-api.md) | Complete | A current Admin can update another user’s role. The integration suite verified denials and immediate changes for existing sessions. |
| [I06 · Build the admin role management UI](done/I06-role-ui.md) | Complete | Chrome changed Bob’s role under Administration and verified the existing Bob session reported the update. |
| [I07 · Verify immediate role changes](done/I07-role-checks.md) | Complete | Integration tests verified downgrade and promotion, preserving prior ownership and grants. |
| [D01 · Implement document upload and download APIs](done/D01-file-api.md) | Complete | PDF, CSV, and TXT bytes round-tripped. The suite checked exactly 5 MB, rejection above the cap, and a forced metadata publish failure. |
| [D02 · Build document upload and download controls](done/D02-file-ui.md) | Complete | Chrome uploaded a TXT file through the workspace and verified its byte-identical authenticated download. |
| [D03 · Verify file validation and download authorization](done/D03-file-checks.md) | Complete | Integration tests covered unsupported files, malformed bytes, missing sessions, role denial, and private downloads. Chrome checked direct static URLs. |
| [D04 · Implement document list, search, filters, and counts](done/D04-list-api.md) | Complete | Integration tests covered literal case-insensitive search, file-type filters, scoped counts, and pagination metadata. |
| [D05 · Build the document list and filters](done/D05-list-ui.md) | Complete | Chrome used filename search and type filters in the document workspace. |
| [D06 · Verify list, search, filter, and count visibility](done/D06-list-checks.md) | Complete | Bob’s hidden CSV and private documents contributed no rows or counts for Charlie. |
| [D07 · Implement version upload, history, and downloads](done/D07-versions-api.md) | Complete | Authorized users uploaded new versions and verified prior bytes, dates, uploader, sizes, and current version. |
| [D08 · Build version history and upload UI](done/D08-versions-ui.md) | Complete | Chrome uploaded a new version and displayed both history entries and authorized download links. |
| [D09 · Verify version history and access control](done/D09-versions-checks.md) | Complete | The integration suite denied hidden version access and checked that view-only recipients could download but could not upload versions. |
| [D10 · Handle overlapping version uploads](done/D10-concurrent-uploads.md) | Complete | Version writes reserve separate file keys, publish through one atomic MongoDB update, and reconcile stale reservations. |
| [D11 · Verify concurrent version uploads and recovery](done/D11-concurrency-checks.md) | Complete | Two overlapping multipart streams returned distinct versions. The test retained all three files and removed an injected stale reservation. |
| [S01 · Implement individual sharing APIs](done/S01-sharing-api.md) | Complete | The integration suite checked owner view sharing, Admin edit grants, Viewer ceilings, and revocation. |
| [S02 · Build individual sharing UI](done/S02-sharing-ui.md) | Complete | Chrome shared the demo document with David and showed the saved individual grant. |
| [S03 · Verify individual grant and revoke behavior](done/S03-sharing-checks.md) | Complete | The integration suite checked allowed and denied individual grants and losing direct access on revocation. |
| [S04 · Implement group administration APIs](done/S04-group-api.md) | Complete | The group API enforces Admin access. Name uniqueness and membership updates use MongoDB. |
| [S05 · Build group administration UI](done/S05-group-ui.md) | Complete | Chrome created a group and verified adding and removing a member. |
| [S06 · Verify admin-only group management](done/S06-group-checks.md) | Complete | The suite allowed Admin membership changes and denied group changes from Editor and Viewer sessions. |
| [S07 · Implement group sharing and effective access](done/S07-group-grants-api.md) | Complete | The suite verified combined grants, view-only Viewer ceilings, and immediate removal of group-derived permissions. |
| [S08 · Build document sharing UI for groups](done/S08-group-grants-ui.md) | Complete | Sharing uses one recipient control for users and groups, showing existing grants and their revoke controls. |
| [S09 · Verify combined grants and immediate group removal](done/S09-group-grants-checks.md) | Complete | The next list and version requests reflected membership removal while the surviving direct grant remained effective. |
| [L01 · Implement trash, restore, and permanent deletion APIs](done/L01-trash-api.md) | Complete | The suite verified metadata-only shared trash, restoration, preserved versions and grants, manual purge, and denial of unrelated access. |
| [L02 · Build the trash and restore UI](done/L02-trash-ui.md) | Complete | Chrome verified trash, restricted Viewer access, and restoration. The owner controls expose permanent deletion. |
| [L03 · Automate seven-day trash cleanup](done/L03-trash-cleanup.md) | Complete | The server schedules cleanup every minute. The test executed the same maintenance function at the seven-day boundary. |
| [L04 · Verify trash visibility, restoration, and automatic cleanup](done/L04-trash-checks.md) | Complete | The real API and Chrome checked trash details and restore. Integration tests verified automatic and manual deletion. |
| [L05 · Implement temporary-link lifecycle APIs](done/L05-links-api.md) | Complete | The suite checked a pinned version, configurable presets, invalid creation requests, early revocation, expiry, and invalidation after trash. |
| [L06 · Build temporary-link management UI](done/L06-links-management-ui.md) | Complete | Chrome created links from a document’s link panel and revoked an active link. |
| [L07 · Build the anonymous document viewer](done/L07-anonymous-viewer.md) | Complete | An unsigned-in Chrome session showed only the shared preview and removed it on expiry. |
| [L08 · Verify link scoping, expiry, and revocation](done/L08-links-checks.md) | Complete | The suite proved that expired and revoked links stop serving content. Chrome confirmed an already-open preview clears in both cases. |
| [Q01 · Set up the automated authorization test harness](done/Q01-test-harness.md) | Complete | The Node test harness uses disposable MongoDB databases and folders. An intentional assertion failure returned exit code 1 and the fixture was removed. |
| [Q02 · Complete the authorization test matrix](done/Q02-authorization-suite.md) | Complete | The consolidated suite passed across roles, guessed IDs, grant changes, versions, trash, temporary links, and concurrent writes. |
| [H01 · Write setup and demo README](done/H01-setup-readme.md) | Complete | The README records setup, seed commands, all four verified accounts, storage, and the test command. |
| [H02 · Provide the environment settings template](done/H02-env-template.md) | Complete | The backend environment template documents local MongoDB and private filesystem settings without credentials. |
| [H03 · Maintain the decision and verification notes](done/H03-decision-notes.md) | Complete | Decision notes record defaults, implementation corrections, and the consolidated verification approach. |
| [Q03 · Verify responsive UI and persistence](done/Q03-ux-checks.md) | Complete | Chrome verified desktop and 375 px layouts, input validation, searching, upload and version history, sharing, signed-in refresh, link lifecycle, trash, and admin workflows. Group sharing and revoke worked at mobile width. |
| [H05 · Capture demo evidence](done/H05-demo-evidence.md) | Complete | Eight captured screenshots show desktop and mobile workspace flows, a shared Viewer’s trash restriction, restoration, and a temporary preview before and after expiry. |
| [H06 · Record known limitations](done/H06-known-limitations.md) | Complete | The README documents accepted local-assessment limits and distinguishes deferred optional work and the manual conversation export. |
| [H07 · Review the assessment submission](done/H07-assessment-review.md) | Complete | Both builds passed, the MongoDB suite passed 15 tests, and Chrome verified core flows. The architecture rendered as three A4 pages with the request diagram. The local handoff includes setup and seed instructions, the environment template, threat model, decisions, demo screenshots, and known limitations. The full AI-history export remains a manual handoff item. The four optional items were deferred, and the AWS material is a written design. |

## Pending tasks

### Verification and submission

- [H04 · Prepare the complete AI interaction history](pending/H04-ai-history.md)

### Deferred optional extras

The user deferred all four optional extras for this handoff.

- [O01 · Add an admin audit log](pending/O01-audit-log.md)
- [O02 · Add CSV inspection via a separate service](pending/O02-csv-inspection.md)
- [O03 · Add local S3-compatible storage](pending/O03-local-s3.md)
- [O04 · Package the full app with Docker](pending/O04-full-app-docker.md)

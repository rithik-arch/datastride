# Decision and verification notes

## Decisions

- Reused Node’s test runner and the existing MongoDB setup. Each fixture owns a fresh database, a temporary file directory, and an injectable clock. The documented command requires an explicit test URI.
- Kept sessions opaque and stored their hashes in MongoDB. The browser holds an HTTP-only cookie, and the server reloads the user’s role for every protected request.
- Applied one visibility scope to document lists, counts, and direct lookups, including version history. Can edit gives an Editor version uploads. Lifecycle and sharing controls require an owner with Editor access or an admin.
- Used a standalone MongoDB container. Version reservations and atomic updates live in each document so concurrent commits need no replica set transaction. Trash increments the lifecycle revision, invalidating earlier link and upload reservations.
- Chose case-insensitive literal filename search, 25 results per page, and newest-updated first. Version uploads preserve the original filename and type. A successful commit becomes current.
- Disallowed admin self-role changes and serialized role changes in the API process. Downgrades keep ownership and grants and apply the lower role immediately. Mixed-role group grants are capped per recipient.
- Applied current grants to trash visibility. A downgraded owner sees metadata only. The seven-day cleanup and interrupted-upload recovery run at startup and every minute.
- Used 15-minute, one-hour, and 24-hour share links pinned to their creation version. Creators manage their own links and admins can manage any link. The viewer checks early revocation every three seconds while visible. Trash permanently invalidates existing links.

## Corrections and evidence

- The first upload implementation rejected empty TXT files. Removed that extra restriction and added an empty TXT round trip.
- An initial browser script waited for zero network connections. The final browser check waits for the actual UI states.
- Confirmed the real test command returns exit code 1 for a temporary failing assertion. Removed that fixture before the consolidated run.
- Both TypeScript packages built. The consolidated MongoDB integration suite passed 15 tests, including a forced MongoDB publish failure, immediate role and group changes, trash and link states, and overlapping multipart uploads.
- Chrome exercised the same workspace against a temporary database and captured the documented desktop and mobile examples. The architecture rendered as three A4 pages with its request-flow diagram.

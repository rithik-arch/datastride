# Datastride

Datastride is a secure document workspace assessment. Use it to upload, find, share, and version PDF, CSV, and TXT documents, manage users and groups, restore trashed files, and issue temporary viewing links.

## Local development

Use Node.js 24 and npm. If you use nvm, run `nvm use` from the repository root.

Start MongoDB and configure the API using the settings below. Seed the demo accounts and start Express in one terminal.

```sh
cd api
npm ci
cp -n .env.example .env
npm run seed
npm run dev
```

Start the Vite frontend from the repository root in a second terminal:

```sh
cd web
npm ci
npm run dev
```

Open <http://127.0.0.1:5173> and sign in with a demo account. Vite proxies `/api` requests to Express on `127.0.0.1:3000`. Express verifies the MongoDB connection at startup. The `/api/health` endpoint reports that the API is listening.

## Local MongoDB

The assessment uses the Docker container `mongodb`, created from the `mongo:8.0` image. The running server reported MongoDB 8.0.38. Docker maps container port `27017` to host `127.0.0.1:27017`, so the host connection URI is `mongodb://127.0.0.1:27017`. A disposable record survived a container restart. The data mount and persistence across container replacement are unverified.

Run `docker start mongodb` and `docker stop mongodb` to manage the existing container. Use `docker restart mongodb` to restart it. If your account requires elevated Docker access, run these commands with `sudo`.

For the local container, put these values in `api/.env` or export them in your shell. If your instance requires authentication, set `MONGODB_URI` to your authenticated connection string. Express uses `MONGODB_DATABASE` to select the application database.

```dotenv
MONGODB_URI=mongodb://127.0.0.1:27017
MONGODB_DATABASE=datastride
```

## Demo accounts

| Username | Password | Role |
| --- | --- | --- |
| `alice` | `Alice-Demo-2026` | Admin |
| `bob` | `Bob-Demo-2026` | Editor |
| `charlie` | `Charlie-Demo-2026` | Editor |
| `david` | `David-Demo-2026` | Viewer |

These credentials are for the local assessment. The seed command creates missing accounts and preserves existing passwords and roles. Sessions expire after 24 hours, and users can end them early by signing out. Set `COOKIE_SECURE=true` when serving the workspace through HTTPS with a proxy that terminates TLS.

## File API

Use the session cookie from `POST /api/auth/login`. The browser uses `GET /api/auth/me` to restore the session and `POST /api/auth/logout` to end it.

| Request | Behavior |
| --- | --- |
| `POST /api/documents` | Upload one multipart field named `file`. The response contains the new document ID, owner, filename, type, size, and timestamps. |
| `GET /api/documents/:id/download` | Download the current file as an attachment when the caller has access. |

File bytes are stored under generated keys in `api/storage/documents/`. Set `DOCUMENT_STORAGE_DIR` to use a different private directory. Relative values resolve from `api/` when using the npm scripts. Keep this directory outside any static web root.

## Assumptions

- The 5 MB limit is 5,000,000 bytes and includes files exactly at that size. PDF validation checks the header. CSV uses comma-delimited UTF-8 with consistent column counts. CSV and TXT reject invalid UTF-8 and binary control characters.
- A non-owner Editor with **Can edit** may add a version. Owners with Editor access and admins manage sharing and trash. Missing and hidden documents return the same `404`.
- Initial and version uploads reserve metadata before writing private files. A conditional MongoDB update publishes the bytes. The minute-by-minute maintenance job reconciles stalled uploads and purges documents after seven days in trash.
- Filename search matches case-insensitive substrings. The list shows 25 rows per page, most recently updated first. A new version keeps the original filename and file type. The last successful commit becomes current.
- Admins can change other users’ roles. Existing ownership and grants survive downgrades, with current role limits applied immediately. Groups have a unique name and editable membership. An edit grant to a group gives Viewers view-only access.
- Trash uses current grants. A Viewer, including a downgraded owner, only sees metadata for trashed files. Temporary links are pinned to one version and permanently invalidated by trash. Creators can issue a 15-minute, one-hour, or 24-hour link and revoke it. Admins can manage any link.

## API tests

Set `MONGODB_TEST_URI` in `api/.env.test` or in your shell. For the local container, run this from the repository root after installing the API dependencies.

```sh
MONGODB_TEST_URI=mongodb://127.0.0.1:27017 npm --prefix api test
```

Integration tests use fresh `datastride_test_` databases and temporary directories for uploaded bytes. The harness removes both during teardown and can advance the application clock to check expiry without waiting. If MongoDB requires authentication, the test credential needs read, write, and drop access for the generated databases.

## Build

From the repository root, after installing both sets of dependencies:

```sh
npm --prefix api run build
npm --prefix web run build
```

Build output goes into each app's `dist/` directory. The compiled API can be started with `npm --prefix api start`. The Vite proxy is for development. Serving the built frontend requires a host that routes `/api` to Express and falls back to the frontend HTML for `/view/…` links.

## Project layout

- `web/src/` contains the React UI. Frontend static assets can go in `web/public/`.
- `api/src/` contains the Express app and server entry point.
- `api/test/` contains API tests and the disposable MongoDB setup.
- `requirement/`, `plan/`, and `tasks/` track the assessment, implementation plan, and backlog.

## Known limitations

- Intended for local assessment use. PDF checks validate the header. The workspace has no malware scanner, login throttling, or per-user file quotas.
- A viewer can copy content already delivered to their browser. Revocation removes an open preview on the next check, which runs every three seconds while the page is visible.
- MongoDB document size limits cap embedded versions per document. The local file store and the role update queue assume a single API instance.
- The assessment runs locally. The audit log, separate CSV inspection service, local S3 backend, and full-app Docker packaging are deferred.
- The complete AI conversation export is being prepared manually for handoff. See the [backlog](tasks/README.md) for current completion and verification status.

## Submission materials

- [Architecture](ARCHITECTURE.md)
- [Threat model](THREAT_MODEL.md)
- [Decision and verification notes](DECISIONS.md)
- [Demo screenshots](demo/README.md)
- [Task backlog](tasks/README.md)

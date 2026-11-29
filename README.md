# Datastride

Datastride is a secure document workspace assessment. This checkout currently contains the React and Express scaffold and a database-independent health check.

## Local development

Use Node.js 24 and npm. If you use nvm, run `nvm use` from the repository root.

Start the Express API in one terminal:

```sh
cd api
npm ci
npm run dev
```

Start the Vite frontend from the repository root in a second terminal:

```sh
cd web
npm ci
npm run dev
```

Open <http://127.0.0.1:5173>. The page displays **API is online.** after receiving `{"status":"ok"}` from `/api/health`. Vite proxies `/api` requests to Express on `127.0.0.1:3000`. The scaffold uses these loopback ports and needs no environment configuration or MongoDB instance.

## Build

From the repository root, after installing both sets of dependencies:

```sh
npm --prefix api run build
npm --prefix web run build
```

Build output goes into each app's `dist/` directory. The compiled API can be started with `npm --prefix api start`. The Vite proxy is for development. Serving the built frontend with API access requires a host that routes `/api` to Express.

## Project layout

- `web/src/` contains the React UI. Frontend static assets can go in `web/public/`.
- `api/src/` contains the Express app and server entry point.
- `requirement/`, `plan/`, and `tasks/` track the assessment, implementation plan, and backlog.

MongoDB setup, demo account seeding, document storage, and the automated authorization suite are tracked in the [backlog](tasks/README.md).

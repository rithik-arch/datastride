# F01 · Scaffold React and Express

## Outcome

Create independently runnable React and Express applications on Node 24.

## Requirements

- [01-objective](../../plan/01-objective.md)
- [02-technology](../../plan/02-technology.md)

## Dependencies

None.

## Implementation steps

- Scaffold Vite with React and TypeScript in `web/` and Express with TypeScript in `api/`.
- Use separate npm package files and lockfiles. Add `dev` and `build` scripts to both apps.
- Add a database-independent API health endpoint and configure the Vite development proxy to reach it from the web app.

## Acceptance checks

- [x] Both apps install from their own lockfiles and pass `npm run build`.
- [x] Start both apps with their own `npm run dev` commands and verify that the frontend obtains a successful health response through the Vite proxy.

## Decisions for approval

No open decisions recorded.

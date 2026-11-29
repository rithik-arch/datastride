# F04 · Connect Express to MongoDB

## Outcome

Make the API and its tests use environment-configured MongoDB connections.

## Requirements

- [02-technology](../../plan/02-technology.md)
- [06-architecture](../../plan/06-architecture.md)

## Dependencies

- `F02-mongodb-container`
- `F03-architecture`

## Implementation steps

- Set up a shared connection lifecycle and document the required settings.
- Provide a separate database configuration for tests so they cannot alter demo data.

## Acceptance checks

- [x] The API connects with valid settings and reports configuration or connectivity failures clearly.
- [x] An automated test run can use a database isolated from demo data.

## Approved setup

- Use the official MongoDB Node.js driver. Connect and ping before Express begins listening. Share the database handle in Express and close the client on shutdown.
- Use `MONGODB_URI` and `MONGODB_DATABASE` for the app. Tests require `MONGODB_TEST_URI` and generate their own database names.

## Verification

- The clean API install and both builds passed. Both the dev and compiled API started against the local MongoDB container. The health endpoint returned HTTP 200 directly and through Vite. The compiled API closed cleanly on SIGTERM.
- Missing configuration, an invalid URI, and an unreachable MongoDB endpoint each stopped startup with a specific message.
- Both `npm test` checks passed. A record in one generated test database was absent from another, even with `datastride` in the test URI. Without `MONGODB_TEST_URI`, the integration test failed with a configuration error while `MONGODB_URI` was set.

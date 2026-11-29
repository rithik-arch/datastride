# L03 · Automate seven-day trash cleanup

## Outcome

Permanently remove documents held in trash for seven days.

## Requirements

- [05-1-trash-and-restore](../../plan/05-1-trash-and-restore.md)
- [06-architecture](../../plan/06-architecture.md)

## Dependencies

- `L01-trash-api`

## Implementation steps

- Run the approved cleanup mechanism against expired trash records.
- Reuse permanent removal handling and ensure cleanup can be retried safely after failures.

## Acceptance checks

- [x] Eligible records and their files are removed at the approved cleanup cadence. Younger or restored records remain.

## Decision

Run the same cleanup on startup and every minute in the API process.

## Verification

The server schedules cleanup every minute. The test executed the same maintenance function at the seven-day boundary.

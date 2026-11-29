# O02 · Add CSV inspection via a separate service

## Outcome

Display uploaded CSV row count, column count, and column names.

## Requirements

- [08-2-csv-inspection](../../plan/08-2-csv-inspection.md)

## Dependencies

- `Q02-authorization-suite`
- `Q03-ux-checks`

## Implementation steps

- Use a separate service for the approved CSV inspection behavior.
- Present the inspection results and a clear unavailable state when the service fails.

## Acceptance checks

- [ ] A representative CSV displays accurate results. The workspace remains usable when the service is unavailable.

## Decisions for approval

- How should the inspector handle headers, malformed rows, and CSV dialects?

## What unblocks this task

- Complete the dependencies above.
- Get the user’s answers to the open decisions and record the approved choices here.
- Confirm that all required work is complete and get the user’s explicit approval for this extra.

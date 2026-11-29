# O04 · Package the full app with Docker

## Outcome

Start the full app, MongoDB, and seeded demo data with one documented command.

## Requirements

- [08-4-docker](../../plan/08-4-docker.md)
- [09-submission](../../plan/09-submission.md)
- [10-evaluation](../../plan/10-evaluation.md)

## Dependencies

- `Q02-authorization-suite`
- `Q03-ux-checks`

## Implementation steps

- Package all required services and arrange repeatable demo seeding.
- Provide the command in the README and keep secrets out of images and committed configuration.
- Record a clean-checkout verification result in the submission.

## Acceptance checks

- [ ] The documented command alone starts every required service from a clean checkout and the seeded users can sign in.

## Decisions for approval

- Which local ports and data-retention behavior should the full-app container setup use?

## What unblocks this task

- Complete the dependencies above.
- Get the user’s answers to the open decisions and record the approved choices here.
- Confirm that all required work is complete and get the user’s explicit approval for this extra.
- Verify Docker daemon access in the execution environment.

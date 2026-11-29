# F03 · Draft the architecture design

## Outcome

Start the architecture before feature implementation and update it as decisions are approved.

## Requirements

- [06-architecture](../../plan/06-architecture.md)

## Dependencies

- `F01-scaffold`

## Implementation steps

- Draw the browser-to-API-to-MongoDB-and-file request flow.
- Cover the data model and scalable visibility queries, centralized authorization, link and trash lifecycles, current roles and groups, partial failures, AWS deployment, multiple instances, and future work.
- Mark unresolved design points and revise the corresponding answers as choices are approved.

## Acceptance checks

- [x] The draft includes a diagram and headings for all ten questions from section 6.
- [x] A rendered copy of the draft is three pages. H07 will recheck the length and compare the final design with the implementation.

## Decisions and verification

- The draft lives in [ARCHITECTURE.md](../../ARCHITECTURE.md) and is linked from the README.
- The draft identifies pending design decisions by task ID so they can be updated when approved.
- Verified the ten numbered sections and repository links, rendered the Mermaid diagram, and checked the three-page print layout.
- The assessment specifies a 2.5-hour timebox. The exact session cutoff has yet to be supplied.

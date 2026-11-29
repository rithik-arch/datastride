# H07 · Review the assessment submission

## Outcome

Verify the required handoff and prioritize fixes against the rubric within the assessment timebox.

## Requirements

- [01-objective](../../plan/01-objective.md)
- [06-architecture](../../plan/06-architecture.md)
- [07-threat-model](../../plan/07-threat-model.md)
- [09-submission](../../plan/09-submission.md)
- [10-evaluation](../../plan/10-evaluation.md)

## Dependencies

- `F05-threat-model`
- `Q02-authorization-suite`
- `Q03-ux-checks`
- `H01-setup-readme`
- `H02-env-template`
- `H03-decision-notes`
- `H04-ai-history`
- `H05-demo-evidence`
- `H06-known-limitations`

## Implementation steps

- Compare the source, architecture, threat model, AI history, notes, demo, and limitations against the submission checklist.
- Check that the final architecture is roughly two to three pages and matches the implementation.
- Use the rubric to prioritize authorization and challenge-feature gaps. Stop at the agreed deadline and disclose incomplete work.
- If an optional extra was approved and attempted, record its actual verification result before claiming it.

## Acceptance checks

- [x] Each required item has evidence or a disclosed gap. Any claimed Docker bonus is verified on a clean checkout.

## Decision

Review this checkout as the local assessment handoff. The user will provide the full conversation export manually.

## Verification

Both builds passed, the MongoDB suite passed 15 tests, and Chrome verified core flows. The architecture rendered as three A4 pages with the request diagram. The local handoff includes setup and seed instructions, the environment template, threat model, decisions, demo screenshots, and known limitations. The full AI-history export remains a manual handoff item. The four optional items were deferred, and the AWS material is a written design.

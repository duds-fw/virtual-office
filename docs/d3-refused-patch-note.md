# D3 — Refused Patch Must Be Recorded as "Changes Requested"

## Rule

When a patch is refused during acceptance, the outcome is recorded as an explicit
`changes-requested` status. A silent failure — leaving the task pending, stale,
or unannotated — is never acceptable.

## Why

Silent failures break traceability and accountability: the owner cannot see what
was attempted, who rejected it, or why. A recorded `changes-requested` keeps the
board honest and makes rework startable without archaeology.

## Required record

Every refused patch must capture, at minimum:

- Task / patch id and the artifact ref (commit SHA or PR link).
- Decision: `changes-requested` (not `rejected`, not `blocked`).
- Reason: specific, falsifiable, tied to the acceptance criterion that failed.
- Deciding role and timestamp.
- Link to the evidence (QA's `met`/`unmet` findings).
- Next action: which role reworks, what scope, and the re-submission gate.

## Distinctions

- `changes-requested` — evidence failed a criterion; rework required.
- `blocked` — cannot proceed for an external reason; no rework path yet.
- `rejected` — out of scope / withdrawn; no further work expected.

A patch that fails acceptance criteria is `changes-requested`, never silently dropped.

## Next action on refusal

Return the task to the Delivery stage with the reason attached. The rework owner
addresses only the failed criteria, re-submits, and acceptance re-runs. No new
scope is added without an owner ratification (P7/P8).

Produced for task_txqk86.
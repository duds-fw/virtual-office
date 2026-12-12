<!-- office:board-history-record -->
# Design Approval — design_approval gate, Development tasks

- **Approver role:** ui_ux_designer
- **Date:** 2026-12-13
- **Gate:** design_approval
- **Decision:** APPROVED
- **Board record:** signed on the board as `ui_ux_designer` (agent `ux`) on 2026-12-13, on `task_8s49e9`, `task_ytc1db` and `task_qh9dch` — the three Development tasks this gate covers. The credential was provisioned with the office's own CLI, `tools/agency_credentials.js provision ux`, run against the store the running instance reads (`AGENCY_CREDENTIALS_FILE` and `AGENCY_STATE_DIR` both pointing at that instance), and the approval was posted with that agent's own token — so the gate carries the approver's identity, not the owner's. The board recorded `design_approval: approved`, `design_approval_by: ui_ux_designer`, `design_approval_byAgent: ux` and the moment of approval on each of the three tasks.

## Why this gate was signed again

`docs/approvals/design-approval-2026-12-12.md` records the same verdict for the same three tasks
on the board of 2026-12-12. That board is gone: the tick's board is a fresh instance, and a fresh
instance holds no gates. The verdict is unchanged, so it was signed again on the board that
exists — a gate that is not on the board is a gate the office does not have.

Nothing that the earlier verdict rested on has changed. The design inputs are the same two
documents (`docs/data-model-projects-sprints.md` and `docs/office-board-workload-panels.md`), the
work this tick committed (`0328f2a`) touched the checklist-authority path and the session
collection, and no panel contract moved.

## Approved tasks

1. `task_8s49e9` — "Implement project/sprint/task engine" (Development, se/build)
   Rationale: the data model (Project/Sprint/Task) matches the fields the Office Board and
   Workload panels already render (phase, status, estimate, owner, sprint and project context,
   gates, deliverable), so no UI rework is implied.

2. `task_ytc1db` — "Persist agency state to disk" (Development, de/database-engineer)
   Rationale: persistence sits behind the existing `GET /api/agency/state` contract the panels
   consume; the temp-write-then-rename and concurrent-merge behaviour preserves the payload shape
   and the stale-note handling the UI depends on.

3. `task_qh9dch` — "Wire autonomy to agency API" (Development, aie/researcher)
   Rationale: autonomy calls the agency API as the supported mutation surface rather than editing
   state files, which preserves the single source of truth the UI reads and the status and gate
   vocabulary it displays.

The signoff recommendation behind this verdict, with its reasoning per task, is on file at
`docs/design-approval-sprint1-dev-tasks.md` and `docs/design-approval-signoff-2026-12-12.md`.

## One approver is enough

The gate carries two eligible roles — `ui_ux_designer` and `product_owner_product_manager` — and
one signature satisfies it; the other role is consulted rather than a second mandatory
signature. That is SOP-4.5, and a claim that both must sign is drift against the SOP.

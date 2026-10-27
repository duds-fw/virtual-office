# Office Board & Workload Panels — Design

Status: design · Design phase · Owner: Frontend · Date: 2026-10-27

## 1. Purpose and scope

This spec designs the office board and workload panels for the Virtual Office UI. It is a design artifact only: no source, markup, stylesheet, or state changes are made by it. It translates the six-stage project pipeline and the agency data model into concrete panel behavior so the implementation task (D2 in the pipeline plan, plus the workload refresh from the agency data model) can be built without re-deciding terminology or data.

The board is the delivery-facing view of one project at a time: its sprint, its tasks grouped by phase, and the gates that control phase movement. The workload panel is the capacity view across all projects: per-role committed hours versus capacity, because roles are the shared scarce resource. Together they answer "what is this project owed" and "who can take the next piece of work".

Primary users:
- Product Owner: project scoping, lane order within a project, acceptance verdict.
- Orchestrator: cross-project sequencing, identifying contention and overloaded roles.
- Delivery roles (engineering, design, QA, NetSec, DevOps): finding assigned work and blockers.
- Owner: ratification only, via briefing triage; the board supports that decision but is not an owner edit surface.
- Implementer (UI/UX) and QA: this document is their contract.

Out of scope: billing/invoice UI, chat feed, 3D scene, asset management, and any change to server state.

## 2. Board views

### 2.1 Project scoping

All board content is scoped to the selected project via `projectId`; never the global first-active sprint. The panel header names the selected project and sprint, days remaining, and project stage (registered … done). Switching projects re-queries state or filters cached state locally and re-renders; no mixed-project task IDs appear in one lane. If a project has no active sprint, the lane body shows the empty state for that condition and keeps the project header. Cross-project contention is surfaced as a note on the overloaded role in the workload panel, not by mixing tasks.

### 2.2 Task lanes

Tasks are grouped by their seven pipeline phases in engine order, not alphabetical: Planning, Analysis, Design, Development, Review, Deployment, Operations. Each phase is a labelled lane section using the accent token; empty phases are omitted from the default density but remain defined. Each task card shows title, status pill, owner name (or "Unassigned"), estimate hours, points, and, when present, the blocked reason. Gate and acceptance metadata attach to the card as chips described below.

Lane grouping keys are the task's `phase`; unknown phases fall into a trailing "Unassigned" lane so data defects are visible rather than dropped.

### 2.3 Status vocabulary

The six board statuses are exactly: `backlog`, `ready`, `in_progress`, `review`, `blocked`, `done`. A status pill uses the existing `.pill` family plus a tone class; colour supports but does not carry meaning alone (see §6). `done` is terminal and stamps completedAt; `blocked` remains visible in its current phase lane, not moved to a separate graveyard column. `review` means work complete awaiting acceptance and remains capacity-consuming.

### 2.4 Gate chips

Two gates, each rendered as a chip on the relevant task:
- `design_approval` (approver roles: `ui_ux_designer`, `product_owner_product_manager`) gates entry to Development.
- `security_signoff` (approver roles: `network_and_security`, `security_operations_soc`) gates entry to Deployment.

Chip states: `pending` (outline warning), `approved` (filled with approver role and timestamp on hover/tooltip or secondary line). A pending gate on a task entering the protected phase disables advance and shows the required approver roles in the chip's accessible name. Approval is displayed but not runnable by an ineligible role; the button receives `disabled` and a title explaining why.

### 2.5 Blocked reasons

A blocked task shows its `blockedReason` as a one-line danger-coloured note (`t-blocked`), plus escalation context when an escalation exists: level, owner, age. Re-assignment success should clear the reason and badge; the design keeps this visible so stale blocks (a known defect) are caught during manual checks. Blocked tasks keep their owner and show `blockedHours` separate from committed load in the workload panel (§3).

### 2.6 Review lane and acceptance

Tasks in `review` appear in the Review phase lane with an additional acceptance chip: `acceptanceStatus` of `pending`, `accepted`, or `changes_requested`.

For project acceptance, the checklist is not drawn task-by-task on the board; the board links to the project detail's acceptance checklist (a separate surface) and shows per-task acceptance verdicts as chips. The owner's ratification surface remains the briefing digest/authority item, not this board.

## 3. Workload panel

The panel is a vertical list of roster members, sorted busiest first, one row per agent. Each row shows:
- name, matrix role, and status classification;
- load line: committed hours / capacity hours (e.g. "12/20h");
- free hours (`capacityHours − committed`);
- utilization percent;
- an overloaded indicator when utilization is >= 100%, rendered as the text "over" plus the danger colour, not colour alone;
- a horizontal bar scaled 0–100% of utilization, danger fill when overloaded.

Capacity is per role and shared across projects (P9). Committed hours are the sum of estimates for tasks in `ready`, `in_progress`, and `review` statuses across all projects; `blocked` tasks contribute to `blockedHours` and are not counted as committed load but remain visible as queue pressure. The panel therefore does not double-charge when a project selector changes: the role's committed hours are global to the role. Cross-project contention is highlighted when two or more projects contribute tasks to the same role; the row can expand or show a secondary line with project IDs and counts. As a minimum, the overloaded indicator and project breakdown (project id + task count) must be reachable without changing the project filter.

Overloaded classification is >= 100% utilization; a warning band from 80–99% uses the warning token to give advance notice and matches the audit's "forecast before breach" requirement. No third classification is implied.

The header shows overall utilization from `metrics.utilization.percent`. Empty roster and loading states are specified in §7.

## 4. Data contracts

All fields are those present or specified in the agency data model and pipeline design; no new invented fields are introduced beyond those already specified (`deliverable`, `acceptanceStatus`).

### 4.1 Task (from agency.js / data model)

- `id`, `projectId`, `sprintId`
- `title`
- `phase`: one of the seven listed in §2.2 (invalid coerces to Planning)
- `status`: one of the six listed in §2.3
- `role`, `ownerId`
- `estimateHours`, `points`
- `gates`: `{ <gateId>: "approved", <gateId>_by: role, <gateId>_at: ms }`
- `blockedReason` (string|null)
- `deliverable`: `{ summary, kind, ref?, evidence? }` (required on transition to done)
- `acceptanceStatus`: `pending | accepted | changes_requested`
- timestamps `createdAt/startedAt/completedAt/dueAt`

### 4.2 Roster member (workload response)

- `id`, `name`, `title`, `matrixRole`, `subagent`
- `capacityHours`, `phases`
- `loadHours`, `freeHours`, `utilization`, `blockedHours?`, `status`
- task contribution by project for cross-project contention

### 4.3 Project

- `id`, `name`, `goal`, `client`
- `status`: `registered | triaged | planning | delivering | acceptance | done | cancelled` (plus `active` alias during migration)
- `budgetHours`, `dueAt`, `triagedAt`, `acceptedAt`, `closedAt`
- `acceptanceCriteria[]`: `{ id, text, met, metBy[], evidence }`
- `delivery`: `{ summary, items[] }`

### 4.4 APIs used (read-only contract)

- `GET /api/agency/state` — projects, sprints, tasks, roster, metrics, standup.
- `GET /api/agency/workload` — roster with load/utilisation.
- `GET /api/agency/metrics?projectId=` — project-scoped metrics including `currentSprint`.
- `GET /api/agency/projects` — project list with status and progress.
- `GET /api/agency/timeline` — cross-project timeline for contention annotations.

Board gate chip writes (approve) go through `POST /api/agency/approve` only; the panel does not invent a second gate endpoint.

## 5. Interaction and acceptance evidence

UI behaviour is verified in a real browser through the Playwright MCP, not through hand-rolled HTTP assertions. The acceptance run must:
1. Navigate to the office view and wait for the first agency render to settle.
2. Snapshot the DOM and assert panel roots exist: `#popup-board`, `#popup-workload`, and their header nodes.
3. Exercise project scoping: change the selected project (or task filter), wait, re-snapshot, and confirm task IDs and the sprint header change while the workload header's overall utilization remains role-based.
4. Exercise each of the six status values by seeding or observing a project where they occur; at minimum assert the pill text normalises to the vocabulary.
5. Read the browser console; any `console.error` (including failed fetches, missing template tokens, or undefined field access) is a defect.

Network assertions may be used to support the browser run (for example, confirming `/api/agency/workload` returns 200 with roster rows), but passing them alone does not constitute UI acceptance.

States exercised in this design's eventual verification and not yet exercised now: the populated board, the empty-sprint state, the loading state, and the error state depend on runtime data and server availability. The spec assumes those checks land in the implementation task's evidence.

## 6. Accessibility

- The board and workload panels are regions with `role="region"` and `aria-label` ("Sprint board", "Workload"), using semantic headings for phase lanes.
- Status, phase, and gate chips are text, not colour only; "over" and "blocked" appear literally.
- Gate approval and any future task actions are `<button>` elements; non-interactive `<span>` chips carry no handlers.
- Visible focus rings use the existing accent outline; no `outline:none` without a replacement.
- Keyboard order follows DOM order; expanding contention details uses native `<details>`/`<summary>` or equivalent disclosure with `aria-expanded`.
- Contrast follows the existing design tokens; the review must confirm danger/warning text on the panel background meets 4.5:1 at the 9–10px sizes actually used. If it does not, the check fails and is reported rather than waived.
- Busy actions expose `aria-live` status (existing `role="status"` pattern) and disable the trigger.

## 7. Empty, loading, and error states

Board:
- Loading (no agency object yet): show "Loading agency data…" in the panel body, header sprint line "No active sprint", and no lanes.
- Empty sprint: "No tasks in this sprint" after the header.
- No active sprint for a project: header "No active sprint"; body empty-state copy "No sprint is open for this project".
- Empty phase: phase section omitted (default density) — accepted for visual trim, but the phase count remains derivable from data.
- Gate pending: chip shows `pending` plus required approver roles; task is not removable to avoid claiming progress.
- Error: a failed `state()` fetch leaves the last good panel in place and writes one muted "Agency data unavailable" line appended at the bottom; no crash, no blank panel.

Workload:
- Loading: header "Overall utilization —"; body "Loading agency data…".
- Empty roster: "No roster data" (or "No roster data for this filter" if filtered).
- No overloaded members: omit "over" flags; do not print a success banner.
- Error: keep last good rows, append "Workload data unavailable".

Cross-cutting: all dynamic text passes through the existing `esc()` helper before insertion; no innerHTML for user content beyond trusted templates. Console errors are treated as acceptance failures.

## 8. Responsive behavior

The panels live in popups sized `width:320px` with `max-height:80vh` and internal scroll. Verification must cover:
- Narrow viewport (≈360px width): popups constrain to viewport (`calc(100vw - 32px)` pattern already used by keygate); task title wraps at 10px with `line-height:1.3`; no horizontal scroll beyond intended.
- Wide viewport (≥1280px): board and workload remain 320px popups in the current layout; no assumption of a wider panel container in this design. If a future layout widens them, this document is revisited.

The 3D office scene continues to own canvas space; panels must not overlap the keygate on unlock.

## 9. Definition of done for this design artifact

This document is done when all of the following hold:
1. It lives at `/home/stocks/virtual-office/docs/office-board-workload-panels-design.md` and no other file is created or modified.
2. Every data field referenced exists in `agency.js`, the data model, or the pipeline design; no speculative fields.
3. Board phases, status vocabulary, gate IDs, and approver roles match the pipeline document exactly.
4. Workload commitments and capacity semantics match the data model's workload endpoint and the cross-project capacity rule (P9), including `blockedHours` and the 80% warning band stated here.
5. Loading, empty, error, populated states are all specified, with the word "Loading"/"No tasks"/"unavailable" strings agreed for implementation reuse.
6. Acceptance verification is explicitly assigned to the Playwright MCP browser run with console inspection, not to API assertions alone.
7. The final implementation's evidence names which of the eight states above were exercised and which were not.

Unresolved for the implementation task, not for this document: the exact rendering of cross-project contention (inline expansion vs separate list) and whether the 80% warning band ships in the first pass. These are coordination decisions for the Frontend and Orchestrator roles and do not block this artifact.

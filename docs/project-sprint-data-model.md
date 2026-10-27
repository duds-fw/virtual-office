# Project & Sprint Data Model — Planning deliverable

Source of truth: `agency.js` and `project-pipeline.js`. Legacy `docs/agency-data-model.md` remains the HTTP/persistence reference; this isolates the project/sprint/task Planning slice.

## 1. Project entity

A project is the container for sprints, tasks and acceptance. Created by `createProject`; stage moves go through `transitionProject` + `project-pipeline.canTransition`.

| field | type | notes |
|---|---|---|
| `id` | string | `proj_` + 6 base36 |
| `name` / `goal` / `client` | string | `client` default `internal` |
| `status` | enum(7) | `registered, triaged, planning, delivering, acceptance, done, cancelled`; `active` is a *derived alias* only (`planning` or `delivering`) |
| `acceptanceCriteria` | object[] | normalised `{id,text,met,metBy,evidence,verifiedAt,verifiedBy}` |
| `delivery` | object \| null | delivery summary and items, written on `acceptance` |
| `budgetHours` | number | default 480; `Number(x) \|\| 480` |
| `dueAt` | ms \| null | optional target |
| `triagedAt` / `acceptedAt` / `closedAt` | ms \| null | stage timestamps |
| `acceptedBy` | matrixRole \| null | who accepted |
| `ratified` | boolean | true only when `acceptedBy === client` |
| `createdAt` | ms | |

Lifecycle (legal edges in `PROJECT_TRANSITIONS`): `registered -> triaged -> planning -> delivering -> acceptance -> done`; `cancelled` reachable from every live stage; `done`/`cancelled` have no exit. Ownership and rules: P1 no active sprint while `registered`/`triaged`; P2 checklist must be falsifiable before `planning`; P4 reaching `done` requires every criterion met with a `metBy` task that is itself `done` and owned by this project; P7/P8 acceptance only by Product Owner or client, and a producer may not accept its own evidence.

## 2. Sprint entity

Created by `createSprint`, which validates that `projectId` exists and closes the project's previous active sprint (`status = completed`, `completedAt = now`).

| field | type | notes |
|---|---|---|
| `id` | string | `sprint_` + 6 base36 |
| `projectId` | string | validated against `projects[]` on create |
| `name` / `goal` | string | defaults `Sprint N` / `''` |
| `startDate` / `endDate` | ms | `endDate = start + (days \|\| 14) * 86400000` |
| `status` | enum(2) | `active` or `completed` |
| `completedAt` | ms \| null | set only by close-and-roll |
| `createdAt` | ms | |

Active-sprint rules: a project has at most one `active` sprint; `activeSprint(projectId)` returns the active one, falling back to the first sprint for that project. Creating a sprint is the only close path (`POST /api/agency/sprint` is close-and-roll). Tasks are bound to a sprint of the *same* project: `createTask` and `updateTask` reject `sprint_project_mismatch`; a task with no `sprintId` is placed in the project's active sprint (or `null`). Metrics scopes `currentSprint` to a project when a `projectId` is passed, otherwise it takes the globally first active sprint.

## 3. Task entity

Created by `createTask`; the unit of work carrying a phase, role and estimate.

| field | type | notes |
|---|---|---|
| `id` | string | `task_` + 6 base36 |
| `projectId` | string | validated |
| `sprintId` | string \| null | validated + project-matched when supplied |
| `title` / `description` | string | description is `trim()`ed or `undefined` |
| `phase` | enum(7) | `Planning, Analysis, Design, Development, Review, Deployment, Operations`; invalid input coerces to `Planning` on create |
| `role` | matrixRole | expected executor; see role derivation caveat (D5) |
| `estimateHours` | number | range `[0.25, 200]`; `null/undefined` default `8` in `createTask` |
| `points` | number | `max(1, round(estimateHours/4))` |
| `ownerId` | roster id \| null | null = unstaffed |
| `createdBy` | roster id \| null | caller of creation |
| `status` | enum(7) | `backlog, ready, in_progress, review, blocked, done, cancelled` |
| `gates` | object | `<gateId>: "approved"`, `<gateId>_by`, `<gateId>_byAgent`, `<gateId>_at` (ms) |
| `blockedReason` | string \| null | set on block; cleared on successful move |
| `createdAt` / `startedAt` / `completedAt` / `dueAt` | ms \| null | `dueAt` defaults to the sprint end date |
| `deliverable` | object \| null | `{kind, summary, ref, url, at}`; `kind` required, code needs `ref` (commit SHA) |
| `acceptanceStatus` | enum(3) | `pending, accepted, changes_requested` |

Status vocabulary/transitions (`STATUS_TRANSITIONS`, D3): only `in_progress -> review` (executor submits), `review -> done` (acceptor), `review -> in_progress` (changes requested) are directed exits; `done` requires an acceptor (client/Orchestrator/PO, never the executor) and a signed phase gate; outside review, `done` may only be reached via `advanceTask` in the final phase, which stamps `completedAt`. Capacity-bearing statuses are `ready, in_progress, review` (`OPEN_STATUSES`). Deliverable must be recorded before closing (P3); acceptance flows via `review` only.

Role derivation: `createTask` derives `role` as the first roster entry covering the phase (no eligibility/subagent filter) — currently `orchestrator_lead`; `advanceTask` derives it as the first non-manager entry with a subagent and any matching phase — currently `hermes_dispatcher`. D5 recommends an explicit phase->role table and preserving a role that already covers the target phase.

## 4. Capacity and resource rules

- `loadFor(agent)` sums `estimateHours` over that agent's tasks whose status is in `OPEN_STATUSES`; it is global across sprints and tasks (sprint-agnostic).
- `freeHours = max(0, capacityHours - load)`, `utilization = load / capacity`.
- Valid staff must match `agentEligibleForTask`: same `matrixRole`, phase covered, not a manager, has a subagent. Auto-staffing picks highest free capacity (`eligibleStaff`).
- Assignment (`assignTask`): if `committed + estimate > capacity`, the task is set `blocked`, owner set to that agent, an escalation is recorded, reason `insufficient_capacity`; otherwise owner is set and `backlog -> ready`.
- `dispatchBacklog` (oldest first) staffs unowned backlog tasks only when enough free hours exist.
- `workload()` reports `loadHours, freeHours, utilization, status`; managers show `status: manager`.
- Separate lever: per-role daily token budget (`roleTokenState`) blocks assignment with `role_token_budget_exhausted` and records an escalation.
- Known limits: self double-count on re-assign to the current owner; blocked tasks keep an owner but add 0 load; `setTaskStatus` does not re-check capacity; default role derivation makes unowned-role tasks unassignable.

## 5. Approval gates

`GATES` (keyed by target phase):

| target phase | `gate.id` | approver roles |
|---|---|---|
| Development | `design_approval` | `ui_ux_designer`, `product_owner_product_manager` |
| Deployment | `security_signoff` | `network_and_security`, `security_operations_soc` |

Gate rules: a task cannot enter the gated phase until `t.gates[id] === 'approved'`; `approveGate` requires an agent caller with the `approve` scope, a role in `approverRoles`, and a gate matching the task's *next* phase; re-approval is rejected (`gate_already_approved`). Signing stores `<id>_by`, `<id>_byAgent`, `<id>_at`. Gates do not expire and, once signed, are not phase-scoped to later states.

## 6. Validation rules and known defects

Validation currently enforced: project exists before sprint/task creation; sprint exists and matches project before binding; role optional-but-if-present must be a roster `matrixRole` eligible for the phase; estimate within `[0.25, 200]`; status from `STATUSES`; transitions per table with a caller; assignment capacity check; gate approval by allowed role and next-phase relevance; acceptance by authorised acceptors; project acceptance criteria falsifiability; project `done` done-gates.

| id | status | evidence |
|---|---|---|
| B1 sprint->project binding | enforced | `createTask`/`updateTask` `sprint_project_mismatch`, `unknown_sprint` |
| B2 one active sprint per project | enforced | `createSprint` close-and-roll |
| B3 status vocabulary | enforced | `isKnownStatus`, `invalid_status` |
| B4 legal transitions + actor | enforced | `checkStatusTransition`, `caller_required` |
| B5 capacity check | partial | sub-issues: self double-count, sprint-agnostic load, blocked owners contribute 0, `setTaskStatus` bypass, default role derivation |
| B6 gates before Development/Deployment | enforced | `advanceTask`, `approveGate` |
| B7 advance shape (phase +1, role re-derive, ready, owner null, blockedReason null, startedAt) | yes except role | role resolves to `hermes_dispatcher` (D5) |
| B8 `done` terminal + `completedAt` | enforced on normal paths | advance/accept only |
| B9 escalations resolvable | enforced | `resolveEscalation`, resolves on done |

Open decisions (D1-D5): D1 implemented (advance clears owner); D2 only partial (blocked keeps owner, no self-healing re-assign yet); D3 review model implemented but no automatic submitter beyond callers; D4 close-and-roll done, metrics default still global-first; D5 not implemented (ordering-based derivation still live).

## 7. Definition of done for this planning artifact

- [ ] Fields for project, sprint and task are documented with types and defaults.
- [ ] Lifecycle/status and transition rules are stated and traceable to `agency.js`/`project-pipeline.js`.
- [ ] Capacity, gate, validation and defect ids (B1-B9, D1-D5) are cited.
- [ ] Document stays within 1000-1400 words.
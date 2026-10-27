# Project / Sprint / Task Engine — Implementation Spec & Verification

**Scope:** documentation/verification only. The engine already exists in
`agency.js` (and the rules it delegates to in `project-pipeline.js`). This
document pins its contract, boundaries and invariants so the implementation
can be verified without re-reading the source. No production code was changed
to produce it.

**Sources of truth:** `agency.js`, `project-pipeline.js`, `docs/project-sprint-data-model.md`.

---

## 1. Module boundaries

- **`agency.js` — state holder and domain engine.** It owns the single in-memory
  `db` object, every validation rule, every mutation, activity logging and the
  persistence call. Callers never touch `state/agency.json` directly.
- **`server.js` — HTTP edge.** It authenticates, derives the acting
  `matrixRole` from server state (never from a request body), maps engine
  verdicts to status codes and serialises. It performs no business logic.
- **`project-pipeline.js` — pure stage machine.** Vocabulary, legal
  transitions and the P1–P9 invariants for projects. Stateless:
  `canTransition(from, to, ctx)` returns a verdict and mutates nothing.
- **`activity-journal.js` — permanent record.** One line per board change;
  append-only (D9.3).
- **Roster (`ROSTER`)** is a code-level constant in `agency.js`; capacity is
  expressed in hours per sprint and is not configurable data.

The engine's rule is *refuse, don't repair*: a failed precondition returns a
verdict (`{ ok: false, reason }`) and leaves state untouched. Partial writes
are not allowed; every mutating function ends with a single `save()`.

## 2. Persistence envelope and save model

State file: `${AGENCY_STATE_DIR}/agency.json`, default `state/agency.json`
next to `agency.js`. `AGENCY_STATE_DIR` lets tests point at an isolated
directory.

Envelope (`defaultDb`):

```
{ projects[], sprints[], tasks[], escalations[], decisions[],
  standups[], activity[], createdAt }
```

`load()` caches the parsed object in `db`; on a first load of a legacy file it
runs `migrateLegacyState` (project `active` alias → `planning`/`delivering`,
tasks missing `deliverable` → backfilled only where already `done`). If the
file is absent or unparseable, the office seeds Sprint 1.

`save()` writes `agency.json.tmp` then `fs.renameSync`s it into place, and
returns `false` on failure so a caller whose change must not be half-applied
(e.g. `resolveEscalation`) can roll the in-memory write back. Every other
mutator treats `save()` as best-effort; the engine does not queue retries.

## 3. Engine responsibilities

- Create and transition projects/sprints/tasks.
- Validate foreign keys and sprint↔project binding (B1, P5).
- Enforce the fixed status vocabulary and legal transitions (B3, B4).
- Resolve assignment against capacity and per-role token budgets (B5).
- Walk phases with approval gates (B6, B7).
- Cross-link tasks to acceptance criteria and project completion (P3, P4).
- Maintain escalations, standup, workload and metrics as derived views.
- Persist atomically enough for single-process use (no DB, no
  cross-process locking).

## 4. Invariants enforced, and where

### B (task/resource) rules

| id | status | enforced in |
|---|---|---|
| B1 sprint→project binding | enforced | `createTask`, `updateTask` → `sprint_project_mismatch`, `unknown_sprint` |
| B2 one active sprint per project | enforced | `createSprint` close-and-roll (previous active → `completed`) |
| B3 status vocabulary | enforced | `isKnownStatus`, `invalid_status` |
| B4 legal transitions + actor | enforced | `checkStatusTransition`, `caller_required` |
| B5 capacity check | partial | `assignTask`; see §6 for sub-issues |
| B6 gates before Development/Deployment | enforced | `advanceTask`, `approveGate` |
| B7 advance shape (phase+1, role re-derive, `ready`, owner `null`, `blockedReason` `null`, `startedAt`) | yes except role | `advanceTask` sets all but re-derives `role` to the first eligible roster entry (D5) |
| B8 `done` terminal + `completedAt` | enforced on normal paths | `advanceTask` (last phase) and the acceptor path in `setTaskStatus`/`updateTask` |
| B9 escalations resolvable | enforced | `resolveEscalation`; `resolveEscalations` on `done` |

### P (project) rules relevant to this engine

| id | rule (short) | where |
|---|---|---|
| P1 no active sprint while `registered`/`triaged` | `transitionProject` via `checkNoActiveSprintBeforePlanning` |
| P2 checklist falsifiable before `planning` | `setAcceptanceCriteria`/`verifyCriterion`; `validateChecklist` at `triaged → planning` |
| P3 task reaches `done` only with a deliverable | `advanceTask` last phase; `checkStatusTransition` for acceptance |
| P4 project reaches `done` only if every criterion met by a `done` task of this project | `checkDoneGates`, called from `canTransition` to `done` |
| P5 task sprint matches its project | `createTask`, `updateTask` → `sprint_project_mismatch` |
| P6 metrics project-scoped | `metrics(projectId)` filters on `projectId`; `projectDetail` lists own tasks |
| P7 producer may not accept its own evidence | `isAcceptor`/`isExecutor` guards in `setTaskStatus`, `updateTask`, project accept in `canTransition` |
| P8 only Product Owner or client accepts projects | `isAcceptorAuthorised` in `project-pipeline.js` |
| P9 Orchestrator owns the timeline; no skipping stage order | `isLegalTransition` stage graph in `project-pipeline.js` |

Open deviations (D1–D5) are tracked in `docs/project-sprint-data-model.md`
§6: D5 role derivation is not fixed; B5 remains partial.

## 5. Core operations

### `createProject({ name, goal, client, budgetHours, dueAt })`
- **Preconditions:** none; projects are created at `registered`.
- **Postconditions:** unshifts a project with a generated `proj_…` id, empty
  acceptance checklist, `budgetHours = Number(budgetHours) || 480`,
  `client = client || 'internal'`, `dueAt` coerced to ms or `null`.
- **Returns:** the project record. No refusal codes.

### `createSprint({ projectId, name, goal, days })`
- **Preconditions:** `projectId` resolves to a known project (defaults to the
  first project).
- **Postconditions:** closes every previously `active` sprint for that project
  (`status = completed`, `completedAt = now`); creates an `active` sprint with
  `endDate = now + (days || 14) * 86400000`; name defaults `Sprint N`.
- **Refusal codes:** `unknown_project`.

### `createTask({ title, projectId, sprintId, phase, role, estimateHours, ownerId, description }, caller)`
- **Preconditions:** project must exist; `phase` is coerced to `Planning` when
  not a known phase; `role`, when supplied, must be a roster `matrixRole`
  eligible for the phase; estimate must be finite in `[0.25, 200]`;
  `sprintId`, when supplied, must exist and belong to the same project.
- **Postconditions:** creates `backlog` task with generated `task_…` id;
  `estimateHours` defaults to `8`; `points = max(1, round(hours/4))`;
  `ownerId` as passed (or `null`); `dueAt` inherited from the sprint end;
  `sprintId` falls back to the project's active sprint (or `null`); if `role`
  is omitted it is derived as the first roster entry covering the phase (D5
  caveat).
- **Refusal codes:** `unknown_project`, `invalid_role`, `role_not_eligible`,
  `unknown_sprint`, `sprint_project_mismatch`, `invalid_estimate_hours`.

### `updateTask(taskId, patch, caller)`
- **Preconditions:** task exists; caller resolves via `_asCaller`; estimate
  valid; project id, if supplied, must match the task's own project; sprint id,
  if supplied, must exist and match the project; `phase` may only move to the
  *immediately next* phase and only with its gate approved, otherwise it goes
  through `advanceTask`; `role` valid and eligible for the (possibly new)
  phase; acceptance status writes require an acceptor that is not the
  executor; deliverable shape valid (code needs `ref`).
- **Postconditions:** applies the patch in one transaction. Writing `status`
  obeys `checkStatusTransition` and may carry the patch's deliverable into the
  same acceptance decision. Changing `role` to an eligible value un-staffs the
  task (`ownerId = null`, `status = backlog`) when the role differs. Estimates
  recompute `points`.
- **Refusal codes:** `task_not_found`, `caller_required`,
  `invalid_estimate_hours`, `unknown_project`, `project_mismatch`,
  `unknown_sprint`, `sprint_project_mismatch`,
  `phase_change_requires_advance`, `invalid_role`, `role_not_eligible`,
  `invalid_acceptance_status`, `not_an_acceptor`,
  `self_acceptance_forbidden`, `invalid_deliverable`,
  `missing_deliverable_ref`, `invalid_status`, and transition codes.

### `assignTask(taskId, agentId, caller)`
- **Preconditions:** task exists; chosen (or auto) agent eligibility (same
  matrix role, phase covered, not manager, has subagent); token budget not
  exhausted.
- **Postconditions:** checks `committed + estimate > capacity`; on breach sets
  the task `blocked` with `blockedReason`, sets `ownerId` to that agent,
  records an escalation and returns `insufficient_capacity`; otherwise sets
  `ownerId`, moves `backlog → ready`, logs the assignment.
- **Refusal codes:** `task_not_found`, `role_token_budget_exhausted`,
  `agent_not_found`, `ineligible_agent`, `no_eligible_agent`,
  `insufficient_capacity`.

### `advanceTask(taskId, caller)`
- **Preconditions:** task exists and is not already `done`; phase is known. In
  the last phase the task must carry a deliverable with a non-blank summary
  (and `ref` for `code`). In a gated next phase the matching gate must be
  `approved`.
- **Postconditions:** last phase → `status = done`, `completedAt = now`,
  resolves open escalations. Otherwise moves to next phase, sets `role` to
  the first eligible non-manager roster entry with a subagent, `status =
  ready`, `startedAt` backfilled, `blockedReason = null`, `ownerId = null`.
- **Refusal codes:** `task_not_found`, `already_done`, `bad_phase`,
  `missing_deliverable`, `missing_deliverable_ref`, `gate_pending`.

### `setTaskStatus(taskId, status, reason, caller)`
- **Preconditions:** task exists; caller present; `status` in `STATUSES`;
  transition allowed by table.
- **Postconditions:** applies the transition, updates `acceptanceStatus`
  according to `move` (`acceptor_accepts`, `changes_requested`,
  `executor_submits`), stamps `startedAt` on `in_progress`, records an
  escalation on `blocked` else resolves open escalations, persists.
- **Refusal codes:** `task_not_found`, `caller_required`, `invalid_status`,
  plus transition codes (`completion_requires_advance`, `not_an_acceptor`,
  `self_acceptance_forbidden`, `gate_pending`, `invalid_transition`,
  `not_the_executor`).

### `approveGate(taskId, gateId, caller)`
- **Preconditions:** caller is an agent with `approve` scope; task exists;
  gate exists; the gate matches the task's *next* phase; not already
  approved; caller role is in `approverRoles`.
- **Postconditions:** stores `gates[gateId] = 'approved'`, `<id>_by`,
  `<id>_byAgent`, `<id>_at = now`. Gates never expire.
- **Refusal codes:** `role_not_approver`, `task_not_found`, `missing_gate`,
  `unknown_gate`, `bad_phase`, `no_next_phase`, `no_gate_for_phase`,
  `gate_not_next_phase`, `gate_already_approved`.

`transitionProject`, `setAcceptanceCriteria`, `verifyCriterion`,
`resolveEscalation` and `cancelTask` round out the engine but are project- or
escalation-scoped and are verified by their own tests.

## 6. Capacity algorithm

```
loadFor(agentId)   = sum estimateHours of that agent's tasks whose status
                     is in OPEN_STATUSES = ready | in_progress | review
freeHours(agentId) = max(0, capacityHours − loadFor)
committed          = loadFor(agent.id)   // alias used in assignTask
utilization        = load / capacity
```

- Capacity is **global across sprints and tasks** (sprint-agnostic).
- Assignment rule: if `committed + estimate > capacity`, the task is set
  `blocked` (owner retained, `blockedReason` set, escalation recorded) and
  `assignTask` returns `insufficient_capacity`; otherwise `ownerId` is set and
  `backlog → ready`.
- Auto-staffing: `eligibleStaff(task)` filters to agents with the task's role
  that cover the phase, are not managers and have a subagent, sorted by free
  hours descending; `dispatchBacklog` staffs unowned backlog tasks oldest
  first only when `freeHours >= estimate`.
- A separate lever blocks assignment with `role_token_budget_exhausted` when a
  role's daily token usage reaches `roleTokenBudget` (default 1 000 000, env
  `AGENCY_ROLE_TOKEN_BUDGET`).
- Known partial defects (B5): re-assigning to the current owner double-counts;
  blocked tasks keep an owner but contribute zero load; `setTaskStatus` does
  not re-check capacity; role derivation can make tasks unassignable.

## 7. Gate handling

Gated phases and approver roles:

| target phase | gate id | approver roles |
|---|---|---|
| Development | `design_approval` | `ui_ux_designer`, `product_owner_product_manager` |
| Deployment | `security_signoff` | `network_and_security`, `security_operations_soc` |

- `advanceTask` blocks the task (`status = blocked`,
  `blockedReason = awaiting <label>`) and returns `gate_pending` until the
  relevant gate is `approved`.
- `approveGate` requires the gate to match the task's next phase; re-approval
  is refused (`gate_already_approved`).
- Storage: `<id>: "approved"`, `<id>_by` (role), `<id>_byAgent` (caller id),
  `<id>_at` (ms). Gates do not expire and, once signed, are not re-scoped to
  later states.

## 8. Error/reason codes

Grouped by function. The engine always returns `{ ok, reason, … }` rather
than throwing; `server.js` is responsible for HTTP mapping.

- **Task/sprint creation:** `unknown_project`, `invalid_role`,
  `role_not_eligible`, `unknown_sprint`, `sprint_project_mismatch`,
  `invalid_estimate_hours`.
- **Assignment/capacity:** `task_not_found`, `role_token_budget_exhausted`,
  `agent_not_found`, `ineligible_agent`, `no_eligible_agent`,
  `insufficient_capacity`.
- **Movement:** `already_done`, `bad_phase`, `missing_deliverable`,
  `missing_deliverable_ref`, `gate_pending`,
  `phase_change_requires_advance`.
- **Status lane:** `caller_required`, `invalid_status`,
  `completion_requires_advance`, `not_an_acceptor`,
  `self_acceptance_forbidden`, `invalid_transition`, `not_the_executor`.
- **Gates:** `missing_gate`, `unknown_gate`, `no_next_phase`,
  `no_gate_for_phase`, `gate_not_next_phase`, `gate_already_approved`.
- **Update/acceptance:** `project_mismatch`, `invalid_acceptance_status`,
  `invalid_deliverable`, `not_an_acceptor` (overlap intentional).
- **Escalations:** `escalation_not_found`, `already_resolved`,
  `task_not_blocked`, `internal_error`.
- **Project stage (via pipeline):** `project_not_registered`,
  `unknown_project`, `illegal_project_transition`, `acceptor_not_authorised`,
  `self_acceptance`, `acceptance_not_met`, `no_acceptance_criteria`,
  `criterion_unverified`, `criterion_frozen`.

## 9. Test approach

- Harness: plain Node test runner, `node --test tools/*_test.js` (suites in
  `tools/`). Each suite sets `AGENCY_STATE_DIR` to a temp directory *before*
  requiring `agency.js`, so state never collides with the live office.
- Assertions cover: verdict codes rather than thrown errors; state mutation
  invariants (P1–P9, B1–B9); project-scoped metrics; capacity arithmetic;
  gate approval matrices; self-acceptance rejection; atomic refund on save
  failure.
- Recommended focused run for this slice: `AGENCY_STATE_DIR=/tmp/...
  node --test tools/agency_transition_test.js tools/agency_rules_test.js
  tools/project_pipeline_test.js`.

This session did not execute the suites (shell is disallowed here); the
commands above are the verification recipe.

## 10. Definition of done for this artifact

- [x] Engine responsibilities and module boundaries documented (§1, §3).
- [x] Invariants B1–B9 and the P subset documented with enforcement sites (§4).
- [x] Core operations documented with preconditions/postconditions and codes (§5).
- [x] Capacity algorithm stated including `loadFor`, `freeHours`, committed (§6).
- [x] Gate handling stated including table and storage fields (§7).
- [x] Error/reason codes enumerated (§8).
- [x] Persistence envelope and save model stated (§2).
- [x] Test approach stated (`node --test`, isolated state dir) (§9).
- [x] Document is within 1300–1700 words.
- [x] No production code or other file edited.

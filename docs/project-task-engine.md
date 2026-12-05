# Project / Sprint / Task Engine — Contract and Verification
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

Owner: Software Engineer delegate (`se`) · Task: *Implement project/sprint/task engine* (Development, 16h).
Companion to `docs/agency-data-model.md` (data model) and `docs/design-project-pipeline.md` (design).
Code references are `file:line`. Invariants cited are P1–P9 and D3 as enforced in code.

## 1. Module ownership and file map

The engine is split so that the rules can be tested without a server or a state file.

| File | Owns |
|---|---|
| `agency.js` | The state holder and the whole domain surface: `createProject` (1005), `transitionProject` (1054), `setAcceptanceCriteria` (1112), `mergeAcceptanceCriteria` (1138), `verifyCriterion` (1166), `projectDetail` (1241), `createSprint` (1290), `closeSprint` (1332), `createTask` (1349), `assignTask` (1403), `advanceTask` (1602), `setTaskStatus` (1791), `updateTask` (2245), `cancelTask` (2428), `metrics` (2085), `state` (2221), `load` (507), `save` (664). Constants: `PHASES` (85), `GATES` (88), `OPEN_STATUSES` (328), `CLOSED_STATUSES` (334), `STATUSES` (355), estimate bounds (388-389). |
| `project-pipeline.js` | The pure stage machine: vocabulary `PROJECT_STATUSES` (17-26), legal edges `PROJECT_TRANSITIONS` (37-45), acceptor roles `ACCEPTOR_ROLES` (58), `isProjectStatus` (64), `isActiveAlias` (69), `isLegalTransition` (77), `isFalsifiableCriterion` (100), `validateChecklist` (138), `normaliseCriterion` (165), `wouldSelfAccept` (181), `isAcceptorAuthorised` (190), `checkDoneGates` (200), `checkNoActiveSprintBeforePlanning` (232), `canTransition` (256), `projectProgress` (342), `migrateProject`/`migrateTask` (381, 416). |
| `server.js` | HTTP edge: auth, request parsing, route dispatch, boundary validation. Endpoints 2733, 2904, 2944, 3034 et seq. Exposes project actions (3048-3187). |
| `capacity.js` | Read model for the dashboard: host resources, quota windows, token plan and model routing. Writes nothing to `state/agency.json`. |
| `office-paths.js` | State file location (`STATE_DIR`; `AGENCY_STATE_DIR` or `<root>/state`, referenced by `agency.js:22`). |
| `activity-journal.js` | Append-only permanent record (`agency.json` is working state; the journal is permanent), used by `logActivity` (agency.js:699-704). |

The shared record is `state/agency.json` (`agency.js:22`). `state/activity.jsonl` is the journal.

## 2. Project lifecycle

**Status vocabulary** (`project-pipeline.js:17-26, 64-71`): `registered, triaged, planning, delivering, acceptance, done, cancelled`. `active` is a derived alias for `planning` and `delivering` only (`ACTIVE_ALIAS_STATUSES`, line 29); it is never stored. An unknown status is refused (`isProjectStatus`, 64-66).

**Legal transitions** (`PROJECT_TRANSITIONS`, 37-45; `isLegalTransition`, 77-82):
- `registered -> triaged`
- `triaged -> planning`
- `planning -> delivering`
- `delivering -> acceptance`
- `acceptance -> done` or `acceptance -> planning` (request changes)
- `cancelled` is reachable from every live stage.
- `done` and `cancelled` are terminal. Nothing leaves them.

The one decision point is `canTransition(from, to, ctx)` (256-336): it returns `{ ok, reason, errors }` and mutates nothing. `transitionProject` (1054) performs the move only after approval, stamping `triagedAt` (1078), storing `delivery` on entering acceptance (1079-1081), `acceptedAt`/`closedAt`/`acceptedBy`/`ratified` on done (1082-1087), and clearing the verdict and every criterion's `met`/`evidence` on `acceptance -> planning` (1093-1101).

**Invariants enforced:**
- **P1** (232-240, 278-281, createSprint 1297-1299): a project in `registered`/`triaged` has no active sprint. `createSprint` refuses with `illegal_project_transition`.
- **P2** (138-154, 273-276): leaving `triaged` requires a non-empty checklist whose every criterion carries falsifiable text.
- **P4** (200-226, 323-324): a project reaches `done` only when every criterion is `met`, every met criterion has at least one `metBy` task, and every referenced task is `done` and belongs to this project (`checkDoneGates`).
- **P7** (181-185, 290-302, 311-322): the accepting role may not be one of the roles that produced the evidence behind a met criterion. `wouldSelfAccept` tests producing roles against `acceptingRole`.
- **P8** (58, 190-192, 285-288, 306-310, 328-332): only `product_owner_product_manager` or `client` may move a project to `acceptance`, `done`, or back to `planning`.

Stages 1-4 carry no actor check in code (`canTransition` checks the acting role only on the acceptance, done and request-changes edges): the RACI ownership is policy, not mechanism.

`projectProgress` (342-364) reports stage index, criterion counts, task counts, spent hours, and budget overrun. `projectDetail` (1241) decorates a project with `active` and `progress` and its tasks.

## 3. Sprint lifecycle and active-sprint rule

A sprint owns `id, projectId, name, goal, startDate, endDate, status, createdAt, completedAt, closedReason` (`createSprint`, 1290-1322; `closeSprint`, 1332-1345).

- `createSprint` validates the project exists (1293-1295) and refuses on a `registered`/`triaged` project with `illegal_project_transition` (P1, 1297-1299).
- **One active sprint per project:** opening one completes the incumbent (`status = 'completed'`, `completedAt` stamped, lines 1302-1307). Each new project therefore has a single active sprint.
- `startDate = now`, `endDate = now + (days || 14) * 86400000` (1313-1314).
- `activeSprint(projectId)` (797-803) picks the active sprint, else any sprint of that project, else `null`; a task created without `sprintId` attaches to it (createTask, 1365-1367).
- `closeSprint` requires `status === 'active'` (1336), marks it `completed` with `completedAt` and optional `closedReason` (1338-1341). It is the only exit from an unneeded sprint.
- HTTP: `POST /api/agency/sprint` (server:2904) and `POST /api/agency/sprint/:id/close` (2920), the latter gated to `orchestrator_lead` or `client` (2926).

## 4. Task lifecycle: phases, statuses, fields, assignment, capacity

**Phases** (`agency.js:85`, constant): `Planning, Analysis, Design, Development, Review, Deployment, Operations`. `GATES` (88-99) guards two: `Development` requires `design_approval` (approvers `ui_ux_designer`, `product_owner_product_manager`), `Deployment` requires `security_signoff` (approvers `network_and_security`, `security_operations_soc`).

**Statuses** (355): `backlog, ready, in_progress, review, blocked, done, cancelled`. `OPEN_STATUSES` (328) = `ready, in_progress, review` are capacity-bearing; `CLOSED_STATUSES` (334) = `done, cancelled`.

**Fields** written by `createTask` (1370-1392): `id, projectId, sprintId, title, description, phase, role, estimateHours, points, ownerId, createdBy, status='backlog', gates={}, blockedReason=null, createdAt/startedAt/completedAt, dueAt (sprint end or null), deliverable=null, acceptanceStatus='pending', attachments=[]`.

**Status transition table** (`checkStatusTransition`, 1682-1765): `review` is the acceptance lane; it exits only as `done` (acceptor accepts) or `in_progress` (changes requested). `done` may not be written from any status other than `review` (`completion_requires_advance`, 1684-1693); completion outside the lane is `advanceTask`'s job. `setTaskStatus` (1791-1847) and `updateTask` (2373-2386) share the same table, so the two routes cannot diverge.

**Assignment** (`assignTask`, 1403-1463):
- Token-budget check first (1408-1424): an exhausted role's task is blocked with `role_token_budget_exhausted`, escalated, saved.
- Agent eligibility (`agentEligibleForTask`, 775-783): matching `matrixRole`, phase-capable, non-manager, with a subagent. An explicit owner is checked the same way (1427-1434).
- Capacity check (1441-1450): if `loadFor(agent) + estimateHours > capacityHours`, the task is set `blocked`, given a `blockedReason`, an owner and an escalation; result `insufficient_capacity`.
- On success: `ownerId` set, status `backlog -> ready`, agent session set `assigned` (1452-1459), then saved.

**Capacity model.** `loadFor(agentId)` (818-823) sums `estimateHours` over tasks that agent owns whose status is in `OPEN_STATUSES`; `freeHours` = `max(0, capacityHours - loadHours)` (1507-1511). Workload is reported per roster entry (850-875) and office-wide (2139-2142, 2161-2166). Committed load ignores `blocked` (zero hours, 821) and spans every sprint and every project (`loadFor` filters only by owner and status).

**Phase advance** (`advanceTask`, 1602-1664): walks one phase at a time. In the last phase it closes the task, requiring a deliverable `summary` and, for `kind === 'code'`, a `ref`; stamps `completedAt`, backfills `startedAt`, clears `blockedReason`, resolves escalations (1610-1639). Otherwise the next phase's gate must be approved (1645-1653); on success `phase` advances, `role` is re-derived for the next phase (1656 -> `roleForPhase`, 850), `status` becomes `ready`, `ownerId` is nulled (1660).

`cancelTask` (2428-2440) refuses a task in `in_progress` or `review` and removes the task plus its escalations.

## 5. Creation paths: POST endpoints and validation rules

- `POST /api/agency/project` (server:2944-2959): body validated at the edge — `name` and `goal` are required non-empty strings (trimmed); the engine's `createProject` (1005-1041) defaults name to `Untitled project`, client to `internal`, budgetHours to 480, creates `registered` with no criteria, no delivery, and validates interoffice `handoff.to` against `HANDOFF_OFFICES` (1031-1036). Capture/registration errors surface as 400 from `createProject`'s throw.
- `POST /api/agency/sprint` (2904-2918): forwards the body to `createSprint` (1290-1322); failures return 400 with `unknown_project`/`illegal_project_transition` codes.
- `POST /api/agency/project/:id/plan` (3099-3107): moves the project `triaged -> planning` and opens a sprint (`createSprint`), returning both. `GET /api/agency/projects` and `POST /api/agency/project/:id/triage` (3048-3070) run the upstream edges.
- `POST /api/agency/task` (2733-2745): reads the body, calls `createTask(body, req.agencyCaller)`, then `assignTask(task.id, body.ownerId, req.agencyCaller)` unless `body.assign === false`. `createTask` validates project (`unknown_project`), phase coercion to `Planning` for unknown phases (1353), role existence (`invalid_role`) and phase eligibility (`role_not_eligible`), sprint existence (`unknown_sprint`) and sprint/project binding (`sprint_project_mismatch`), and estimate range 0.25-200 (`invalid_estimate_hours`, 760-763). A post-creation automatic assignment may return `role_token_budget_exhausted`, `no_eligible_agent`, `ineligible_agent`, or `insufficient_capacity`; task creation itself still succeeds.
- `POST /api/agency/assign` (2747-2760): re-checks token usage and assigns a task to an agent; returns 409 on failure.
- `POST /api/agency/project/:id/deliver` (3109-3137), `.../verify` (3139-3146), `.../accept` (3148-3160), `.../ratify` (3162-3171), `.../cancel` (3173-3187): exercise the corresponding engine functions and the transition guards.
- `POST /api/agency/task/:id/status` (server:2865-2883) calls `setTaskStatus`; `PATCH /api/agency/task/:id` (2846-2863) calls `updateTask`; `DELETE /api/agency/task/:id` (2841-2844) calls `cancelTask`. Both write routes share `checkStatusTransition` (1682-1765), so HTTP cannot bypass the lane rules.

Validation constants: estimate bounds 0.25-200 (388-389); attachments max 8, kinds `screenshot|file`, names matching `ATTACHMENT_NAME_RE`, summary <= 280 (109-112, 2345-2371, 2360-2368); transition accepts any matrix role in `ROSTER` (1354-1357) and phase-eligibility (765-768).

## 6. Acceptance and deliverable rules (P3, P4, D3)

**Task deliverable (P3)** is `{ kind, summary, ref, url, at }` (`updateTask`, 2316-2339). `kind` must be a non-empty trimmed string; `summary` may be blank, but a task reaches `done` only with a non-blank `summary`; a `code` deliverable must carry a non-blank `ref` (the commit SHA). Enforced in three places: `advanceTask` last phase (1525-1548), `checkStatusTransition` on `review -> done` (1718-1731) and `updateTask` validation (2322-2332, status 2373-2386). Setting `acceptanceStatus` to anything but `pending` requires an acceptor who is not the executor (`updateTask`, 2294-2313, and `isAcceptor` 1664-1668).

**Project P4** closing rule (200-226): every criterion `met === true`, every met criterion has a non-empty `metBy[]`, every referenced task is `done` and `projectId === project.id`. `canTransition(... -> done)` invokes `checkDoneGates` (323-324).

**Criterion verification** (`verifyCriterion`, 1166-1239): marking `met === true` requires non-blank evidence <= 2000 chars; referenced task ids must belong to this project (1210-1225); a met criterion is frozen — it cannot be re-pointed at different evidence while met (`criterion_frozen`, 1185-1191); after project `done`, re-verification is refused (1175-1181). Un-verifying (met=false) clears `metBy`, evidence and `verifiedAt` (1227-1235). A project moving `acceptance -> planning` clears all criteria (1097-1100).

**D3 review lane:** `in_progress -> review` is submitted by the executor or an acceptor (1755-1762); `review` leaves only as `done` (acceptor, not executor, 1694-1703) with the phase gate approved (1708-1717) and a deliverable present (1718-1731), or as `in_progress` (changes requested, acceptor, not executor, 1734-1753). `isAcceptor` allows `client`, `orchestrator_lead` and `product_owner_product_manager` (128, 1664-1668); QA verifies but does not decide. Self-acceptance is forbidden (`isExecutor`, 1671-1673).

Project acceptance (P8/P7) is stricter at the project level: only `product_owner_product_manager` or `client` may accept (project-pipeline 58, 190-192; canTransition 285-288, 306-310, 328-332). The orchestrator accepts tasks, not projects.

## 7. Concurrency and persistence

The file is the truth; there is no in-memory-only board state.

- **Location/envelope:** `state/agency.json` (agency.js:22), created on first read (`defaultDb`, 423-454; seed 570-618).
- **Read:** `load` (507-541) returns the cached `db` only while `stateUnchanged` (size+mtime, 477-479); otherwise re-reads and refreshes in place (`refreshDb`, 488-492), so callers holding the old object see the current state.
- **Unparseable file:** if re-read fails, the loaded state is kept; it is not overwritten (529-534).
- **Migration:** `migrateLegacyState` (551-567) runs once per process over projects and tasks (`project-pipeline.js` 381-435), then saves.
- **Merge on write:** `save` (1053-1085) detects that another process changed the file (size/mtime) since this process last saw it, re-reads and merges the other writer's records via `mergeSavedState` (876-905) over every collection the state file carries — the record collections `projects, sprints, tasks, escalations, decisions, standups, activity, lessons` and the `agentSessions` map, whose records are keyed by the agent's own id (`MERGE_TARGETS`, 748-759). The map is merged key by key with the same three-way reasoning the records use. A top-level key the disk copy carries and this process does not hold is adopted rather than dropped (`adoptUnknownKeys`, 1031-1041), so no collection can be lost by a save.
- **Atomic write:** state goes to `agency.json.tmp` and is renamed over the real file; loadedStat is taken from the temp file before rename (667-684). `save()` returns `false` on failure.
- **Reads do not write.** `state()` (2221) derives escalation levels in memory (2223-2224); `metrics` derives in memory (2087-2088).
- **Journal:** `logActivity` appends one line to `state/activity.jsonl` and trims the working list to 200 (699-704, activity-journal reference).
- **Roster and token usage** are runtime state (catalogue + site profile; injected spend) and are not persisted as office state.

## 8. Verification

Run the suites against an isolated state directory — never against live `state/agency.json`, which the running server owns in memory.

Commands (per the test headers):

- `AGENCY_STATE_DIR=/tmp/pipeline-test node tools/project_pipeline_test.js` — module-level stage machine and runtime enforcement. Expected at delivery time: `99 passed, 0 failed`.
- `AGENCY_STATE_DIR=/tmp/agency-transition-test node tools/agency_transition_test.js` — end-to-end invariants P1-P9 and D3 through `agency.js`. Expected at delivery time: `65 passed, 0 failed`.

The first suite exercises `project-pipeline.js` directly (`isProjectStatus`, `isLegalTransition`, `isFalsifiableCriterion`, `validateChecklist`, `wouldSelfAccept`, `isAcceptorAuthorised`, `checkDoneGates`, `checkNoActiveSprintBeforePlanning`) and the runtime surface (`createProject`, `transitionProject`, `setAcceptanceCriteria`, `createTask`, `setTaskStatus`, `updateTask`, `verifyCriterion`, `metrics`). The second runs P1, P2, P3, P4, P5, P6, P7, P8, P9 (and D3) through the engine and confirms refusal leaves state untouched, metrics is project-scoped, and request changes clears the verdict.

Together these prove the status vocabulary is closed, only legal edges walk, P1-P4/P7/P8 gates hold, assignment honours capacity and tokens, and completion needs a deliverable (P3) with a ref for code.

## 9. Known limits and follow-ups

1. **P9 is not enforced** in code: no function sequences work across projects; the timeline is a reporting view only (project-pipeline has no cross-project check; design doc 224-226).
2. **Stage ownership is not enforced for stages 1-4** (`canTransition` checks the acting role only on acceptance/done/request-changes; 285-332).
3. **`decisionId` is written** (fixed 2026-12-06): `raiseDecision` writes the id it minted onto the task the decision names (`agency.js:3438`), so the effect report of an answered decision names the tasks it touched (`answerDecision` 3476); the harness is `tools/decision_task_test.js`. `defect` was in this list and is fixed: it is written when the review lane sends the work back (`markDefect` 2204) and `metrics` reports the defect count and rate per sprint (2593, 2633).
4. **Capacity scope mismatch:** `capacityHours` is documented as "per sprint (2 weeks)" (315) but `loadFor` sums across every sprint and project (818-823), and blocked tasks carry zero hours while keeping their owner.
   **Enforced in code:** `updateTask` refuses an estimate patch that would push the task's owner past `capacityHours` — `insufficient_capacity`, the same refusal `assignTask` returns — and the rejected patch leaves the task untouched. A task that is still unowned carries no capacity claim.
   **Still open:** the ceiling's period. The engine counts a role's load across every sprint and project while the roster calls `capacityHours` "per sprint (2 weeks)"; that window is the Orchestrator's call with the Product Owner.
5. **Default role derivation uses the D5 phase table** (`agency.js:97` `PHASE_ROLE`, `defaultRoleForPhase` 835): Planning -> `product_owner_product_manager`, Analysis -> `business_enablement`, Design -> `ui_ux_designer`, Development -> `software_engineer`, Review -> `quality_assurance`, Deployment -> `devops_sre`, Operations -> `it_support_service_desk`. A manager can never be the default (`roleStaffable` 823) and the table entry falls back to the first staffed role that can work the phase when the site does not hold it. `roleForPhase` (850) keeps the current role while it is staffable and phase-eligible, and re-derives only otherwise.
6. **Deliverable shape drift from the design doc:** any non-empty `kind` string is accepted and the stored shape is `{ kind, summary, ref, url, at }` with no `evidence` field (2322-2339); the design doc asks for fixed kinds and evidence. P3 is stricter than the design doc (commit SHA required for code).
7. **Request-changes target drift:** code sends a rejected acceptance to `planning` (project-pipeline 42, 1093-1101), while the design doc sends it to delivery.
8. **Token accounting is injected, not derived locally:** `roleTokenUsage` is set by `server.js` via `setRoleTokenUsage`; the engine depends on the server calling `fetchTokenUsage` before assignment.
9. **`mergeAcceptanceCriteria` preserves verified verdicts, but project-level acceptance verdicts are not versioned:** once a project reaches `done`, re-verification is refused; changes require a new request-changes pass to `planning`, which clears every criterion.
10. **No per-project owner of the acceptance criteria text beyond `set`/`merge`** — replacing the checklist resets unverified state by design, and there is no per-criterion history.

---
## Verification (2026-11-09)
Re-checked engine ownership, state container, project/sprint/task record fields, and invariants against agency.js and project-pipeline.js. Result: no drift found; document remains accurate.

## Re-verification 2026-11-09 (task_t4vc4k)
Re-checked engine contract against agency.js and project-pipeline.js (phase transitions, statuses, capacity, advance gating). No drift found.

## Re-verification 2026-11-09 (task_of8x6i)
Re-checked engine contract against agency.js and project-pipeline.js (phase transitions, statuses, capacity, advance gating). No drift found.

## Re-verification 2026-11-09 (task_ff1hx6)
Scope: §§2-7 (project lifecycle, sprints, tasks, creation paths, acceptance rules P3/P4/D3, concurrency and persistence).
Checked agency.js and project-pipeline.js against the documented line references in §1:
status vocabulary, legal edges, P1/P2/P4/P7/P8 gates, capacity and token rules, advance gating, deliverable requirements.
Verification commands:
- `AGENCY_STATE_DIR=/tmp/pipeline-test node tools/project_pipeline_test.js` -> 99 passed, 0 failed
- `AGENCY_STATE_DIR=/tmp/agency-transition-test node tools/agency_transition_test.js` -> 65 passed, 0 failed
Result: no drift found; document remains accurate.
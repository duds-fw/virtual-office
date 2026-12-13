# Agency Workflow & Requirements Map — Sprint 1 "Agency Foundation"

Source of truth: `agency.js` (ROSTER, PHASES, STATUSES, GATES, createTask, advanceTask, assignTask, checkStatusTransition) and `project-pipeline.js` (PROJECT_STATUSES, transitions, invariants P1–P9). Decisions: `docs/agency-decisions.md` (D1–D7), `docs/design-project-pipeline.md`.

## 1. Purpose

This map records how the office runs a project end to end — stages, roles, task lifecycle, gates, acceptance and capacity — and the falsifiable requirements that follow. It is documentation only; the code (`agency.js`, `project-pipeline.js`) is the mechanism.

## 2. Pipeline stages (Registration → Done)

Six stages, in order (`project-pipeline.js` `PROJECT_STAGE_ORDER`): `registered → triaged → planning → delivering → acceptance → done`. `cancelled` reachable from any non-terminal stage; `done`/`cancelled` terminal. `active` is a derived alias for `planning`/`delivering`, never stored.

| # | Stage | Entry condition | Exit condition | Owner (RACI A) |
|---|---|---|---|---|
| 1 | Registration | An ask exists | Project created with goal + acceptance bar | Owner |
| 2 | Triage | Project registered | Scoped: budget, deadline, acceptance checklist | Product Owner |
| 3 | Planning | Triaged | Sprints opened, tasks with estimates + owners | Product Owner (PO + Orchestrator do work) |
| 4 | Delivery | Planned | All sprint work done; acceptance checklist evidenced | Product Owner (delivery roles do work) |
| 5 | Acceptance | Delivered | PO accepts or requests changes (QA verifies) | Product Owner |
| 6 | Done | Accepted | Closed; lessons recorded | Orchestrator |

RACI (design §2): Registration R/A Owner, C PO, I Orchestrator; Triage R/A PO, C Orchestrator+QA, I Owner; Planning R Orchestrator, A PO, C delivery roles, I Owner; Delivery R phase-matched role, A PO, C QA/NetSec/DevOps, I Orchestrator; Acceptance-verify R QA, A PO, C NetSec/DevOps, I Orchestrator+Owner; Acceptance-ratify R PO, A Owner; Done R/A Orchestrator, C PO, I Owner. Cross-project delivery timeline R/A Orchestrator, C POs, I Owner.

## 3. Roles / ROSTER and phase ownership

Default roster capability ids (`DEFAULT_ROSTER`): `orch, hermes, po, cp, ea, ga, pmo, be, da, ux, se, de, aie, qa, ns, soc, dso, ce, iti, dba, sd`. A site profile may staff a subset; `buildRoster`/`validateRoster` reject a roster with no staffed role per phase or no approver per gate.

Phase→default role (`PHASE_ROLE`, D5): Planning `product_owner_product_manager`; Analysis `business_enablement`; Design `ui_ux_designer`; Development `software_engineer`; Review `quality_assurance`; Deployment `devops_sre`; Operations `it_support_service_desk`.

Eligibility: `roleEligibleForPhase(matrixRole, phase)` = roster entry with that matrix role whose `phases[]` includes the phase. Roster `phases[]` is eligibility, not ordering. `defaultRoleForPhase` prefers `PHASE_ROLE` if staffable+eligible, else first non-manager with subagent. `roleForPhase` preserves the current role when it can serve the target phase (e.g. database_engineer across Design→Development), else re-derives. Managers (`orch`, `hermes`) hold all phases but are not staffable (no subagent), so tasks never route to them.

Default non-manager roster (matrix role → phases, capacity hours per sprint):

| id | matrix role | phases | cap h |
|---|---|---|---|
| po | product_owner_product_manager | Planning, Analysis | 24 |
| cp | corporate_planning | Planning, Analysis | 24 |
| ea | enterprise_architecture | Planning, Analysis, Design, Review | 24 |
| pmo | product_owner_myoo_rnd | Planning, Analysis | 24 |
| be | business_enablement | Planning, Analysis, Operations | 16 |
| da | data_analyst | Analysis, Planning | 24 |
| ux | ui_ux_designer | Design | 32 |
| se | software_engineer | Development | 40 |
| de | database_engineer | Design, Development | 32 |
| aie | ai_engineer | Design, Development | 32 |
| qa | quality_assurance | Review | 32 |
| ns | network_and_security | Review, Operations | 24 |
| soc | security_operations_soc | Review, Operations | 20 |
| dso | devops_sre | Deployment, Operations | 32 |
| ce | cloud_engineer | Deployment, Operations | 24 |
| iti | it_infrastructure | Deployment, Operations | 24 |
| dba | database_administrator | Deployment, Operations | 20 |
| sd | it_support_service_desk | Operations | 24 |
| ga | governance_audit | Review, Operations | 24 |

## 4. Task lifecycle

Statuses (`STATUSES`): `backlog, ready, in_progress, review, blocked, done, cancelled`. Open (capacity-consuming): `ready, in_progress, review`. Closed: `done, cancelled`.

Transitions (`STATUS_TRANSITIONS`, D3): `in_progress → review` (executor submits); `review → done` (acceptor accepts); `review → in_progress` (changes requested). `done` from any status other than `review` is refused (`completion_requires_advance`); completion otherwise goes through `advanceTask`. Work states (`ready`, `in_progress`) writable by executor/role/office; office states (`backlog`, `blocked`, `cancelled`) writable only by office authority (SEC-03).

Phases (`PHASES`): Planning, Analysis, Design, Development, Review, Deployment, Operations. `advanceTask` moves one phase forward; at the last phase requires a deliverable (P3). On phase advance: `ownerId = null` (D1), status `ready`, role re-derived via `roleForPhase` (preserve if eligible). Blocked on a gate if the target phase's gate is unapproved (F-02/F-03).

Create (`createTask`): requires existing project; role validated + phase-eligible (`invalid_role`, `role_not_eligible`); sprint binding enforced (`unknown_sprint`, `sprint_project_mismatch`; `projectId` derived from sprint); estimate 0.25–200h (`invalid_estimate_hours`, default 8). Task starts `backlog`, `deliverable: null`, `acceptanceStatus: 'pending'`.

Assignment (`assignTask`): token budget check first (`role_token_budget_exhausted`), then eligible agent filter (F-20: non-manager, carries role, works phase, has subagent), then capacity check (`insufficient_capacity` blocks task but keeps owner). Blocked task keeps `ownerId`, stays out of `loadHours`, gains `blockedHours` in workload. `dispatchBacklog` staffs oldest-first to eligible agents with enough free hours.

## 5. Gates

`GATES` (`agency.js`): two entry gates — task cannot enter the phase until approved.

- `design_approval` — entering **Development**. Approvers: `ui_ux_designer`, `product_owner_product_manager`. Blocks `advanceTask` into Development (`gate_pending`) and status writes closing work in a gated phase.
- `security_signoff` — entering **Deployment**. Approvers: `network_and_security`, `security_operations_soc`. Currently **not granted** (security review 5 Critical) until F-01/F-02/F-03 land and re-review passes; no Deployment task may be signed off until then.

`approveGate(taskId, gateId, role)` records `t.gates[gateId] = 'approved'`; role must be in `approverRoles` and must not be a stranger. Gate is an entry gate, not a completion gate, for tasks created directly in a gated phase.

## 6. Acceptance flow

Task level: executor submits `in_progress → review`; acceptor (client, Orchestrator, or Product Owner) accepts `review → done` requiring a deliverable (P3) and no self-acceptance (`self_acceptance_forbidden`); or requests changes `review → in_progress` (defect flagged sticky). QA verifies but does not decide.

Project level (`project-pipeline.js`): `acceptance` stage. QA marks each criterion `met`/`unmet` with evidence; PO accepts (`→ done`) or requests changes (`→ planning`). Only `product_owner_product_manager` or `client` may accept (P8). Accepting role must differ from every role that produced a `metBy` task (P7, `acceptanceRefusal`). Owner ratifies only when acceptance changes scope, budget or risk (`ratified`, `acceptedBy: client`). A clean PO acceptance is a digest item, not an authority interrupt.

## 7. Capacity / budget rules

- Estimate required on every task (`createTask` defaults 8h, range 0.25–200; planning requires estimate + owning role). Points = `max(1, round(hours/4))`.
- Hours reserved at assignment: `committed = loadFor(agent)` (open statuses) + estimate must fit `capacityHours`; else blocked. `freeHours = max(0, capacity - load)`.
- Over-capacity rebalance: `dispatchBacklog` skips agents without free hours; rebalance to eligible peer with free hours; an owner at ceiling is fully booked, only hours *above* ceiling count as over capacity (SOP-13.5).
- Daily token budget: `ROLE_TOKEN_BUDGET` = 4,000,000 per role per local day (env `AGENCY_ROLE_TOKEN_BUDGET`); `orchestrator_lead` unlimited (`UNLIMITED_TOKEN_ROLES`). Exhausted role is blocked with escalation + `BUDGET_EXHAUSTED` journal event. Measurement is day-scoped; yesterday's spend is stale.
- Project budget: `budgetHours` set at triage; committed (open tasks' estimates) + spent must not exceed it; overrun surfaces as a digest budget report (`budgetReport`), never an automatic overrun. Closed tasks/projects do not count.
- Sprint: per-role `capacityHours` is per sprint (~2 weeks); `activeSprint(projectId)` only returns active sprints; closing a project closes its active sprint (P1b).

## 8. Requirements checklist (R1–R10)

Each is a falsifiable claim. P1–P9 cited where applicable.

- R1. A project is created as `registered` and cannot be worked until triaged; `registered`/`triaged` projects have no active sprint (P1).
- R2. A project leaves `triaged` only if `acceptanceCriteria.length > 0` and every criterion text is falsifiable per `isFalsifiableCriterion` (P2).
- R3. A task reaches `done` only if `deliverable.summary` is set; a `code` deliverable also requires `ref` resolving to a commit SHA (P3).
- R4. A project reaches `done` only if every criterion is `met === true`, has at least one `metBy` task, and every referenced task is `done` (P4).
- R5. Every task's `projectId` equals its sprint's `projectId` (P5), enforced at `createTask` (`sprint_project_mismatch`).
- R6. `metrics()` is project-scoped via optional `projectId`, defaulting to the active project (P6).
- R7. The role that performed a delivery may not accept it; the accepting role differs from every `metBy` producer (P7).
- R8. Only `product_owner_product_manager` or `client` may accept a project (P8); ratification by `client` only on scope/budget/risk change.
- R9. The Orchestrator owns the cross-project delivery timeline; no project advances ahead of another contending for the same role capacity without explicit sequencing (P9).
- R10. A task's status write follows `STATUS_TRANSITIONS`; `done` only from `review` by an acceptor that is not the executor; gates block entry to Development/Deployment; role/token/capacity rules gate assignment.

## 9. Acceptance criteria and deliverable shapes

Task deliverable (`task.deliverable`, required on `→ done`): `{ summary (required), kind: code|doc|decision|config|analysis, ref (path/URL; required for code), evidence }`.

Project acceptance checklist (`project.acceptanceCriteria[]`): `{ id, text, met (boolean), metBy[] (done task ids), evidence }`. Binary only — no partial credit, no prose verdicts. `project.delivery = { summary, items: [{ ref, summary, taskId }] }`, assembled on entering acceptance.

## 10. API error codes (design §5)

`project_not_registered`, `no_acceptance_criteria`, `criterion_not_falsifiable`, `missing_deliverable`, `illegal_project_transition`, `acceptance_not_met`, `criterion_unverified`, `self_acceptance`, `acceptor_not_authorised`, `unknown_sprint`, `sprint_not_active`. Task-level: `task_not_found`, `unknown_project`, `invalid_role`, `role_not_eligible`, `sprint_project_mismatch`, `invalid_estimate_hours`, `gate_pending`, `missing_deliverable_ref`, `completion_requires_advance`, `not_an_acceptor`, `self_acceptance_forbidden`, `insufficient_capacity`, `role_token_budget_exhausted`, `no_eligible_agent`.

## 11. Capacity metrics

`loadFor(agentId)` = sum of `estimateHours` for tasks owned by the agent with status in `ready|in_progress|review`. `freeHours = max(0, capacityHours - load)`. Workload row includes `loadHours`, `freeHours`, `utilization = load/capacity`, `blockedHours`. `dispatchBacklog` staffs oldest-first. Over-allocation flagged when `loadHours > capacityHours`. Project budget: committed (open tasks' estimates) + spent vs `budgetHours`.

## 12. Status authority (SEC-03)

| status | authority | who may write |
|---|---|---|
| ready, in_progress | work | executor, office, or role that owns the task |
| review | (transition table) | executor submits; acceptor accepts/requests changes |
| backlog, blocked, cancelled | office | office authority only |

## 13. Project transition guards (project-pipeline.js `canTransition`)

- `registered→triaged`, `triaged→planning`, `planning→delivering` require acting role `product_owner_product_manager`.
- `triaged→planning` requires a valid checklist (P2: `validateChecklist`).
- No active sprint before planning (P1: `checkNoActiveSprintBeforePlanning`).
- `→ acceptance` and `→ done`: acceptor authorised (P8) and no self-acceptance (P7, `acceptanceRefusal`).
- `→ done`: `checkDoneGates` (all criteria met, metBy present, all metBy tasks done).
- `acceptance→planning` (request changes): acceptor authorised.

## 14. Agent responsibilities per stage (design §7)

| Stage | Agent | Does |
|---|---|---|
| Registration | Owner | States the ask |
| Triage | Product Owner (`plan`) | Scopes goal, budget, deadline, acceptance checklist |
| Planning | Orchestrator + PO | Opens sprint, creates tasks with estimates + roles |
| Delivery | Phase-matched roles | Does the work; records the deliverable |
| Acceptance — verify | Quality Assurance (`tester`) | Marks each criterion met/unmet against evidence |
| Acceptance — decide | Product Owner (`plan`) | Accepts or requests changes |
| Acceptance — ratify | Owner | Ratifies only when scope, budget or risk changed |
| Done | Orchestrator | Records lessons, closes the project |
| Cross-project timeline | Orchestrator | Sequences contending work; forecasts slips |

## 15. Invariants P1–P9 (project-pipeline.js)

- P1 — A project in `registered`/`triaged` has no active sprint; enforced where a sprint is opened and by the transition guard.
- P1b — A sprint never outlives its project; closing a project closes its active sprint in the same transition; `activeSprint()` returns only active sprints.
- P2 — A project leaves `triaged` only if `acceptanceCriteria.length > 0` and every criterion has non-empty falsifiable text.
- P3 — A task reaches `done` only if `deliverable.summary` is set (code also needs `ref` commit SHA).
- P4 — A project reaches `done` only if every criterion is `met === true`, at least one `metBy` task, and every referenced task is `done`.
- P5 — Every task's `projectId` matches its sprint's `projectId`.
- P6 — `metrics()` is project-scoped: optional `projectId`, defaults to active project.
- P7 — The role that performed a delivery may not accept that delivery; accepting role differs from every `metBy` producer.
- P8 — Only `product_owner_product_manager` or `client` may accept a project.
- P9 — The Orchestrator owns the cross-project delivery timeline; no project advances ahead of another contending for the same role capacity without explicit sequencing.

## 16. Task record (key fields)

`id, projectId, sprintId, title, description, phase, role, estimateHours, points, ownerId, createdBy, status, gates{}, blockedReason, blockedCause, decisionId, createdAt, startedAt, completedAt, dueAt, deliverable, acceptanceStatus, attachments[], trelloCardId, trelloBoardId, slackChannel, defect, defectAt`.

## 17. Escalation path and blocked work

Blocked escalation ladder (`ESCALATION_PATH`): L1 Product Owner → L2 Orchestrator → L3 Client. `BLOCK_ESCALATION_MS` = 24h. Blocked task keeps owner, stays out of `loadHours`, shows `blockedHours` in workload. `blockedCause` structured: `capacity | gate | manual` (D2 self-healing). Successful re-assign clears block, sets `status = 'ready'`, clears `blockedReason`, resolves escalation.

## Source uncertainty

- `agency.js` token cap: code uses `ROLE_TOKEN_BUDGET = 4_000_000`; some docs cite 2M/day. Code value is authoritative; discrepancy noted.
- `project-pipeline.js` acceptance helpers cited from `canTransition` guards and design doc; full bodies not read for this map.
- Managers (`orch`, `hermes`) carry all phases but are not staffable; eligibility tables reflect non-manager capabilities only.



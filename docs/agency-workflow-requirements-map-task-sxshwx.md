<!-- office:board-history-record -->
# Agency Workflow & Requirements — Map

Deliverable for "Map agency workflow & requirements". Source of truth: `agency.js`
(`PHASES`, `GATES`, `STATUS_TRANSITIONS`, `STATUS_AUTHORITY`, `ROSTER`,
`validateRoster`, `advanceTask`, `approveGate`, `transitionProject`,
`metrics`), `project-pipeline.js` (`PROJECT_STATUSES`, `PROJECT_TRANSITIONS`,
`canTransition`, invariants), and the route handlers in `server.js`. Companion
docs are cited where a claim is theirs, not code's.

## 1. Six-stage project pipeline

Stored on `projects[].status` (`project-pipeline.js` `PROJECT_STATUSES`):
`registered → triaged → planning → delivering → acceptance → done`;
`cancelled` reachable from any live stage; `done`/`cancelled` terminal. `active`
is a derived alias for `planning`/`delivering`, never stored
(`ACTIVE_ALIAS_STATUSES`, `isActiveAlias`).

| # | Stage | Entry | Exit | Accountable (RACI A) |
|---|---|---|---|---|
| 1 | Registration | An ask exists | Project created with goal + acceptance bar | Owner |
| 2 | Triage | Registered | Scoped: budget, deadline, acceptance checklist | Product Owner |
| 3 | Planning | Triaged | Sprints opened, tasks with estimates + owners | Product Owner (PO + Orchestrator R) |
| 4 | Delivery | Planned | All sprint work done; checklist evidenced | Product Owner (delivery roles R) |
| 5 | Acceptance | Delivered | PO accepts or requests changes (QA verifies) | Product Owner (Owner ratifies strategic change) |
| 6 | Done | Accepted | Closed; lessons recorded | Orchestrator |

Acceptance is two acts: QA marks each criterion `met`/`unmet` against evidence;
PO accepts or requests changes. Owner ratifies only when scope, budget or risk
changes. The delivery role and the accepting role are always different (P7).

Legal transitions (`project-pipeline.js` `PROJECT_TRANSITIONS`):
`registered→triaged/cancelled`; `triaged→planning/cancelled`;
`planning→delivering/cancelled`; `delivering→acceptance/cancelled`;
`acceptance→done/planning/cancelled`; `done`/`cancelled` terminal. `cancelled`
reachable from every live stage. Legality tested by
`project-pipeline.js` `isLegalTransition` and decided by `canTransition`.

## 2. Task phase flow and gates

Task phases (`agency.js` `PHASES`): Planning → Analysis → Design → Development →
Review → Deployment → Operations. Task statuses (`agency.js` `STATUSES`):
`backlog, ready, in_progress, review, blocked, done, cancelled`. Open statuses
(`OPEN_STATUSES`): `ready, in_progress, review`.

A task advances through phases via `agency.js` `advanceTask`: it walks `PHASES`,
blocks on an unsigned gate, and closes only in the last phase when a deliverable
exists (P3). A plain status write cannot close work that was never submitted
for acceptance. Gate approval is recorded by `agency.js` `approveGate`
(`by`/`byAgent`/`at`).

Escalation path for blocked work (`agency.js` `ESCALATION_PATH`): Product Owner
(L1) → Orchestrator (L2) → Client (L3).

Active sprint required for delivery; no active sprint before planning (P1):
`agency.js` `activeSprint`, `project-pipeline.js`
`checkNoActiveSprintBeforePlanning`.

## 3. Task status lanes

Legal transitions (`agency.js` `STATUS_TRANSITIONS`):
- `in_progress → review` — executor submits (`executor_submits`)
- `review → done` — acceptor accepts (`acceptor_accepts`)
- `review → in_progress` — changes requested (`changes_requested`)

The review lane has no other exit (`agency.js` `checkStatusTransition`). A task
reaches `done` only with a `deliverable.summary`; a `code` deliverable also
requires `ref` carrying a commit SHA, and `ref` must resolve
(`resolveRef`).

Status authority (`agency.js` `STATUS_AUTHORITY`): `ready` and `in_progress`
are `work` (executor/role that owns the task); `backlog`, `blocked`,
`cancelled` are `office`. `checkStatusTransition` refuses writes that violate
this table and refuses self-acceptance (`isExecutor` vs acceptor) and missing
deliverables.

Refusal reasons emitted by `checkStatusTransition`: `completion_requires_advance`,
`not_an_acceptor`, `self_acceptance_forbidden`, `gate_pending`,
`missing_deliverable`, `missing_deliverable_ref`, `invalid_transition`,
`not_the_executor`, `not_authorised`.

Routes: `PATCH /api/agency/task/:id` (`server.js:4001`) writes a task;
`POST /api/agency/task/:id/status` (`server.js:4026`) changes its lane;
`POST /api/agency/sprint/:id/close` (`server.js:4087`) closes a sprint.

## 4. Approval gates

| Gate id | Phase entered | Approver roles (`agency.js` `GATES`) |
|---|---|---|
| `design_approval` | Development | `ui_ux_designer`, `product_owner_product_manager` |
| `security_signoff` | Deployment | `network_and_security`, `security_operations_soc` |

Enforcement: `GATES` defines the gate; `approveGate` records approval by
`by`/`byAgent`/`at`; `advanceTask` blocks a task whose next phase's gate is
unsigned; `checkStatusTransition` refuses `review → done` when the task's
phase gate is unsigned (`gate_pending`).

Project acceptance is a separate gate: only `product_owner_product_manager` or
`client` may accept a project (`project-pipeline.js` `ACCEPTOR_ROLES`,
`isAcceptorAuthorised`), and the acceptor must not have produced the delivery
or verified the criteria (`acceptanceRefusal`).

Task acceptance is wider: `client`, `orchestrator_lead`,
`product_owner_product_manager` (`agency.js` `ACCEPTOR_ROLES`,
`ACCEPTOR_KINDS`, `isAcceptor`).

## 5. RACI and role map

Stage accountable roles (RACI A) as above: Registration — Owner; Triage —
Product Owner; Planning — Product Owner (Orchestrator R); Delivery — Product
Owner (delivery roles R); Acceptance — Product Owner (Owner ratifies strategic
change); Done — Orchestrator. RACI detail beyond A is documented in
`docs/design-project-pipeline.md` §2 and is not encoded in the code read here.

Role map (`agency.js` `CAPABILITIES`, `buildRoster`, `ROSTER`): matrix role,
eligible phases, capacity hours per 2-week sprint.

| Capability | Matrix role | Phases | Capacity (h) |
|---|---|---|---|
| orch | orchestrator_lead | all (PHASES) | 40 |
| hermes | hermes_dispatcher | all (PHASES) | 20 |
| po | product_owner_product_manager | Planning, Analysis | 24 |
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
| cp | corporate_planning | Planning, Analysis | 24 |
| ea | enterprise_architecture | Planning, Analysis, Design, Review | 24 |
| ga | governance_audit | Review, Operations | 24 |
| pmo | product_owner_myoo_rnd | Planning, Analysis | 24 |
| trader/mm/rm/bdc/fin | trading roles | Analysis/Review/Operations (varies) | 24 |

Governance roles (cp, ea, ga, pmo) are Foundry roles: they do not approve
gates or accept delivered work. Trading roles are not staffed by the tech
office. Token budget: 4,000,000/day per role (`agency.js`
`ROLE_TOKEN_BUDGET`); `orchestrator_lead` is unlimited
(`UNLIMITED_TOKEN_ROLES`). `validateRoster` requires every phase staffed, every
gate approvable, at least one acceptor, and no duplicate matrix role.

## 6. Invariants P1–P9

| Invariant | Enforcement (file:line + symbol) |
|---|---|
| P1 — registered/triaged project has no active sprint | `project-pipeline.js:320` `checkNoActiveSprintBeforePlanning`; `agency.js:1349` `activeSprint`; `agency.js:2178` `createTask` |
| P1b — sprint never outlives its project; done/cancelled closes active sprint | `agency.js:2163` `closeProjectSprints` (called from `agency.js:1611` `transitionProject`) |
| P2 — leaves triaged only if non-empty falsifiable checklist | `project-pipeline.js:100` `isFalsifiableCriterion`, `:138` `validateChecklist`; `project-pipeline.js:344` `canTransition` (triaged→planning); `agency.js:1697` `triageProject` |
| P3 — task done only with `deliverable.summary` (code also `ref`) | `agency.js:2362` `advanceTask`; `agency.js:2635` `checkStatusTransition` (review→done) |
| P4 — project done only if every criterion met, ≥1 metBy, all referenced tasks done | `project-pipeline.js:288` `checkDoneGates`; `project-pipeline.js:344` `canTransition` (→done) |
| P5 — task projectId matches sprint projectId | `agency.js:2178` `createTask` (`sprint_project_mismatch`); `project-pipeline.js:288` `checkDoneGates` project filter |
| P6 — `metrics()` project-scoped (optional projectId, default active project) | `agency.js:3119` `metrics(projectId)` |
| P7 — delivery role may not accept that delivery | `project-pipeline.js:185` `wouldSelfAccept`, `:210` `deliveryRoles`, `:239` `acceptanceRefusal` |
| P8 — only PO or client accepts a project | `project-pipeline.js:58` `ACCEPTOR_ROLES`, `:194` `isAcceptorAuthorised`, `:344` `canTransition` |
| P9 — Orchestrator owns cross-project delivery timeline | No single enforcement symbol in the files read; scheduling rule carried in `metrics()` default-project selection and `docs/agency-decisions.md`. Not verified as a code guard. |

## 7. Project pipeline routes (server.js)

Served `/api/*` routes: 66 total — 52 in `server.js` (45 literal paths, 7
pattern routes) and 14 in `ecosystem-routes.js` (10 literal paths, 4 pattern
routes). Counted the way `tools/sop-consistency-check.js` counts them
(`pathname ===` literals plus `pathname.match(...)` patterns, both files).

`POST /api/agency/project` (create, registered); `GET /api/agency/project/:id`;
`GET /api/agency/projects`; `GET /api/agency/timeline`;
`POST /api/agency/project/:id/triage` (`server.js:4248`);
`POST /api/agency/project/:id/acceptance-criteria` and aliases
`acceptance_criteria`/`criteria`/`checklist` (`server.js:4274`/`:4280`);
`POST .../handoff` (`:4297`); `.../plan` (`:4306`); `.../deliver` (`:4316`);
`.../verify` (`:4346`); `.../accept` (`:4361`); `.../ratify` (`:4381`);
`.../cancel` (`:4392`). `projMatch` is defined at `server.js:4128`.

## 8. Verified 2026-12-13

For each item in §§1–6, the file and symbol it was checked against:

| Item | Checked against |
|---|---|
| §1 six-stage pipeline + transitions | `project-pipeline.js` `PROJECT_STATUSES` (17), `ACTIVE_ALIAS_STATUSES` (29), `isActiveAlias` (69), `PROJECT_TRANSITIONS` (37), `isLegalTransition` (77) |
| §2 task phase flow + gates | `agency.js` `PHASES` (92), `GATES` (142), `ESCALATION_PATH` (169), `advanceTask` (2362), `approveGate` (2884), `activeSprint` (1349) |
| §3 task status lanes | `agency.js` `STATUSES` (439), `OPEN_STATUSES` (412), `STATUS_TRANSITIONS` (465), `STATUS_AUTHORITY` (2620), `checkStatusTransition` (2635), `markDefect` (2751) |
| §4 approval gates | `agency.js` `GATES` (142), `approveGate` (2884); `project-pipeline.js` `ACCEPTOR_ROLES` (58), `isAcceptorAuthorised` (194), `acceptanceRefusal` (239); `agency.js` `ACCEPTOR_ROLES` (182), `isAcceptor` (2537) |
| §5 RACI + role map | `agency.js` `CAPABILITIES` (274), `buildRoster` (327), `ROSTER` (400), `validateRoster` (366), `ROLE_TOKEN_BUDGET` (202), `UNLIMITED_TOKEN_ROLES` (230) |
| §6 invariants P1–P9 | `project-pipeline.js` `checkNoActiveSprintBeforePlanning` (320), `closeProjectSprints` (agency.js 2163), `isFalsifiableCriterion` (100), `validateChecklist` (138), `normaliseCriterion` (165), `wouldSelfAccept` (185), `isAcceptorAuthorised` (194), `deliveryRoles` (210), `acceptanceRefusal` (239), `checkDoneGates` (288), `canTransition` (344), `projectProgress` (410), `migrateProject` (453), `migrateTask` (497); `agency.js` `metrics` (3119), `advanceTask` (2362), `createTask` (2178), `transitionProject` (1611) |
| §7 routes | 66 served `/api/*` routes (52 `server.js` + 14 `ecosystem-routes.js`); `server.js` `taskMatch` (4001), `statusMatch` (4026), `sprintCloseMatch` (4087), `projMatch` (4128), project sub-actions (4248, 4274, 4280, 4297, 4306, 4316, 4346, 4361, 4381, 4392) |

### Corrections made in this pass (old claim → new claim)

1. Project vs task acceptors were conflated. Old claim pointed `agency.js:182 ACCEPTOR_ROLES` at P8 (project acceptance). New: project acceptors are `product_owner_product_manager` or `client` (`project-pipeline.js:58`); task acceptors are `client`, `orchestrator_lead`, `product_owner_product_manager` (`agency.js:182`). §4 now states both.
2. `checkStatusTransition` / `markDefect` pointers: old `agency.js:2713`/`:2752`. New: `:2635` / `:2751`.
3. Server route pointers: old pre-move numbers. New: task PATCH `:4001`, task status `:4026`, sprint close `:4087`, `projMatch` `:4128`, project sub-actions `:4248, :4274, :4280, :4297, :4306, :4316, :4346, :4361, :4381, :4392`.
4. Route count: re-counted for this pass. The office serves 66 `/api/*` routes in total — 52 in `server.js` (45 literal paths + 7 pattern routes) and 14 in `ecosystem-routes.js` (10 literal paths + 4 pattern routes, `meetingMatch` serving two). Counted the way `tools/sop-consistency-check.js` counts them (`pathname ===` literals plus `pathname.match(...)` patterns, both files). §7 and §8 now state the count and which file it is counted from.
5. Budget overrun: old claim "measured against committed (open task estimates) + spent". New: `projectProgress` computes `budgetOverrun = max(0, spentHours - budgetHours)` from done-task estimates only (`project-pipeline.js:430`). A committed-plus-spent variant is reported elsewhere (`agency-requirements.md` cites `briefing.js:265-301`) and was not verified in this pass.
6. `projectProgress` line: old evidence cited `project-pipeline.js:362`; the function is at `:410` and `budgetOverrun` at `:430`.

### Claims I could not verify

- RACI beyond the accountable role (R/C/I columns) comes from `docs/design-project-pipeline.md` §2, not from code; only accountable roles and acceptor roles are code-defined.
- "21 capabilities across 7 departments", "autonomy ticks one project per tick", "lessons recorded on done", "owner notified via digest; authority tier only for strategic forks", and "client-facing owner acceptance screen cut (D3)" are documented in companion docs/decisions and were not traced to code in this pass.
- P9 has no single enforcement symbol in the files read; it is treated as an Orchestrator scheduling rule, not a code guard.
- Trading-role phases/capacities are copied from `CAPABILITIES` but the tech office does not staff them; their eligibility was not exercised.

### What changed in this pass — 2026-12-13 (third pass)

Tree verified: `8ae15a9`. Re-checked every code pointer in §§1–7 and §8
against the tree: `agency.js` — PHASES 92, GATES 142, STATUS_TRANSITIONS 465,
STATUS_AUTHORITY 2620, STATUSES 439, OPEN_STATUSES 412, ESCALATION_PATH 169,
validateRoster 366, ACCEPTOR_ROLES/ACCEPTOR_KINDS 182–183, isAcceptor 2537,
checkStatusTransition 2635, markDefect 2751, advanceTask 2362, approveGate 2884,
activeSprint 1349, createTask 2178, transitionProject 1611, metrics 3119,
closeProjectSprints 2163, triageProject 1697, CAPABILITIES 274, buildRoster 327,
ROSTER 400, ROLE_TOKEN_BUDGET 202, UNLIMITED_TOKEN_ROLES 230; `project-pipeline.js` —
PROJECT_STATUSES 17, ACTIVE_ALIAS_STATUSES 29, isActiveAlias 69,
PROJECT_TRANSITIONS 37, isLegalTransition 77, ACCEPTOR_ROLES 58,
isAcceptorAuthorised 194, wouldSelfAccept 185, deliveryRoles 210,
acceptanceRefusal 239, isFalsifiableCriterion 100, validateChecklist 138,
normaliseCriterion 165, checkDoneGates 288, checkNoActiveSprintBeforePlanning 320,
canTransition 344, projectProgress 410 (budgetOverrun 430), migrateProject 453,
migrateTask 497; `server.js` — taskMatch 4001, statusMatch 4026,
sprintCloseMatch 4087, projMatch 4128, project sub-actions 4248, 4274, 4280,
4297, 4306, 4316, 4346, 4361, 4381, 4392. Counts re-checked: 10 project
sub-actions, 9 refusal reasons named in §3, 21 role rows.

Drift found: none — every pointer and count above resolves to the named symbol
in the tree at `8ae15a9`.

Date: 2026-12-13.

## 9. What changed in this pass — 2026-12-13 (third pass)

The board was re-seeded and this map was re-verified against the tree. The only code
change since the previous pass is in `server.js`: the health route's spawn/journal
window ("keep the journal to the spawns the host window carries"). This map makes no
claim about that route or its spawn/journal window, so there is nothing to correct:
**silent on the health route.** None of the map's `server.js` pointers are affected,
because every one of them sits at or before the project routes, which precede the
health route (`server.js:4467`).

Corrections made in this pass:

1. **Invariant table gained file:line pointers.** §6 previously cited symbols only;
   it now carries the enforcing `file:line` for each of P1–P9 (e.g. P1 at
   `project-pipeline.js:320` / `agency.js:1349` / `agency.js:2178`), matching the
   evidence already recorded in §8. No invariant's substance changed.
2. **One `agency.js` pointer confirmed.** `GATES` is defined at `agency.js:142`
   (the earlier "141" was off by one); §8 already used `:142` and §4 is unchanged.

Confirmations (re-read, still true): the six stages and their legal edges
(`project-pipeline.js:17`, `:37`); the task phase list and the two gates with their
approver roles (`agency.js:92`, `:142`); the three review-lane edges
(`agency.js:465-469`); the escalation path (`agency.js:169`); invariants P1–P9 and
where each is enforced; the role map and capacities; all nine refusal reasons in §3
(each found in `agency.js:2635`); and every project sub-action pointer in §7
(`server.js:4128`, `:4248`, `:4274`, `:4280`, `:4297`, `:4306`, `:4316`,
`:4346`, `:4361`, `:4381`, `:4392`). No claim in §§1–8 had to be retracted.

Harness: `node tools/agency_rules_test.js` (146/0),
`node tools/agency_transition_test.js` (100/0),
`node tools/project_pipeline_test.js` (119/0),
`node tools/sop-consistency-check.js` (323/0).

### What changed in this pass - 2026-12-13 (third pass)

(a) Files and line ranges re-read: `agency.js` lines 92 (PHASES), 138-153 (GATES), 168-173 (ESCALATION_PATH), 182-183 (ACCEPTOR_ROLES/KINDS), 202 (ROLE_TOKEN_BUDGET), 230 (UNLIMITED_TOKEN_ROLES), 2537 (isAcceptor), 2620 (STATUS_AUTHORITY), 2635 (checkStatusTransition), 2751 (markDefect), 366-397 (validateRoster), 412 (OPEN_STATUSES), 439 (STATUSES), 465-469 (STATUS_TRANSITIONS), 472-473 (estimate range), 1349 (activeSprint), 1611 (transitionProject), 1697 (triageProject), 2163 (closeProjectSprints), 2178 (createTask), 2362 (advanceTask), 2884 (approveGate), 3119 (metrics); `project-pipeline.js` lines 17-69 (PROJECT_STATUSES, ACTIVE_ALIAS_STATUSES, isActiveAlias, PROJECT_TRANSITIONS, isLegalTransition, ACCEPTOR_ROLES), 77-100, 138-154 (validateChecklist), 165-177 (normaliseCriterion), 185-196 (wouldSelfAccept, isAcceptorAuthorised), 210-218 (deliveryRoles), 239-280 (acceptanceRefusal), 288-314 (checkDoneGates), 320-328 (checkNoActiveSprintBeforePlanning), 344-404 (canTransition), 410-432 (projectProgress), 453-487 (migrateProject), 497-516 (migrateTask); `server.js` lines 4001 (taskMatch), 4026 (statusMatch), 4087 (sprintCloseMatch), 4128 (projMatch), 4129-4143 (GET project detail), 4201-4414 (project POST sub-actions), 4248 (triage), 4274/4280 (acceptance-criteria + aliases), 4297 (handoff), 4306 (plan), 4316 (deliver), 4346 (verify), 4361 (accept), 4381 (ratify), 4392 (cancel); `ecosystem-routes.js` lines 43-164 (all route handlers); `docs/design-project-pipeline.md` lines 208-233 (invariants).

(b) Route count: 66 served `/api/*` routes in total — 52 in `server.js` (45 literal `pathname ===` paths + 7 `pathname.match(...)` pattern routes) and 14 in `ecosystem-routes.js` (10 literal + 4 pattern, `meetingMatch` serving two). Counted the way `tools/sop-consistency-check.js` counts them (`collectServedRoutes`: literal handlers plus pattern handlers, both files). The office's own check reports the same total.

(c) Corrections made: (1) Added the missing served-route count (66 = 52 `server.js` + 14 `ecosystem-routes.js`) to §7 and §8, with the file it is counted from, replacing the earlier "no total route count asserted" note. (2) Updated the "Corrections made in this pass" entry for the route count to record the counted total. All other pointers were re-read and still resolve to the same lines; no phase list, gate id, approver role, P-number or role phase-eligibility claim had to be changed.

(d) Verdict: the map still matches the code. Six stages and legal edges, task phase list and two gates with approver roles, three review-lane edges, escalation path, invariants P1-P9, role map and capacities, refusal reasons, and every project sub-action pointer were re-read and hold. The only gap closed in this pass was the missing route count. Harness: `node tools/sop-consistency-check.js` (323 passed, 0 failed), `node tools/deliverable_ref_check.js`.
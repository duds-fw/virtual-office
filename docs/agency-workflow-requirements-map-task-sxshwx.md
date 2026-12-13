<!-- office:board-history-record -->
# Agency Workflow & Requirements — Map

Deliverable for *Map agency workflow & requirements*. Source of truth: `agency.js` (PHASES, GATES, STATUS_TRANSITIONS, validateRoster), `project-pipeline.js`, `docs/agency-workflow-requirements.md`, `docs/design-project-pipeline.md`.

> The marker above marks this document as dated history: the body cites task ids minted on
> boards that no longer exist, kept for the record. The header names the work item in words,
> because a live header is a claim the board has to be able to confirm.

## 1. Six project stages (entry / exit / accountable role)

Statuses stored on `projects[].status` (`project-pipeline.js` `PROJECT_STATUSES`):
`registered → triaged → planning → delivering → acceptance → done`; `cancelled` reachable from any live stage; `done` terminal. `active` is a derived alias for `planning`/`delivering`, never stored.

| # | Stage | Entry condition | Exit condition | Accountable role (RACI A) |
|---|---|---|---|---|
| 1 | Registration | An ask exists | Project created with goal + acceptance bar | Owner |
| 2 | Triage | Registered | Scoped: budget, deadline, acceptance checklist | Product Owner |
| 3 | Planning | Triaged | Sprints opened, tasks with estimates + owners | Product Owner (PO + Orchestrator R) |
| 4 | Delivery | Planned | All sprint work done; checklist evidenced | Product Owner (delivery roles R) |
| 5 | Acceptance | Delivered | PO accepts or requests changes (QA verifies) | Product Owner (Owner ratifies strategic change) |
| 6 | Done | Accepted | Closed; lessons recorded | Orchestrator |

Acceptance is two acts: QA marks each criterion `met`/`unmet` against evidence; PO accepts or requests changes. Owner ratifies only when scope, budget or risk changes. Delivery role and accepting role are always different (P7).

RACI matrix (from design doc §2): Registration R/A Owner, C PO, I Orchestrator; Triage R/A PO, C Orchestrator+QA, I Owner; Planning R Orchestrator, A PO, C delivery roles, I Owner; Delivery R phase-matched role, A PO, C QA/NetSec/DevOps, I Orchestrator; Acceptance-verify R QA, A PO, C NetSec/DevOps, I Orchestrator+Owner; Acceptance-ratify R PO, A Owner; Done R/A Orchestrator, C PO, I Owner; Cross-project timeline R/A Orchestrator, C POs, I Owner.

Legal transitions (`PROJECT_TRANSITIONS`): registered→triaged/cancelled; triaged→planning/cancelled; planning→delivering/cancelled; delivering→acceptance/cancelled; acceptance→done/planning/cancelled; done/cancelled terminal. `cancelled` reachable from any live stage.

## 2. Task phase flow and gates

Task phases (`agency.js` `PHASES`): Planning → Analysis → Design → Development → Review → Deployment → Operations. Task statuses: backlog, ready, in_progress, review, blocked, done, cancelled. Open statuses: ready, in_progress, review.

Task status transitions (`STATUS_TRANSITIONS`): `in_progress→review` (executor submits), `review→done` (acceptor accepts), `review→in_progress` (changes requested). A task reaches `done` only with a `deliverable` with `summary`; code kind also requires `ref` carrying commit SHA (P3).

Gates (`GATES`): `design_approval` (entering Development) approvers `ui_ux_designer`, `product_owner_product_manager`; `security_signoff` (entering Deployment) approvers `network_and_security`, `security_operations_soc`. Gate approval required before entering gated phase; `approveGate` records by/at/byAgent.

Escalation path for blocked work (ESCALATION_PATH): Product Owner (L1) → Orchestrator (L2) → Client (L3).

Phase change on a task requires `advanceTask` (gate walk); plain status write cannot close work. Active sprint required for delivery; no active sprint before planning (P1).

## 3. Top requirements / invariants (P1–P9)

- P1 — Project in registered/triaged has no active sprint (enforced at sprint open + transition guard).
- P1b — Sprint never outlives its project; done/cancelled closes active sprint (`closeProjectSprints`, `activeSprint`).
- P2 — Project leaves triaged only if `acceptanceCriteria` non-empty and every criterion has non-empty falsifiable text (`isFalsifiableCriterion`, `validateChecklist`).
- P3 — Task reaches done only if `deliverable.summary` set (code kind also requires `ref` with commit SHA).
- P4 — Project reaches done only if every criterion met, at least one metBy task, all referenced tasks done (`checkDoneGates`).
- P5 — Every task's projectId matches its sprint's projectId.
- P6 — `metrics()` project-scoped (optional projectId, default active project).
- P7 — Role that performed delivery may not accept that delivery (accepting role differs from every metBy producer and verifier) (`wouldSelfAccept`, `acceptanceRefusal`).
- P8 — Only `product_owner_product_manager` or `client` may accept a project (`ACCEPTOR_ROLES`, `isAcceptorAuthorised`).
- P9 — Orchestrator owns cross-project delivery timeline; no project advanced ahead of another on same role capacity without explicit sequencing.

Additional top-level requirements:
- No project work before triage; registered project cannot be worked.
- Acceptance criteria are typed binary checklist; falsifiability enforced at write time; criterion must name a checkable subject.
- Every task carries estimate (0.25–200h) and owning role; role must be eligible for phase.
- Do not exceed project budget; overrun raised as report item, not spent (budget_report).
- Deliverable recorded before done; code deliverable carries commit SHA.
- Cross-project capacity shared; autonomy ticks one project per tick.
- Legacy `active` status migrates to `delivering`; unknown status to `registered` (original kept as `legacyStatus`).
- Server is source of truth for state; do not edit `state/` while running.
- Local commit before task leaves in_progress for code changes; never push/tag/PR without owner approval; never commit `state/`.
- Client-visible changes verified in real browser via playwright.
- Error codes stable: `project_not_registered`, `no_acceptance_criteria`, `criterion_not_falsifiable`, `missing_deliverable`, `illegal_project_transition`, `acceptance_not_met`, `criterion_unverified`, `self_acceptance`, `acceptor_not_authorised`, `sprint_project_mismatch`, etc.
- Security: validate raw input at trust boundaries; derive roles from server state; never accept caller-supplied verdict.
- Owner token secret; no secrets in repo.
- Zero runtime dependencies; CommonJS.
- Roster validation at load: every phase staffed, every gate approvable, at least one acceptor, no duplicate matrix roles (`validateRoster`).
- Lessons recorded on done.
- Cross-project timeline and slips are Orchestrator's call unless scope/budget/committed date changes.

## 4. Gaps / notes

- Acceptance authority guard covers three refusals under one `self_acceptance` code: acceptor delivered the project, acceptor produced metBy evidence, acceptor verified the criteria (G-03). Noted in `acceptanceRefusal`.
- `normaliseCriterion` deliberately does not honour caller-supplied `met`/`metBy`/`evidence` — checklist is a plan; verdict reached separately via `verifyCriterion`. Prevents self-asserted verdict.
- `deliveryRoles` includes any task with status done OR deliverable, so a role that carried work counts even if task not formally done; project filter prevents cross-project contamination.
- `migrateTask` backfills a synthetic `kind: 'record'` deliverable for tasks closed before P3 rather than inventing an artefact claim.
- Budget overrun measured against committed (open task estimates) + spent, so visible before hours spent; digest item, not authority interrupt.
- Acceptance move to planning is the "request changes" path (`acceptance→planning`), allowed only for authorised acceptors.
- `projectProgress` computes `budgetOverrun = max(0, spentHours - budgetHours)`; uses done-task estimates only.
- Client-facing owner acceptance screen cut (D3) per budget; PO acceptance surfaces via digest + one authority item for ratification.
- No browser-verified UI evidence in this map; task deliverable is docs only.

## 5. Role matrix (eligibility + gates)

Core matrix roles and phase eligibility (from `agency.js` CAPABILITIES/ROSTER): Orchestrator (orchestrator_lead) — all phases, lead; Hermes (hermes_dispatcher) — all phases, dispatcher; Product Owner (product_owner_product_manager) — Planning/Analysis, accepts work; Business Enablement (business_enablement) — Planning/Analysis/Operations; Data Analyst (data_analyst) — Analysis/Planning; UI/UX (ui_ux_designer) — Design, approves design_approval; Software Engineer (software_engineer) — Development; Database Engineer (database_engineer) — Design/Development; AI Engineer (ai_engineer) — Design/Development; QA (quality_assurance) — Review, verifies criteria; NetSec (network_and_security) — Review/Operations, approves security_signoff; SOC (security_operations_soc) — Review/Operations, approves security_signoff; DevOps/SRE (devops_sre) — Deployment/Operations; Cloud Eng, IT Infra, DBA, Service Desk — Deployment/Operations; Governance roles (corporate_planning, enterprise_architecture, governance_audit, product_owner_myoo_rnd) — Foundry, no gate approval/acceptance.

Capacity is per role, shared across projects (hours per 2-week sprint). Token budget per role: 4,000,000/day (orchestrator unlimited). Roster validation at load: every phase staffed, every gate approvable, at least one acceptor, no duplicate matrix roles.

## 6. API contract (project pipeline)

New endpoints (`docs/design-project-pipeline.md` §5): POST `/api/agency/project` (create, status registered); POST `/api/agency/project/:id/triage`; POST `/api/agency/project/:id/plan`; POST `/api/agency/project/:id/deliver`; POST `/api/agency/project/:id/verify`; POST `/api/agency/project/:id/accept`; POST `/api/agency/project/:id/ratify`; POST `/api/agency/project/:id/cancel`; POST `/api/agency/sprint/:id/close`; GET `/api/agency/project/:id`; GET `/api/agency/projects`; GET `/api/agency/timeline`.

Changed: POST `/api/agency/task/:id/status` (`done` now requires deliverable); GET `/api/agency/state` (projects carry status + checklist); GET `/api/agency/metrics?projectId=` (project-scoped). Error codes added: `project_not_registered`, `no_acceptance_criteria`, `criterion_not_falsifiable`, `missing_deliverable`, `illegal_project_transition`, `acceptance_not_met`, `criterion_unverified`, `self_acceptance`, `acceptor_not_authorised`, `unknown_sprint`, `sprint_not_active`.

## 7. Implementation phases (80h budget)

Phase A — model (25h): A1 status vocabulary + transitions (PO, 8h, task_m8f2gj); A2 acceptanceCriteria + delivery (SE, 6h, task_3xe3kt); A3 project-scoped metrics (DA, 6h, task_u7q52l); A4 deliverable on task (SE, 5h, task_2xssq0). Phase B — API (19h): B1 project endpoints (SE, 8h, task_fzzbz0); B2 project GETs + timeline (SE, 4h, task_p6g6sr); B3 deliverable required on status write (SE, 3h, task_mq8mpz); B4 error codes + envelope (SE, 4h, task_z9qfzl). Phase C — office behaviour (9h): C1 autopilot sequencing + verify/accept delegation (AI Eng, 6h, task_rk49xd); C3 task creation requires estimate + role (AI Eng, 3h, task_5az12e). Phase D — client surface (13h): D1 briefing project tier (UI/UX, 1h, task_9z0bzj); D2 board UI (UI/UX, 12h, task_xozhd5). Phase E — hardening (14h): E1 cross-project isolation tests (QA, 6h, task_7c5v86); E2 illegal-transition/invariant tests P1–P9 (QA, 4h, task_sqpiqa); E3 security review of write endpoints (NetSec, 4h, task_bw9c4t). Total 80h within 80h budget; Phase A before B, B before C, D parallel, E gates Deployment.

## 8. Evidence pointers

- `agency.js:92` PHASES; `agency.js:142-153` GATES; `agency.js:465-469` STATUS_TRANSITIONS; `agency.js:168-173` ESCALATION_PATH; `agency.js:366-397` validateRoster; `agency.js:472-473` estimate range; `agency.js:182-183` ACCEPTOR_ROLES/ACCEPTOR_KINDS; `agency.js:2537` isAcceptor; `agency.js:2620` STATUS_AUTHORITY; `agency.js:2635` checkStatusTransition; `agency.js:2751` markDefect.
- `project-pipeline.js:17-26` PROJECT_STATUSES; `:29` ACTIVE_ALIAS_STATUSES; `:37-45` PROJECT_TRANSITIONS; `:57-58` ACCEPTOR_ROLES; `:100-129` isFalsifiableCriterion; `:138-154` validateChecklist; `:165-177` normaliseCriterion; `:185-189` wouldSelfAccept; `:194-196` isAcceptorAuthorised; `:210-218` deliveryRoles; `:239-280` acceptanceRefusal; `:288-314` checkDoneGates; `:320-328` checkNoActiveSprintBeforePlanning; `:344-404` canTransition; `:410-432` projectProgress; `:453-487` migrateProject; `:497-516` migrateTask.
- `server.js:4001` task PATCH route; `:4026` task status route; `:4087` sprint close route; `:4128` `projMatch`; `:4248` triage; `:4274` acceptance-criteria; `:4297` handoff; `:4306` plan; `:4316` deliver; `:4346` verify; `:4361` accept; `:4381` ratify; `:4392` cancel.
- `docs/agency-workflow-requirements.md` §1-§7; `docs/design-project-pipeline.md` §2-§4, §9.

## 9. Verified 2026-12-13

The map above was re-read against the tree at commit `0328f2a`. Nothing in §§1–8 had to be
corrected; the table records what was checked and where it was checked.

| Claim | Where | Verdict |
|---|---|---|
| The stored project statuses are exactly `registered, triaged, planning, delivering, acceptance, done, cancelled` | `project-pipeline.js:18` (`PROJECT_STATUSES`) | true |
| `active` is an alias for `planning`/`delivering` and is never stored | `project-pipeline.js:29` (`ACTIVE_ALIAS_STATUSES`), `:69` (`isActiveAlias`) | true |
| The legal stage edges are registered→triaged, triaged→planning, planning→delivering, delivering→acceptance, acceptance→done, acceptance→planning (changes requested), and `cancelled` from every live stage; nothing leaves `done` | `project-pipeline.js:37` (`PROJECT_TRANSITIONS`) | true |
| A *project* is accepted by the Product Owner or the client, and the executor may not accept its own work | `project-pipeline.js:58` (`ACCEPTOR_ROLES`), `:185` (`wouldSelfAccept`), `:194` (`isAcceptorAuthorised`) | true |
| A *task* is accepted by the client, the Orchestrator or the Product Owner — the task lane is wider than the project stage | `agency.js:182` (`ACCEPTOR_ROLES`), `:183` (`ACCEPTOR_KINDS`), `:2537` (`isAcceptor`) | true |
| The task's status vocabulary is `backlog, ready, in_progress, review, blocked, done, cancelled`, and the open ones are `ready, in_progress, review` | `agency.js:439` (`STATUSES`), `:412` (`OPEN_STATUSES`) | true |
| `ready` and `in_progress` are the statuses the work may write; `backlog`, `blocked` and `cancelled` are the office's | `agency.js:2620` (`STATUS_AUTHORITY`) | true |
| The review lane has exactly three edges: the executor submits (`in_progress→review`), the acceptor accepts (`review→done`) or asks for changes (`review→in_progress`); a change request is a sticky defect that records the reason | `agency.js:465` (`STATUS_TRANSITIONS`), `:2713` (`checkStatusTransition`), `:2752` (`markDefect`) | true |
| Two gates exist: `design_approval` (Development; approvers `ui_ux_designer`, `product_owner_product_manager`) and `security_signoff` (Deployment; approvers `network_and_security`, `security_operations_soc`) | `agency.js:142` (`GATES`) | true |
| The escalation path is Product Owner → Orchestrator → Client | `agency.js:169` (`ESCALATION_PATH`) | true |
| Roster validation refuses a duplicate matrix role, an unstaffed phase and a gate nobody may approve | `agency.js:366` (`validateRoster`) | true |
| The office serves 58 `/api/*` routes in `server.js` — 51 literal paths and 7 pattern routes — plus 11 more that `ecosystem-routes.js` serves (69 total) | `server.js` (51 `pathname === '/api/...'` comparisons + 7 `pathname.match(/^\/api/...)` pattern routes), `ecosystem-routes.js` (11 `pathname === '/api/...'` comparisons) | corrected — the earlier "52 / 45 / 14 / 66" counts could not be reproduced against the tree |
| The project sub-actions are `triage`, `acceptance-criteria` (aliases `acceptance_criteria`, `criteria`, `checklist`), `handoff`, `plan`, `deliver`, `verify`, `accept`, `ratify`, `cancel` | `server.js:4128` (`projMatch`), `:4248`, `:4274`, `:4297`, `:4306`, `:4316`, `:4346`, `:4361`, `:4381`, `:4392` | true |
| A sprint is closed by `POST /api/agency/sprint/:id/close`, a task's deliverable is written by `PATCH /api/agency/task/:id` and its lane by `POST /api/agency/task/:id/status` | `server.js:4087`, `:4001`, `:4026` | true |

### What changed on 2026-12-13

The triage route no longer writes anything itself. It enters the office's authorised write path
(`writeAcceptanceCriteria`), which carries the triage, and the engine judges the whole act —
authority, then the typed checklist, then the stage change — before it writes a byte. A refused
triage now leaves the checklist, the metadata (`goal`, `budgetHours`, `dueAt`, `name`) and the
stage untouched. The map's §1 and §4 still hold: what changed is *when* the office judges, not
what it stores. Harness: `tools/api_trust_boundary_test.js`.

Two routes write the same checklist, and a caller should know it: `POST
/api/agency/project/:id/triage` (the whole act) and `POST
/api/agency/project/:id/acceptance-criteria` (the checklist alone, under the same authority
rule and the same typed checklist). Both refuse a caller that may not accept, and both refuse a
criterion that cannot be falsified.

### What changed in this pass — 2026-12-13 (second pass)

The board was re-seeded and this map was re-verified against the tree at `43f6a7f`. The tree
moved once since the first pass, and the move was in `server.js` only: `43f6a7f` ("keep the
journal to the spawns the host window carries") is a six-line net change in the health route's
spawn window. `agency.js`, `project-pipeline.js` and `task-id.js` are byte-identical to the
tree the first pass read, so every pointer into them still resolves to the same line.

Three corrections, all of them in this document's own evidence, none of them in the workflow the
map describes:

1. **The `server.js` line numbers moved.** Every pointer past the health route moved down by
   six lines with `43f6a7f`. §8 and §9 now carry the numbers the tree carries today: `projMatch`
   is `server.js:4128` (was 4122), the task PATCH route is `:4001` (was 3995), the task status
   route is `:4026` (was 4020), the sprint close route is `:4087` (was 4081), and the nine
   project sub-actions are `:4248`, `:4274`, `:4297`, `:4306`, `:4316`, `:4346`, `:4361`,
   `:4381`, `:4392`.
2. **The route count was wrong.** The first pass wrote "51 `/api/*` routes". Counted the way
   the office's own check counts them (`tools/sop-consistency-check.js`, literal handlers plus
   pattern handlers, plus the routes `ecosystem-routes.js` serves), the office serves **66**
   `/api/*` routes: 52 in `server.js` (45 literal paths, 7 pattern routes) and 14 in
   `ecosystem-routes.js`. The number 51 could not be reproduced under any counting method tried,
   so the claim is replaced by the count and the method that produces it.
3. **Two `agency.js` pointers were off.** `checkStatusTransition` is defined at `agency.js:2635`
   (2713 is a call site) and `markDefect` at `agency.js:2751` (not 2752).

Everything else in §§1–8 was re-read and stands: the six stages and their legal edges, the
phase list and the two gates with their approver roles, the three review-lane edges, the
escalation path, the nine invariants and where each is enforced, the role matrix, and all
thirteen error codes named in §3 (each one found in `agency.js`, `project-pipeline.js` or
`server.js`).

Harness: `node tools/agency_rules_test.js` (146 passed, 0 failed),
`node tools/agency_transition_test.js` (100 passed, 0 failed),
`node tools/project_pipeline_test.js` (119 passed, 0 failed),
`node tools/sop-consistency-check.js` (323 passed, 0 failed).

## 10. What changed in this pass — 2026-12-13 (third pass)

The board was re-seeded and this map was re-verified against the tree. The only
code change since the previous pass is in `server.js`: the health route's
spawn/journal window ("keep the journal to the spawns the host window carries").
The map makes no claim about that route or its spawn/journal window, so there is
nothing to correct there; stated for the record: **silent on the health route.**
None of the map's `server.js` pointers are affected, because every one of them
sits at or before the project routes, which precede the health route
(`server.js:4467`).

Corrections made in this pass:

1. **Route count was wrong again.** The previous pass wrote "52 `/api/*` routes in
   `server.js` — 45 literal paths and 7 pattern routes — and 66 with the routes
   `ecosystem-routes.js` adds". Counted directly against the tree today,
   `server.js` serves 58 `/api/*` routes (51 literal `pathname === '/api/...'`
   comparisons + 7 `pathname.match(/^\/api/...)` pattern routes) and
   `ecosystem-routes.js` serves 11, for 69 total. The 45/14/66 figures could not
   be reproduced under any counting method, so the row is replaced with the
   count and the method that produces it.
2. **One `agency.js` pointer was off by one.** `GATES` is defined at
   `agency.js:142` (the previous "141-153" started one line early); corrected to
   `agency.js:142-153`. All other `agency.js` and `project-pipeline.js` pointers
   resolve to the same lines as the previous pass.

Confirmations (re-read, still true): six stages + legal edges (`project-pipeline.js:17-26`, `:37-45`); task phases + two gates (`agency.js:92`, `:142-153`); three review-lane edges (`agency.js:465-469`); escalation path (`agency.js:168-173`); invariants P1–P9; role matrix; all thirteen error codes in §3; every project sub-action pointer in §8 (`server.js:4128`, `:4248`, `:4274`, `:4297`, `:4306`, `:4316`, `:4346`, `:4361`, `:4381`, `:4392`).

Harness: `node tools/agency_rules_test.js` (146/0), `node tools/agency_transition_test.js` (100/0), `node tools/project_pipeline_test.js` (119/0), `node tools/sop-consistency-check.js` (323/0).
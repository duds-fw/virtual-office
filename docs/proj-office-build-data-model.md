# Project & Sprint Data Model — `proj_office_build` / `sprint_1`

**Status:** in force for Sprint 1 · **Author:** Product Owner delegate (documenter) · **Date:** 2026-12-05 · **Verified against:** `d0d4dfd`

The canonical model is `docs/agency-data-model.md`; this document does not restate it, it binds it. It says which record this sprint runs on, which writer owns which field, which invariant is enforced by which symbol, and where the code and the design disagree for this project and sprint. Precedence is unchanged — the code wins (`AGENTS.md`); the pipeline design is `docs/design-project-pipeline.md`; the stage machine is `project-pipeline.js`.

## 1. Scope

### 1.1 The project

| field | value | source |
|---|---|---|
| `id` | `proj_office_build` | `defaultDb`, `agency.js:485` |
| `name` | Build the Virtual Office to work like a real agency | `agency.js:486` |
| `goal` | Transform the 3D virtual office into a real agency: projects, sprints, approval gates, standups, client feedback, escalation, metrics, workload and resource management. | `agency.js:487` |
| `client` | `internal` | `agency.js:488` |
| `status` | `delivering` | `agency.js:493` |
| `budgetHours` | 480 | `agency.js:494` |
| `acceptanceCriteria` | `[]` — empty (§7 Q1) | `agency.js:498` |

`proj_office_build` is seeded in the pipeline vocabulary, so it is already past `registered`, `triaged` and `planning`: `active` is a derived alias, never stored (`project-pipeline.js:29`, `project-pipeline.js:69-71`). Every state the office reads is migrated onto the pipeline model (`migrateProject`, `project-pipeline.js:385-419`).

### 1.2 The sprint

| field | value | source |
|---|---|---|
| `id` | `sprint_1` | `defaultDb`, `agency.js:501` |
| `name` | Sprint 1 — Agency Foundation | `agency.js:503` |
| `goal` | Ship the agency core: project/sprint model, resourced workload, approval gates. | `agency.js:504` |
| window | 14 days from the seed instant (`endDate` = `startDate` + 14 × 86400000) | `agency.js:505-506` |
| `status` | `active` | `agency.js:507` |
| backlog | 10 seeded tasks, one per phase, 4–16h each | `seedSprintOne`, `agency.js:701-749` |

The sprint goal is what the sprint's shape must serve: every task names the project, an estimate and an owning role; the approval gates sit on the phase boundary, not on the task's status. The first row of the seeded backlog is this task — "Define project & sprint data model", phase `Planning`, role `product_owner_product_manager`, 8h (`seedSprintOne`, `agency.js:706`). Four rules carry that goal, each enforced by a symbol: a task lives only in a sprint of its own project (`createTask`, `agency.js:1869`); it carries an estimate of 0.25–200h and a phase-eligible role (`agency.js:1858-1874`); the phase advance stops at an unsigned gate (`advanceTask`, `agency.js:2024-2097`); an estimate is a reservation against shared role capacity (`assignTask`, `agency.js:1948-1957`).

## 2. Entities

The exhaustive field tables are `docs/agency-data-model.md` §2.1–§2.3 (project, sprint, task), §2.4 (gates) and §5 (capacity). The tables below state, for this project and sprint, the field's type and meaning, the symbol that writes it, and the invariant that holds.

### 2.1 Project — `projects[]`

| field | type | meaning | written by | invariant |
|---|---|---|---|---|
| `id` | string | the project's key | `createProject` (`agency.js:1478`) | `proj_` + 6 base36 chars |
| `status` | enum(7) | the pipeline stage | `createProject` (`agency.js:1482`), `transitionProject` (`agency.js:1545`) | one of the seven in `project-pipeline.js:18-26`; moves only along `PROJECT_TRANSITIONS` (`project-pipeline.js:37-45`) |
| `goal` | string | what the office is trying to achieve | `createProject` (`agency.js:1480`) | free text; a goal is not an acceptance criterion |
| `acceptanceCriteria[]` | object[] | the typed checklist | `setAcceptanceCriteria` (`agency.js:1588`), `verifyCriterion` (`agency.js:1642`) | non-empty and falsifiable before leaving `triaged` (P2, `project-pipeline.js:273-276`); `met:true` needs evidence (`agency.js:1669-1684`) |
| `budgetHours` | number | the project's hour budget | `createProject` (`agency.js:1488`) | 480 for this project; overrun = `max(0, spent − budget)` (`project-pipeline.js:362`) |
| `delivery` | object \| null | the write-up of what the project delivered | `transitionProject` (`agency.js:1549-1551`) | stored verbatim from the caller; the engine assembles nothing (§7 Q2) |
| `acceptedBy`, `ratified` | matrixRole \| null, boolean | who closed it, and whether the owner ratified | `transitionProject` (`agency.js:1555-1556`) | `ratified` ⇔ `acceptedBy === 'client'`; only the PO or the client may accept (P8, `project-pipeline.js:58`, `project-pipeline.js:190-192`) |

### 2.2 Sprint — `sprints[]`

| field | type | meaning | written by | invariant |
|---|---|---|---|---|
| `id`, `projectId` | string | the sprint's key and its project | `createSprint` (`agency.js:1790-1791`) | the project must exist (`agency.js:1769-1771`); one active sprint per project — opening one completes the incumbent (`agency.js:1783-1788`) |
| `goal` | string | what the sprint must ship | `createSprint` (`agency.js:1793`) | free text; `sprint_1`'s goal is in §1.2 |
| `startDate`, `endDate` | ms | the sprint window | `createSprint` (`agency.js:1795`) | `endDate = startDate + days × 86400000`, `days` default 14; for `sprint_1` relative to the seed instant |
| `status` | `active` \| `completed` | whether the sprint is open | `createSprint` (`agency.js:1796`), `closeSprint` (`agency.js:1819`), `closeProjectSprints` (`agency.js:1843`) | a `registered`/`triaged` project may hold no active sprint (P1, `agency.js:1773-1775`); a project that reaches `done`/`cancelled` closes its sprint inside that transition (`agency.js:1564-1566`) |

### 2.3 Task — `tasks[]`

| field | type | meaning | written by | invariant |
|---|---|---|---|---|
| `id`, `projectId`, `sprintId` | string | the task's key and its bindings | `createTask` (`agency.js:1876-1878`) | the sprint must exist and belong to the same project, else `sprint_project_mismatch` (`agency.js:1869`); null when the project has no active sprint (`activeSprint`, `agency.js:1262-1265`) |
| `phase` | enum(7) | where the work sits | `createTask` (`agency.js:1858`), `advanceTask` (`agency.js:2088`), `updateTask` (`agency.js:2859`) | `PHASES` (`agency.js:88`); an unknown phase coerces to `Planning` (`agency.js:1858`); a patch moves only to the next phase, and only with that phase's gate signed (`agency.js:2860-2868`) |
| `role` | matrixRole | the executing role | `createTask` (`agency.js:1863`), `advanceTask` (`agency.js:2089`) | on the roster and eligible for the phase, else `invalid_role`/`role_not_eligible` (`agency.js:1860-1861`); re-derived from `PHASE_ROLE` only when the current role cannot serve the phase (`roleForPhase`, `agency.js:1222-1225`) |
| `estimateHours`, `points` | number | the reservation, and its story points | `createTask` (`agency.js:1873-1884`) | 0.25–200 (`validEstimate`, `agency.js:1181-1184`); points = `max(1, round(hours / 4))` (`pointsFor`, `agency.js:1171-1173`) |
| `ownerId` | string \| null | the roster id doing the work | `assignTask` (`agency.js:1959`); `advanceTask` clears it (`agency.js:2093`) | the owner must satisfy `agentEligibleForTask` (`agency.js:1232-1240`): same matrix role, works the phase, not a manager, has a subagent |
| `status` | enum(7) | the lifecycle position | `createTask` (`agency.js:1887`), `applyStatusTransition` (`agency.js:2309`), `advanceTask` | `STATUSES` (`agency.js:402`); an unknown status is refused, never stored (`isKnownStatus`, `agency.js:1176-1178`) |
| `deliverable` | object \| null | what the task produced | `updateTask` (`agency.js:2926-2932`, `agency.js:2983`) | `summary` required before close (P3, `agency.js:2240-2246`); `kind === 'code'` also needs `ref` (`agency.js:2247-2249`); the ref must resolve (`agency.js:2250-2254`) |
| `acceptanceStatus` | enum(3) | the per-task verdict | `applyStatusTransition` (`agency.js:2310-2321`), `updateTask` (`agency.js:2985-2991`) | `pending, accepted, changes_requested`; a verdict other than `pending` needs an acceptor who is not the executor (`agency.js:2889-2900`) |

Signed approvals live on `task.gates` (`approveGate`, `agency.js:2438-2442`); the clock fields (`createdAt`, `startedAt` on entry to `in_progress`, `completedAt` on close, `dueAt` = the sprint's `endDate`) are written by `createTask`, `setTaskStatus` (`agency.js:2346`) and `advanceTask` (`agency.js:2068`). The full field list is `docs/agency-data-model.md` §2.3.

### 2.4 Phase, gate, role, capacity, deliverable

**Phase.** `PHASES` (`agency.js:88`) is the ordered list; `PHASE_ROLE` (`agency.js:100-108`) names the role the office expects in each phase; `CAPABILITIES[].phases` (`agency.js:244-269`) names every role that may work it; `vocabulary()` (`agency.js:3255-3258`) publishes the roster-derived set per phase, so no reader hardcodes it.

**Gate.** `GATES` (`agency.js:111-122`) holds two — `design_approval` (Development) and `security_signoff` (Deployment) — each with `id`, `label` and `approverRoles`; `approveGate` (`agency.js:2394-2453`) writes it and refuses unless the caller is an agent with the `approve` scope, the gate exists, it belongs to the task's current or next phase, it is not already approved, and the caller's matrix role is in `approverRoles`.

**Role / agent.** A roster entry (`buildRoster`, `agency.js:290-318`) is `{id, name, title, matrixRole, subagent, capacityHours, phases, manager, department}`. `capacityHours` and `phases` belong to the capability, not the site: a site may rename a person, not redefine what the role is (`agency.js:366-373`); `validateRoster` (`agency.js:329-360`) refuses a roster that cannot work a phase, cannot approve a gate, or has no acceptor.

**Capacity.** A derived figure, not a record: `loadHours`, `freeHours`, `utilization`, from `loadFor` (`agency.js:1279-1284`), `freeHours` (`agency.js:2014-2018`) and `workload` (`agency.js:1318-1345`) — see §5.

**Deliverable.** `{kind, summary, ref, url, at}`, written by `updateTask` (`agency.js:2926-2932`); `kind` is any non-empty string (the design doc's enum is not enforced); `ref` may be a path or a qualified `<repository>:<sha>` and must resolve (`resolveRef`, `agency.js:23`).

## 3. Task lifecycle

`STATUSES` (`agency.js:402`): `backlog, ready, in_progress, review, blocked, done, cancelled`. `review` is **open** work and still holds capacity (`OPEN_STATUSES`, `agency.js:375`); `done` and `cancelled` are closed (`agency.js:381`).

The rule is not a general graph. `checkStatusTransition` (`agency.js:2200-2288`) constrains four edges; every other write to a known status is a plain status write (`move: 'status_write'`, `agency.js:2287`).

| from | to | who may make it | what must be true | source |
|---|---|---|---|---|
| `backlog` | `ready` | the office, when it staffs the task | an eligible agent with the hours — `assignTask` refuses with `insufficient_capacity` otherwise | `agency.js:1948-1960` |
| any | `in_progress` | any caller holding a matrix role | the status is known; `startedAt` stamped; the owner's session set to `working` | `agency.js:2334`, `agency.js:2346-2354` |
| `in_progress` | `review` | the executor (the task's `ownerId`), or an acceptor | the status is `in_progress`, else `invalid_transition` | `agency.js:2278-2286` |
| `review` | `done` | an acceptor who is **not** the executor | acceptor = `client`, `orchestrator_lead` or `product_owner_product_manager`, or a console/owner caller (`isAcceptor`, `agency.js:2182-2186`); the phase's gate is approved (`gate_pending`, `agency.js:2226-2235`); a deliverable with `summary` exists, a `code` deliverable carries `ref`, and the ref resolves | `agency.js:2202-2255` |
| `review` | `in_progress` | an acceptor who is **not** the executor | changes requested; `defect` and `defectAt` are stamped and stay stamped | `agency.js:2257-2276`, `markDefect` `agency.js:2297-2300` |
| any | `done` (not from `review`) | nobody | `completion_requires_advance` — closing outside the lane is `advanceTask`'s job | `agency.js:2202-2211` |
| any | `blocked` | any caller holding a matrix role | `blockedReason` recorded and an escalation raised | `agency.js:2373-2376` |
| any | `cancelled` | any caller holding a matrix role | the cancel route refuses a task in `in_progress` or `review` (`task_in_progress`) and removes the task and its escalations | `cancelTask`, `agency.js:3030-3034` |

`STATUS_TRANSITIONS` (`agency.js:428-432`) names the three review-lane moves — `executor_submits`, `acceptor_accepts`, `changes_requested` — and `applyStatusTransition` (`agency.js:2308-2326`) writes the verdict, so the status route and the PATCH route cannot diverge (`agency.js:2970-2979`). The other way a task moves is the phase advance (`advanceTask`, `agency.js:2024-2097`): one phase at a time, the next phase's gate signed or the task is blocked (`gate_pending`, `agency.js:2080-2086`), and in the last phase the task closes only with a deliverable (`agency.js:2032-2066`).

## 4. Phases and gates

| # | phase | default owning role | other staffed roles that may work it | gate to enter | approver roles |
|---|---|---|---|---|---|
| 1 | Planning | `product_owner_product_manager` | `business_enablement`, `data_analyst` | — | — |
| 2 | Analysis | `business_enablement` | `data_analyst` | — | — |
| 3 | Design | `ui_ux_designer` | `database_engineer`, `ai_engineer` | — | — |
| 4 | Development | `software_engineer` | `database_engineer`, `ai_engineer` | `design_approval` | `ui_ux_designer`, `product_owner_product_manager` |
| 5 | Review | `quality_assurance` | `network_and_security`, `security_operations_soc` | — | — |
| 6 | Deployment | `devops_sre` | `cloud_engineer`, `it_infrastructure`, `database_administrator` | `security_signoff` | `network_and_security`, `security_operations_soc` |
| 7 | Operations | `it_support_service_desk` | `business_enablement`, `network_and_security`, `security_operations_soc`, `devops_sre`, `cloud_engineer`, `it_infrastructure`, `database_administrator` | — | — |

Phase order and the default role come from `PHASES` (`agency.js:88`) and `PHASE_ROLE` (`agency.js:100-108`); the other roles are the tech office's staffed, non-manager capabilities in `CAPABILITIES` (`agency.js:243-270`, `DEFAULT_ROSTER` `agency.js:276-279`). `orchestrator_lead` and `hermes_dispatcher` cover every phase but are **managers**: `agentEligibleForTask` excludes them (`agency.js:1237`), so no task can be assigned to either.

**What a gate requires** — `approveGate` (`agency.js:2394-2453`) and the route `POST /api/agency/approve` (`server.js:3446-3469`): the caller is an agent holding the `approve` scope, and if the body names a role it must be the caller's own (`server.js:3450-3457`); the gate id is known (`unknown_gate`); the gate belongs to the task's current phase or the next one (`gate_not_next_phase`, `no_next_phase`, `no_gate_for_phase`); it is not already approved (`gate_already_approved`); and the caller's matrix role is in `approverRoles` (`role_not_approver`).

**Who owns each phase** in the pipeline sense — Registration → Owner, Triage → Product Owner, Planning → PO + Orchestrator, Delivery → the phase-matched role, Acceptance → QA verifies and the PO accepts, Done → Orchestrator — is the RACI in `docs/design-project-pipeline.md` §2. The code checks the acting role only on the acceptance, done and request-changes edges (`project-pipeline.js:285-332`); stages 1–4 are not role-gated (`docs/agency-data-model.md` §6, item 6).

## 5. Capacity

**The ceiling** is `capacityHours` on the roster entry, a property of the capability (`CAPABILITIES`, `agency.js:244-269`); the engine's own comment calls it "per sprint (2 weeks)" (`agency.js:362`). **Committed hours** are what `loadFor(agentId)` sums: `estimateHours` over the tasks the agent owns whose status is in `OPEN_STATUSES` — `ready`, `in_progress`, `review` (`agency.js:375`, `agency.js:1279-1284`). A `blocked` task keeps its owner but contributes **zero** hours (`agency.js:1282`). From those two come `freeHours = max(0, capacityHours − loadHours)` (`agency.js:2014-2018`), `utilization = loadHours / capacityHours` (`agency.js:1331`) and the office-wide `metrics().utilization` (`agency.js:2707-2712`).

**Fully booked** means committed hours equal the ceiling (`loadHours === capacityHours`). The owner still works the tasks it already holds; the tick prompt says so in as many words — "a full owner is fully booked, not blocked" (`server.js:1196-1211`). Assigning a *further* task to that owner is a different matter: `assignTask` refuses when `committed + estimateHours > capacityHours`, with `insufficient_capacity`, and the task is blocked and escalated (`agency.js:1948-1957`).

**Over capacity** means committed hours exceed the ceiling (`loadHours > capacityHours`); `metrics().utilization.overAllocated` lists those roster ids (`agency.js:2711`). Because assignment refuses to exceed capacity, an over-allocated role arises only through a route that does not re-check capacity — `updateTask` changes `ownerId` and `estimateHours` without one (`agency.js:2834-2994`).

**Scope.** `loadFor` filters on owner and status only, so a role's hours count across every sprint and every project the office runs (`agency.js:1279-1284`) — capacity is a role's and shared across projects, as the design doc has it (`docs/design-project-pipeline.md` §6). The office-wide total also includes the two managers' ceilings (`workload`, `agency.js:1321`; `totalCapacity`, `agency.js:2684`), whose tasks can never be assigned (`agency.js:1237`), so office-wide utilisation reads lower than the load the staffed roles carry.

**The second ceiling is tokens.** Each matrix role has a daily token cap, 4,000,000 by default (`ROLE_TOKEN_BUDGET`, `agency.js:171`), exempt for the orchestrator lead (`UNLIMITED_TOKEN_ROLES`, `agency.js:199`). A role that has spent its cap takes no more work: `assignTask` blocks the task with `role_token_budget_exhausted` and raises an escalation (`agency.js:1917-1931`); `roleTokenState` (`agency.js:210-226`) reports `used / capacity / utilization / exhausted / unlimited` for a named day only.

## 6. Verification

Read in full: `agency.js`, `project-pipeline.js`, `server.js`, `docs/design-project-pipeline.md`, `docs/agency-data-model.md`, `docs/acceptance-checklist-office-build.md`. Skimmed for house style: `docs/sop-virtual-office.md` (top 60 lines). Headings only: `docs/project-sprint-task-engine.md`. Every `file:line` above was read against the tree at commit `d0d4dfd` and names the symbol it cites.

**One drift found in a cited document.** `docs/agency-data-model.md` names the right symbols but its line numbers are stale against `d0d4dfd`: it cites `createSprint` at `agency.js:1595-1627` (the function is at `agency.js:1766-1803`), `createTask` at `agency.js:1654-1702` (it is at `agency.js:1854-1902`) and `STATUSES` at `agency.js:375` (that line is `OPEN_STATUSES`; `STATUSES` is at `agency.js:402`). The symbol references hold; the line references do not. This document cites the lines as they stand at `d0d4dfd`.

## 7. Open questions

| # | question | who must answer |
|---|---|---|
| 1 | `proj_office_build.acceptanceCriteria` is empty in the seed (`agency.js:498`) and `checkDoneGates` refuses `done` with `no_acceptance_criteria` on an empty checklist (`project-pipeline.js:200-202`, `project-pipeline.js:323-324`). The ten-row table in `docs/acceptance-checklist-office-build.md` is a document, not the project's checklist array. Who writes the typed checklist onto the project record, and when? | Product Owner (`product_owner_product_manager`) |
| 2 | `project.delivery` is stored verbatim from the caller and the engine assembles nothing (`agency.js:1549-1551`). Which route builds the delivery summary from the tasks' deliverables, and what happens if it does not? | Orchestrator (`orchestrator_lead`) |
| 3 | The ceiling's period is ambiguous: `capacityHours` is commented "per sprint (2 weeks)" (`agency.js:362`) but the load is counted across every sprint and project (`agency.js:1279-1284`). Is the ceiling per sprint, per rolling window, or per project? | Orchestrator (`orchestrator_lead`) |
| 4 | A blocked task contributes zero hours (`agency.js:1282`), so blocked work is invisible to the capacity check and can be over-committed. Should a blocked task keep its reservation? | Orchestrator (`orchestrator_lead`) |
| 5 | `sprint_1`'s 14-day window is relative to the seed instant (`agency.js:505-506`), so a reseed restarts the sprint's clock under the same id. Should the window be anchored to a fixed date instead? | Product Owner (`product_owner_product_manager`) |

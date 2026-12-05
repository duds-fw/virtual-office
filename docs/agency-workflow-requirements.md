# Virtual Office — Agency Workflow and Requirements
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

Owner: Business Enablement (`business_enablement`, roster id `be`) · Task: *Map agency workflow & requirements*
Re-verification date: 2026-12-05 · Modules re-read on this pass: `project-pipeline.js`,
`agency.js`, `capacity.js`, `deliverable-ref.js`, `server.js`; consulted
`docs/agency-requirements.md`, `docs/agency-decisions.md`,
`docs/agency-workflow-requirements-map.md`.

End-to-end reference for the office's agency workflow, grounded in the code as it
stands on 2026-12-05. Stage names are the stored project statuses
(`PROJECT_STATUSES`, `project-pipeline.js:18`); `active` is a derived alias for
planning/delivering (`project-pipeline.js:29`) and is never stored. Six stages,
plus `cancelled` reachable from any live stage; `done` and `cancelled` are
terminal (`PROJECT_TRANSITIONS`, `project-pipeline.js:37-45`).

## Stages: inputs, exits, owners

| Stage | Entry condition | Exit condition | Accountable (R/A) |
|---|---|---|---|
| Registration | An ask exists | Project created with goal + acceptance bar | Owner |
| Triage | Registered | Scoped goal, budget, deadline, checklist | Product Owner |
| Planning | Triaged | Sprints/tasks with estimates + owners | PO + Orchestrator |
| Delivery | Planned | Sprint work done, checklist evidenced | Delivery roles |
| Acceptance | Delivered | PO accepts or requests changes (QA verifies) | PO (QA verifies) |
| Done | Accepted | Closed, lessons recorded | Orchestrator |

RACI (from `docs/design-project-pipeline.md` §2, carried over from the
2026-11-09 pass — not re-read this pass):

| Stage | R | A | C | I |
|---|---|---|---|---|
| Registration | Owner | Owner | PO | Orchestrator |
| Triage | PO | PO | Orchestrator, QA | Owner |
| Planning | Orchestrator | PO | Delivery roles | Owner |
| Delivery | Phase-matched role | PO | QA, NetSec, DevOps/SRE | Orchestrator |
| Acceptance (verify) | QA | PO | NetSec, DevOps/SRE | Orchestrator, Owner |
| Acceptance (ratify) | PO | Owner | — | Orchestrator |
| Done | Orchestrator | Orchestrator | PO | Owner |
| Cross-project timeline | Orchestrator | Orchestrator | POs | Owner |

### Registration

- **Inputs / API** — `name`, `goal`, `client`, `budgetHours` (default 480),
  `dueAt`, optional `handoff` (`agency.js:createProject`, `agency.js:1475-1511`);
  the HTTP route requires both a name and a goal (`server.js:3612-3627`).
- **State created** — `status: 'registered'` (`agency.js:1482`),
  `acceptanceCriteria: []`, `delivery: null`, `budgetHours: 480`,
  `ratified: false`, all timestamps empty (`agency.js:1477-1499`).
- **Exit** — no guard on creation itself. The only block is P1: no sprint may be
  opened while the project is `registered`/`triaged` (`agency.js:1773-1775`). A
  task may still be created without a sprint — `createTask` checks only role,
  phase eligibility, estimate and sprint/project match (`agency.js:1854-1902`).

### Triage (PO)

- **Inputs** — scope goal, `budgetHours`, `dueAt`, acceptance checklist
  (`writeAcceptanceCriteria` `agency.js:1708-1750` — the checklist is written by
  the roles that may accept the project, and a body that says nothing about
  merging merges when the project already carries a verified criterion;
  `mergeAcceptanceCriteria` adds without losing verified criteria,
  `agency.js:1654-1669`). The triage route also writes goal/budget/due/name
  (`server.js:3799-3820`).
- **Exit rule** — checklist validated (`validateChecklist`,
  `project-pipeline.js:138-154`): non-empty array, unique ids, every criterion
  falsifiable (P2). `isFalsifiableCriterion` (`project-pipeline.js:100-129`)
  requires a single sentence with checkable vocabulary and rejects goal language.
- **Transition** — `triaged → planning` calls `validateChecklist(ctx.criteria)`
  (`canTransition` in `project-pipeline.js:256`, the check at `:273-276`).
- **P1** — no active sprint in `registered` or `triaged` (enforced by
  `createSprint`, `agency.js:1773-1775`, and `checkNoActiveSprintBeforePlanning`,
  `project-pipeline.js:232-240`).
- **Not enforced** — the triage actor is not checked, and `budgetHours`/`dueAt`
  are not validated by the stage machine.

### Planning (PO + Orchestrator)

- **Inputs** — sprint (`createSprint`: the project must exist and not be
  registered/triaged/closed; closes the prior active sprint,
  `agency.js:1766-1803`) and tasks (`createTask` with title, projectId, phase,
  role, `estimateHours`, optional sprintId, description, `agency.js:1854-1902`).
- **Requirements** — every task carries an owning role, estimate and phase
  (`role` validated against the roster at `agency.js:1860`, phase eligibility at
  `agency.js:1861`; `estimateHours` at `agency.js:1874`; sprint must match
  project at `agency.js:1869`).
- **Exit** — by convention tasks are created and assigned; transition
  `planning → delivering` is legal and has no gate of its own. Cross-project
  sequencing belongs to the Orchestrator (P9), not the owner.

### Delivery (delivery phases + roles)

Tasks move through task-level phases `Planning → Analysis → Design → Development
→ Review → Deployment → Operations` (`PHASES` in `agency.js:88`); project stage
is `delivering`.

- **Approval gates before a phase** — see *Approval gates* below (`GATES`,
  `agency.js:111-122`).
- **Completion requirement (P3)** — a task reaches `done` only when
  `deliverable.summary` is non-empty; `kind === 'code'` also requires `ref`
  (commit SHA). Offences: `missing_deliverable`, `missing_deliverable_ref`
  (`agency.js:2034-2055`).
- **Ref resolution** — a deliverable `ref` is checked before it is stored
  (`agency.js:2924`) and before a task closes (`agency.js:2058`, `:2253`).
  `resolveRef` (`deliverable-ref.js:267-287`) resolves a relative path against
  the office root and a qualified `<repo>:<sha>` against the named repository
  (`deliverable-ref.js:231-258`, `:208-225`); the office's own bare SHA is
  **recorded, not resolved** (`deliverable-ref.js:272`).
- **Acceptance lane** — see *Task phases and status lanes* below.
- **Not enforced** — the `delivering → acceptance` edge carries no stage gate: no
  sprint-work check and no checklist-evidence check (`canTransition`,
  `project-pipeline.js:256-336`). The "Delivery" exit condition in the stage
  table above is a design condition, not an enforced one — gap **G-05** in the
  sibling map.
- **Resource gates** — daily role token budget (`ROLE_TOKEN_BUDGET`,
  `agency.js:171`) and per-agent `capacityHours`; exhausted capacity blocks the
  task and records an escalation. Budget overruns are reported, not silently
  spent.

### Acceptance (QA verifies, PO decides)

- **Two acts**:
  1. **Verification** — QA marks each criterion `met`/`unmet` with evidence via
     `verifyCriterion` (`agency.js:1642-1715`; requires evidence when
     `met === true`, evidence length ≤ 2000, `metBy` tasks must belong to the
     same project). A met verdict is then frozen — re-pointing it at different
     evidence is refused with `criterion_frozen` (`agency.js:1661-1667`).
  2. **Decision** — PO accepts (`acceptance → done`) or requests changes
     (`acceptance → planning`, clearing `met`/`evidence` on criteria,
     `agency.js:1569-1577`).
- **Entry requires** an accepting actor: `isAcceptorAuthorised` only allows
  `product_owner_product_manager` or `client` (P8,
  `project-pipeline.js:190-192`, roles at `project-pipeline.js:58`).
- **Self-acceptance ban (P7)** — the accepting role must differ from every role
  that produced a metBy task (`wouldSelfAccept`, `project-pipeline.js:181-185`).
- **Entering acceptance** writes `project.delivery` if supplied
  (`agency.js:1549-1551`); in status `done`, `acceptedBy`, `acceptedAt`,
  `closedAt`, `ratified = (acceptedBy === 'client')` are set
  (`agency.js:1552-1557`).
- **Not enforced** — the `verify` route (`server.js:3808-3814`) checks no acting
  role, so the same role may verify a criterion and accept the project.

### Done (Orchestrator)

Enforced by `checkDoneGates` (`project-pipeline.js:200-226`): every criterion
`met === true`, at least one `metBy` task, all referenced tasks `done`, tasks
belong to this project. Without acceptance criteria it returns
`no_acceptance_criteria`. The `→ done` edge additionally re-checks P8 and P7
(`project-pipeline.js:306-325`). Only then `acceptance → done` succeeds and
closure timestamps/`acceptedBy` are recorded.

### Cancelled

`cancelled` reachable from `registered`, `triaged`, `planning`, `delivering` and
`acceptance`; `done` and `cancelled` are terminal (`PROJECT_TRANSITIONS`,
`project-pipeline.js:37-45`). A project that reaches `done` or `cancelled` has
its active sprints closed in the same write (`agency.js:1564-1566`,
`closeProjectSprints` `agency.js:1839-1850`).

## Task phases and status lanes

### The seven phases

`PHASES` (`agency.js:88`): `Planning`, `Analysis`, `Design`, `Development`,
`Review`, `Deployment`, `Operations`. The phase→role table is `PHASE_ROLE`
(`agency.js:100-108`): Planning → `product_owner_product_manager`, Analysis →
`business_enablement`, Design → `ui_ux_designer`, Development →
`software_engineer`, Review → `quality_assurance`, Deployment → `devops_sre`,
Operations → `it_support_service_desk`. A role is eligible for a phase when the
roster holds it and its phases include it (`roleEligibleForPhase`,
`agency.js:1187-1189`).

### The status vocabulary

`STATUSES` (`agency.js:402`) is exactly seven statuses: `backlog`, `ready`,
`in_progress`, `review`, `blocked`, `done`, `cancelled`. A status outside that
vocabulary is refused at the boundary (`isKnownStatus` `agency.js:1176-1178`,
applied at `agency.js:2334` and `agency.js:2974`).

Five of the seven are the work-flow lanes — `backlog → ready → in_progress →
review → done`. The other two are flags, not lanes: `blocked` (work stopped by a
gate, a budget or a capacity refusal) and `cancelled` (a closed task).

`OPEN_STATUSES` (`agency.js:375`) is `ready`, `in_progress`, `review` — the three
statuses that hold capacity. `WORKING_STATUS` is `in_progress`
(`agency.js:378`); `CLOSED_STATUSES` is `done`, `cancelled` (`agency.js:381`).

### Which transitions the API permits

`STATUS_TRANSITIONS` (`agency.js:428-432`) names exactly three edges:

| edge | meaning | who |
|---|---|---|
| `in_progress:review` | executor submits | executor or an acceptor (`agency.js:2278-2286`) |
| `review:done` | acceptor accepts | an acceptor who is not the executor (`agency.js:2212-2221`) |
| `review:in_progress` | changes requested | an acceptor who is not the executor (`agency.js:2257-2277`) |

Every other status write among the seven is accepted: `checkStatusTransition`
falls through to `{ ok: true, move: 'status_write' }` (`agency.js:2287`). So
`backlog → ready`, `ready → in_progress`, `→ blocked` and `→ cancelled` are open
to any authenticated caller; the table constrains the acceptance lane only. The
lane's exits are exhaustive: a task in `review` leaves only as `done` or
`in_progress` (`agency.js:2257-2265`), and `done` may be written only from
`review` (`completion_requires_advance`, `agency.js:2202-2211`).

### Who may move a task

- **Any authenticated caller** may write a status outside the acceptance lane:
  `setTaskStatus` requires a caller with a `matrixRole` (`agency.js:2331-2332`,
  `_asCaller` `agency.js:2386-2392`) and nothing else.
- **Executor** — the caller whose id equals `task.ownerId` (`isExecutor`,
  `agency.js:2189-2191`). The executor may submit the work for review but may
  **not** accept it: `self_acceptance_forbidden` (`agency.js:2219-2221`,
  `:2273-2275`).
- **Acceptor** — `isAcceptor` (`agency.js:2182-2186`) is true for a caller whose
  `matrixRole` is `client`, `orchestrator_lead` or
  `product_owner_product_manager` (`ACCEPTOR_ROLES`, `agency.js:151`), and for a
  caller whose `kind` is `owner` or `console` (`ACCEPTOR_KINDS`, `agency.js:152`).
  These are the **task** acceptors; the **project** acceptor list is narrower
  (P8, `project-pipeline.js:58`).
- **`advanceTask` checks no caller at all.** It takes the caller for the log line
  only (`agency.js:2024`, `:2073`); the phase advance is not restricted to the
  executor or to the owning role, and it clears the owner (`agency.js:2093`).
- **Gate approval** is restricted: the caller must be an agent holding the
  `approve` scope (`agency.js:2397-2399`, and the HTTP route repeats the check at
  `server.js:3450-3453`), and its matrix role must be listed in the gate's
  `approverRoles` (`agency.js:2434-2436`). A body field naming a different role
  is refused with `role_mismatch` (`server.js:3454-3457`).

### Closing a task

Two routes close work: **advance to the last phase** — `advanceTask`
(`agency.js:2024-2097`) with `Operations` as the current phase writes `done`
after the P3 deliverable checks (`agency.js:2032-2076`); and **accept a task in
`review`** — the acceptance lane, `agency.js:2200-2288`, applied by
`applyStatusTransition` (`agency.js:2308-2326`). A plain status write to `done`
from any other status is refused with `completion_requires_advance`
(`agency.js:2202-2211`).

## Approval gates

Two gates exist, each keyed by the phase it guards (`GATES`,
`agency.js:111-122`):

| gate id | guards | approver roles | label |
|---|---|---|---|
| `design_approval` | entry to **Development** (`agency.js:112-116`) | `ui_ux_designer`, `product_owner_product_manager` | Design approval |
| `security_signoff` | entry to **Deployment** (`agency.js:117-121`) | `network_and_security`, `security_operations_soc` | Security sign-off |

Where a gate is enforced:

- **Advance** — the gate of the *next* phase must read `approved`, or the task is
  set to `blocked` with `blockedReason: "awaiting <label>"` and the advance is
  refused with `gate_pending` (`agency.js:2079-2086`).
- **Accept** — a task sitting in a gated phase cannot be accepted while that
  phase's gate is unsigned; the refusal is again `gate_pending`
  (`agency.js:2226-2235`).
- **Phase change through a patch** — a patch naming the next phase is refused
  with `phase_change_requires_advance` unless that phase's gate is approved
  (`agency.js:2860-2870`).
- **Approval itself** — `approveGate` (`agency.js:2394-2454`): the caller must
  hold the `approve` scope, the gate id must be known, the gate must belong to
  the task's current or next phase, the gate must not already be approved, and
  the caller's matrix role must be in `approverRoles`. A successful approval
  records the gate id, the approving role, the approving agent and the timestamp
  (`agency.js:2438-2442`) and journals a `gate.approved` event
  (`activity-journal.js:48`, appended at `agency.js:2445-2451`).
- **Site refusal at load** — a site profile that staffs no approver for a gate is
  refused when the roster is built (`validateRoster`, `agency.js:342-346`).

**Not enforced** — the `security_signoff` gate carries no recoverability
attestation: `approveGate` checks scope, phase and role, and nothing else
(`agency.js:2394-2454`). The standing rule that the DevOps/SRE role owns the
recoverability check for the Deployment gate is written in `AGENTS.md` and is not
in the code.

## Escalation path and decision records

### The escalation path

`ESCALATION_PATH` (`agency.js:138-142`) has three levels:

| level | owner | matrix role |
|---|---|---|
| 1 | Product Owner | `product_owner_product_manager` |
| 2 | Orchestrator | `orchestrator_lead` |
| 3 | Client | `client` |

The level is **derived from elapsed blocked time**, not from a counter of
re-blocks: `level = min(3, 1 + floor(blockedMs / BLOCK_ESCALATION_MS))`, with
`BLOCK_ESCALATION_MS` defaulting to 24 hours (`agency.js:154`, `:2470`,
`:2505`). The derivation runs when state is read (`deriveEscalationLevels`,
`agency.js:2465-2487`) and is persisted only by the write path
(`refreshEscalationLevels`, `agency.js:2495-2499`) — a read never writes (F-17).

A task holds **at most one open escalation**: `recordEscalation` finds the
existing open row and keeps its original `blockedSince` (`agency.js:2503-2506`),
so re-blocking does not restart the clock. The record carries `{ id, taskId,
taskTitle, reason, level, owner, matrixRole, blockedSince, createdAt,
resolvedAt }` (`agency.js:2521-2532`), and the store is capped at 100 rows
(`agency.js:2542`).

An escalation is raised when a task is set to `blocked` (`agency.js:2373-2375`),
when a role's token budget is exhausted (`agency.js:1927`) and when an assignment
exceeds an owner's ceiling (`agency.js:1953`). Resolving one closes the
escalation only — the task keeps its status and its blocked reason, so a
re-assign can still self-heal (`resolveEscalation`, `agency.js:2120-2174`; it
refuses an escalation whose task is no longer `blocked`, `agency.js:2132-2134`).
Escalations at level 3 are the ones that need the owner (`clientLevelEscalations`,
`agency.js:3158-3160`).

### Decision records

A decision is the office's record of a strategic question put to the owner.
`DECISION_POLICY` (`agency.js:3046-3062`) names what is strategic (scope, budget,
accepted risk, anything that changes what the client receives) and what is the
office's own call (implementation, breakdown, ordering, retries).

`raiseDecision` (`agency.js:3078-3107`) stores a record `{ id: 'dec_…', question
≤ 400 chars, context ≤ 800 chars, up to 6 options each { id, label ≤ 80, note
≤ 200 }, taskId, projectId, sprintId, requestedBy, severity, status: 'pending',
answer, answeredBy, answeredAt, createdAt, expiresAt: now + 7 days }`.
Decisions live in the persisted store so a restart never loses one
(`decisionStore`, `agency.js:3067-3072`); the store is capped at 100 rows
(`agency.js:3103`).

`answerDecision` (`agency.js:3110-3147`) refuses to answer a decision that is
not pending (`already_answered`) and requires attribution
(`attribution_required`). It records the answer, the answering id and the
timestamp, and **releases the task that raised it**: a task still `blocked` whose
`blockedReason` mentions a decision goes back to `ready` and its escalation is
resolved (`agency.js:3123-3133`). The answer comes from the authenticated
caller, never from the body (`server.js:4049`). Reads: `GET /api/agency/decisions`
serves the pending decisions, the newest 40 and the policy (`server.js:4058-4061`;
`pendingDecisions` `agency.js:3149-3151`, `listDecisions` `agency.js:3153-3155`).

### The other records the office keeps

- **Activity journal** — `state/activity.jsonl`, append-only, one JSON object per
  line, thirteen event types (`activity-journal.js:22`, `:45-59`, `append`
  `:76-99`). A failing journal write never takes the office down
  (`activity-journal.js:83-85`). The board's own activity list is a 200-entry
  trim of the same calls (`logActivity`, `agency.js:1120-1125`).
- **Lessons** — retrospective learning (`agency.js:3169-3241`), surfaced to the
  owner so the loop is visible.
- **Handoff records** — an interoffice request names one of the known partner
  offices (`HANDOFF_OFFICES`, `agency.js:1356`) and moves through `requested →
  proposed → delivered → accepted | rework_requested | rejected`
  (`HANDOFF_STATES` `agency.js:1370-1377`, `HANDOFF_TRANSITIONS`
  `agency.js:1385-1392`).

## Capacity and resourcing rule

### Where the ceiling comes from

A role's `capacityHours` is a property of the capability in the catalogue and is
identical at every site that staffs it (`CAPABILITIES`, `agency.js:243-270`; the
roster copies it at `agency.js:311`). It is **per sprint** (two weeks) —
`agency.js:362`.

`capacity.js` is **not** this engine. It is a read model for the host (CPUs,
load, memory, disk), the provider quota windows, the token plan and the model
hierarchy, and it writes nothing (`capacity.js:1-19`, `sampleResources`
`:83-110`, `readQuota` `:123-166`, `tokenPlan` `:178-215`, `modelHierarchy`
`:223-266`). The role-hour rules below all live in `agency.js`.

### How committed hours are reserved

An owner's **load** is the sum of `estimateHours` over the tasks they own whose
status is `ready`, `in_progress` or `review` (`loadFor`, `agency.js:1279-1284`;
`OPEN_STATUSES` `agency.js:375`). A task in `review` still holds capacity,
because it is open work awaiting a verdict (D3).
`freeHours = max(0, capacityHours − load)` (`agency.js:2014-2018`); the workload
view reports `loadHours`, `freeHours` and `utilization` (`agency.js:1322-1331`).

Load counts across **every** project the office runs — the sum is over all of the
owner's tasks, not one project's — so two projects contending for the same role
contend for the same hours (P9).

An assignment is refused when `committed + estimateHours > capacityHours`
(`agency.js:1949`). On refusal the task is set to `blocked` with
`blockedReason: "no capacity: …"`, the owner is recorded, and an escalation is
raised (`agency.js:1950-1953`); the reason is `insufficient_capacity`
(`agency.js:1956`). The same refusal applies to an explicitly chosen owner and
to an auto-assigned one — both go through `agentEligibleForTask`
(`agency.js:1232-1240`): same matrix role as the task, works the task's phase,
not a manager, has a subagent (`roleStaffable`, `agency.js:1195-1198`).

### When a task is `ready` and when it is `backlog`

- **Creation** — a task is created in `backlog` (`agency.js:1887`).
- **Assignment** — a successful assignment moves a task from `backlog` to `ready`
  (`agency.js:1960`). A task that is already in another status keeps it.
- **Advance** — a phase advance sets the task back to `ready` and **clears the
  owner**, because the next phase has a different role (`agency.js:2088-2093`;
  D1).
- **Role change** — a patch that changes the task's role clears the owner and
  returns the task to `backlog` (`agency.js:3017-3020`).
- **Dispatch** — `dispatchBacklog` (`agency.js:1984-2012`) walks the unowned
  `backlog` tasks oldest-first and staffs each to the eligible role with the
  free hours (`agency.js:1992`). A task whose role has no free hours **stays in
  `backlog`** and is reported as waiting (`:1993`, `:2000-2011`).

### What "fully booked" means

| state | condition | meaning |
|---|---|---|
| free | `load + estimate ≤ capacityHours` | the task fits by construction (`agency.js:1949`) |
| **fully booked** | `load == capacityHours` | at the ceiling, not over it — the owner works what they already hold (`server.js:1210-1211`) |
| over capacity | `load > capacityHours` | rebalance the task to a free agent of the same role (`server.js:1209-1211`, `overAllocated` `server.js:2711`) |

The tick prompt says it in the office's own words: a task whose owner shows 0
free hours is to be started anyway, because "a full owner is fully booked, not
blocked" (`server.js:1196-1199`).

### Token budget

A role's daily token cap is 4,000,000, adjustable at runtime without a restart
(`ROLE_TOKEN_BUDGET` `agency.js:171`, `setRoleTokenBudget` `agency.js:175-179`),
and the orchestrator lead is exempt (`UNLIMITED_TOKEN_ROLES` `agency.js:199`).
Only a measurement of the day being worked counts; yesterday's spend is stale
(`roleTokenState`, `agency.js:210-226`). An assignment to a role whose cap is
spent is refused with `role_token_budget_exhausted`, the task is blocked, a
`budget.exhausted` event is journalled and an escalation is raised
(`agency.js:1916-1931`).

### The project budget is not consulted

`createProject` stores `budgetHours` (default 480, `agency.js:1488`); the
office's own seeded project carries 80h (`server.js:600`, D7.1 at
`agency-decisions.md:153-167`). **No transition reads it.** It is only reported:
`projectProgress` computes `budgetOverrun` (`project-pipeline.js:361-362`), the
briefing names committed+spent against the budget (`briefing.js:54-66`), and the
console flags an overrun (`public/model.js:296-297`). An overrun is a report
item, not a block.

## Client feedback and decision loop

The office has no separate "client feedback" object. Client input arrives
through four surfaces, and each has its own rule:

1. **New or changed acceptance criteria** — `POST
   /api/agency/project/:id/acceptance-criteria` (`server.js:3837`). The
   checklist is written by the roles that may accept the project — the Product
   Owner and the client — and the caller is the one the office authenticated;
   any other caller is refused with `acceptor_not_authorised`, and a write
   with no caller with `caller_required` (`writeAcceptanceCriteria`,
   `agency.js:1708-1750`). `merge: true` calls `mergeAcceptanceCriteria`
   (`agency.js:1654-1669`): a repeat proposal adds criteria without clearing
   the verdict or the evidence of the criteria already verified. `merge:
   false` replaces (`setAcceptanceCriteria`, `agency.js:1628-1638`). A body
   that says nothing about merging leaves the decision to the engine: it
   merges when the project already carries a criterion the office has
   verified, and replaces otherwise — because a replacement stores every
   criterion with `met: false` and an empty `metBy`, as a checklist is a plan
   and never a self-asserted verdict (`normaliseCriterion`,
   `project-pipeline.js:165-177`).
2. **Request changes on a project** — `POST /api/agency/project/:id/accept` with
   `accept: false`, `requestChanges: true` or `decision: 'requestChanges'` sends
   the project back to `planning` (`server.js:3822-3824`). The move clears
   `acceptedAt`, `acceptedBy`, `ratified`, and every criterion's `met` and
   `evidence` (`agency.js:1569-1577`).
3. **Request changes on a task** — a task in `review` goes back to `in_progress`
   (`agency.js:2257-2277`). The rejection is **sticky**: the task is marked as a
   defect and `defectAt` is stamped, and accepting it later does not erase the
   fact (`markDefect`, `agency.js:2297-2300`; also set by an
   `acceptanceStatus: 'changes_requested'` patch, `agency.js:2985-2992`).
4. **A strategic fork** — `POST /api/client/decision` (`server.js:4029-4041`)
   raises a decision record and sends the owner a request on the owner channel
   (`client.sendDecisionRequest`, `client.js:255`). The owner answers on either
   channel; both post to the same engine method `answerDecision`
   (`server.js:4043-4056`, D9.4), and the answer is attributed to the
   authenticated caller, never to the request body (`server.js:4049`). Answering
   releases the task that raised the decision (`agency.js:3123-3133`).

Outbound to the owner: `POST /api/client/notify` sends a plain-text message
(`server.js:4011-4027`) and `POST /api/client/report` sends the standing digest
(`server.js:4003-4009`). The owner channel long-polls Telegram for commands
(`client.startPolling`, `server.js:1641`; `/status`, `/decisions`, `/help` at
`server.js:2393-2478`).

## The standup record

`computeStandup` (`agency.js:2550-2584`) builds today's standup from state and
writes nothing. It is computed for every non-manager roster member and carries:
`done` — tasks the agent owns that reached `done` today (`agency.js:2566`);
`inProgress` — tasks in `in_progress` **or** `review` (`agency.js:2567`);
`blockers` — tasks in `blocked`, each with its `blockedReason`
(`agency.js:2568`); `loadHours` and `capacityHours` (`agency.js:2569-2570`); and
a totals block for done, in-progress and blockers (`agency.js:2578-2582`). The
date is the **local** calendar date, not UTC (`agency.js:2554-2557`).

`currentStandup` (`agency.js:2587-2589`) computes it without writing — that is
what a read serves. `standup()` (`agency.js:2597-2610`) is the write path: it
replaces the record for that date if one exists and keeps at most 60 records
(`agency.js:2607`). Over HTTP: `GET /api/agency/standup` serves a computed
standup and `POST /api/agency/standup` records one (`server.js:3384-3394`). The
board payload carries a computed standup too (`state()`, `agency.js:2829`).

## Key artefacts

- **Task deliverable** (`agency.js:updateTask`; shape from design §3):
  `{ kind (any non-empty string), summary (required on → done), ref (commit SHA
  for code), url, at }` — stored at `agency.js:2926-2932`.
- **Project delivery** — `project.delivery = { summary, items }`, assembled on
  entering acceptance (`agency.js:1549-1551`; the route shapes it at
  `server.js:3780-3793`).
- **Acceptance criterion** — `{ id, text, met, metBy[], evidence, verifiedAt,
  verifiedBy }`; binary verdict, falsifiable text only
  (`project-pipeline.js:165-173`, `agency.js:1703-1712`).
- **Evidence attachment** — file/screenshot, stored under `evidence/<taskId>/`,
  with `ATTACHMENT_KINDS` (`screenshot`, `file`, `agency.js:132`) and a bounded
  count of 8 (`agency.js:135`, `:2942-2943`); served only over the office's own
  authenticated route (`server.js:3475-3506`).

## Error codes (core)

- Project/stage: `project_not_registered`, `unknown_project`, `unknown_sprint`,
  `sprint_not_active`, `sprint_project_mismatch`, `illegal_project_transition`,
  `no_acceptance_criteria`, `criterion_not_falsifiable`, `acceptance_not_met`,
  `criterion_unverified`, `self_acceptance`, `acceptor_not_authorised`,
  `criterion_frozen`.
- Task/lane: `task_not_found`, `invalid_role`, `role_not_eligible`,
  `invalid_estimate_hours`, `gate_pending`, `missing_deliverable`,
  `missing_deliverable_ref`, `unresolved_deliverable_ref`,
  `completion_requires_advance`, `not_an_acceptor`,
  `self_acceptance_forbidden`, `invalid_transition`, `not_the_executor`,
  `invalid_status`, `role_token_budget_exhausted`, `insufficient_capacity`,
  `no_eligible_agent`, `ineligible_agent`, `phase_change_requires_advance`.
- Gates: `role_not_approver`, `missing_gate`, `unknown_gate`,
  `gate_already_approved`, `no_next_phase`, `no_gate_for_phase`,
  `gate_not_next_phase`.

## Invariants

- **P1** — no active sprint before planning (`agency.js:1773-1775`,
  `project-pipeline.js:232-240`).
- **P2** — all criteria falsifiable before leaving triage
  (`project-pipeline.js:100-154`, `:273-276`).
- **P3** — task done only with deliverable, and a code deliverable needs a
  `ref` (`agency.js:2034-2055`, `:2240-2249`).
- **P4** — project done only when all criteria met and metBy tasks done
  (`project-pipeline.js:200-226`).
- **P5** — every task's `projectId` matches its sprint's `projectId`
  (`agency.js:1869`, `:2856`).
- **P6** — metrics project-scoped (default active project)
  (`agency.js:2614-2623`; the route `server.js:3364-3382`).
- **P7** — producer of evidence may not accept (`project-pipeline.js:181-185`).
- **P8** — only `product_owner_product_manager` or `client` may accept a project
  (`project-pipeline.js:58`, `:190-192`).
- **P9** — Orchestrator owns the cross-project delivery timeline
  (`agency-decisions.md:203-216`; advisory in code only, see *Drift*).

## Migration note

Legacy `active` project status is normalised to `delivering` (`migrateProject`,
`project-pipeline.js:385-419`; an unrecognised status becomes `registered` with
the original kept in `legacyStatus`, `project-pipeline.js:393-405`), and
completed tasks lacking `deliverable` receive an honest `{ kind: 'record' }` shim
(`migrateTask`, `project-pipeline.js:429-448`). The migration runs on every
state the office reads (`migrateRecords` `agency.js:662-673`, `migrateLegacyState`
`agency.js:689-698`). Role token cap is 4,000,000 per role per local day
(`agency.js:171`), except the Orchestrator (uncapped, `agency.js:199`).

---

## Drift found on 2026-12-05 (against the 2026-11-09 documents)

The 2026-11-09 pass recorded "no drift found". Today's code disagrees with both
2026-11-09 documents in the following ways. The code wins (D8.3).

1. **Every `agency.js` line citation had moved.** The vocabulary block shifted by
   3 (`PHASES` `:85` → `:88`), the task machinery by several hundred
   (`advanceTask` `:1602` → `:2024`, `approveGate` `:1942` → `:2394`,
   `setTaskStatus` `:1769` → `:2328`). All citations in both documents were
   re-read and refreshed this pass.
2. **The HTTP surface moved.** The stage endpoints were cited as
   `server.js:3034-3195`; they are now `server.js:3702-3858`, and the timeline
   route is `server.js:3652-3700`.
3. **The status vocabulary is seven statuses, not five lanes.** `STATUSES`
   (`agency.js:402`) is `backlog, ready, in_progress, review, blocked, done,
   cancelled`. `blocked` and `cancelled` are statuses the 2026-11-09 documents did
   not name as lanes.
4. **Only three status edges are guarded.** `STATUS_TRANSITIONS`
   (`agency.js:428-432`) names three; every other status write among the seven is
   accepted from any authenticated caller (`agency.js:2287`). The 2026-11-09
   documents implied a closed lane graph.
5. **A deliverable `ref` is now resolved.** `resolveRef`
   (`deliverable-ref.js:267-287`) resolves relative paths against the office root
   and qualified `<repo>:<sha>` refs against the named repository
   (`deliverable-ref.js:231-258`, `:208-225`). The office's own bare SHA is
   recorded, not resolved, by design (`deliverable-ref.js:272`). The map's G-19
   ("`ref` not resolved") is closed for qualified refs.
6. **G-01 is shipped.** `GET /api/agency/metrics` scopes to `projectId` and
   refuses an unknown project with 404 (`server.js:3364-3382`). The map listed it
   as an open one-line gap.
7. **`capacity.js` does not own the role capacity.** It is a read model for host,
   quota, token plan and model hierarchy (`capacity.js:1-19`). The ceiling, the
   load sum and the assignment rule are in `agency.js` (`agency.js:243-270`,
   `:1279-1284`, `:1908-1970`).
8. **`advanceTask` checks no caller.** It logs the caller and nothing else
   (`agency.js:2024`, `:2073`); the phase advance is unrestricted and clears the
   owner (`agency.js:2093`).
9. **"Fully booked" is defined in the tick prompt, not the engine.**
   `server.js:1198`, `server.js:1210-1211`. In the engine the same boundary is the
   `>` in the assignment refusal (`agency.js:1949`) and in `overAllocated`
   (`server.js:2711`).
10. **The project budget is still never consulted** (G-14 stands). No transition
    reads `budgetHours`; it is reported only (`project-pipeline.js:361-362`,
    `briefing.js:54-66`).
11. **`agency-decisions.md` still calls the pipeline "designed, not shipped"**, now
    at `:432` and `:548` (the map cited `:431` and `:541`). G-22 stands.
12. **The console still writes on the task route** (`public/shift-layer.js:938`,
    `:944`, `:959`, `:970`). G-18 stands.

## What could not be verified on this pass

- **The live board.** `state/agency.json` was not read: the server owns that
  state in memory and rewrites it every tick. Every claim in this document is
  about the code, not about what the office currently holds.
- **Runtime behaviour.** No test was executed — this delegation had no shell. The
  verification commands below are for the office to run.
- **`docs/design-project-pipeline.md`** was not re-read; the RACI tables above are
  carried over from the 2026-11-09 pass, which read it.
- **`docs/agency-requirements.md`** was read for its lifecycle and functional
  requirement sections only. Its FR numbering is unchanged, but its `agency.js`
  line citations are stale in the same way the map's were; they were not
  rewritten here because that file is not this task's deliverable.

## Verification log

Sixteen tasks signed the 2026-11-09 version between 2026-11-09 and this pass —
`task_zk14v5`, `task_nwq2gv`, `task_os8ali`, `task_wr0ac5`, `task_3r4d1y`,
`task_4j61uf`, `task_55gztq`, `task_hbb82t`, `task_30vr43`, `task_my3ymw`,
`task_u2zkln`, `task_npv1mu`, `task_75i1io`, `task_yhejie`, `task_x9z0lt`,
`task_qdziw0` — each with the same result recorded on 2026-11-09 ("re-checked
pipeline stages, gates, acceptors, and capacity/resource rules against
`project-pipeline.js` and `agency.js`; no drift found"). That result does not
hold for 2026-12-05: the drift listed above was found on this pass, and the
citations in those notes are now stale.

## Re-verification 2026-12-05 (task_2qtv1m)

- **Scope** — every `file:line` citation in this document re-read against
  `project-pipeline.js`, `agency.js`, `capacity.js`, `deliverable-ref.js` and
  `server.js`: stage names and the transition table, gate ids and approver
  roles, the task status vocabulary, the capacity and load model, and what the
  advance path and the acceptance path each require of a deliverable. No code
  changed, and `state/` was not read — the server owns it.
- **Corrected in this document** — the twelve drifts above; plus three claims
  this document previously made that the code did not support: P6 cited
  `project-pipeline.js:2614-2623` where the project-scoped metrics live at
  `agency.js:2614-2623` (`metrics(projectId, today)` `agency.js:2624`);
  Registration's exit claimed "work cannot start until triage" when only sprint
  creation is blocked in `registered`/`triaged` (`agency.js:1773-1775`), since
  `createTask` checks role, phase eligibility, estimate and sprint/project match
  only (`agency.js:1854-1902`); and the `delivering → acceptance` edge carries no
  stage gate (`canTransition`, `project-pipeline.js:256-336`), so the stage
  table's Delivery exit is a design condition, not an enforced one (gap G-05).
- **Confirmed unchanged** — stage names and legal transitions (`PROJECT_STATUSES`
  `project-pipeline.js:18`, `PROJECT_TRANSITIONS` `:37-45`, `active` derived only
  at `:29`); P2 falsifiability (`:100-129`, `:138-154`, edge check `:273-276`);
  P4 `checkDoneGates` (`:200-226`); P7 `wouldSelfAccept` (`:181-185`); P8
  `ACCEPTOR_ROLES` (`:58`, `:190-192`); P1 no active sprint before planning
  (`:232-240`); the gates `GATES` `agency.js:111-122` with `design_approval`
  (`:112-116`) and `security_signoff` (`:117-121`); the three review-lane edges
  (`STATUS_TRANSITIONS` `agency.js:428-432`); the deliverable rules on the
  advance path (`agency.js:2032-2066`) and on acceptance (`agency.js:2226-2254`);
  the load sum (`loadFor` `agency.js:1279-1284`) and the capacity refusal
  (`agency.js:1949-1956`); the per-role token cap (`ROLE_TOKEN_BUDGET`
  `agency.js:171`, orchestrator lead exempt `:199`); the escalation ladder
  (`ESCALATION_PATH` `agency.js:138-142`).
- **Sibling map** — `docs/agency-workflow-requirements-map.md` was re-synced in the
  same pass and now agrees with this document on the stage endpoints
  (`server.js:3702-3858`), the timeline route (`server.js:3652-3700`), the
  `agency.js` ranges and the status of G-19 (closed for qualified refs).
- **Verification commands** (for the office to run — not run in this delegation):
  `node tools/agency_rules_test.js`, `node tools/agency_transition_test.js`,
  `node tools/project_pipeline_test.js`, `node tools/metrics_scope_test.js`,
  `node tools/sop-consistency-check.js`.

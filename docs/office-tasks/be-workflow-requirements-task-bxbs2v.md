# Agency Workflow & Requirements Map — task_bxbs2v

Researched from `docs/agency-workflow-map.md`, `docs/agency-requirements.md`,
`docs/design-project-pipeline.md`, `project-pipeline.js`, `agency.js`. All claims cite
the file + the owning function/constant. Office service untouched.

## Six project stages (RACI)

Source: `docs/design-project-pipeline.md` §2 RACI; `project-pipeline.js`
`PROJECT_STATUSES` / `PROJECT_TRANSITIONS` / `PROJECT_STAGE_ORDER`.
Order from `PROJECT_STAGE_ORDER`: `registered → triaged → planning → delivering →
acceptance → done`; `cancelled` is reachable from any live stage; `done` and
`cancelled` are terminal (PROJECT_TRANSITIONS: `done: []`, `cancelled: []`).
`cancelled` reachable from every live stage; `acceptance → planning` is the
"request changes" edge.

| # | Stage | Accountable (A) | Responsible (R) |
|---|---|---|---|
| 1 | Registration | Owner | Owner (PO consulted, Orchestrator informed) |
| 2 | Triage | Product Owner | Product Owner (Orchestrator, QA consulted) |
| 3 | Planning | Product Owner | Orchestrator (delivery roles consulted) |
| 4 | Delivery | Product Owner | Phase-matched delivery role (QA, NetSec, DevOps/SRE consulted) |
| 5 | Acceptance — verification | Product Owner (accepts) | Quality Assurance (verifies) |
| 5 | Acceptance — ratification | Owner | Product Owner (only if scope/budget/risk changes) |
| 6 | Done | Orchestrator | Orchestrator |
| — | Cross-project timeline | Orchestrator | Orchestrator |

Legality enforced by `pipeline.isLegalTransition`; full decision point
`pipeline.canTransition(from, to, ctx)` (with P1/P2/P7/P8 checks). Project
created as `status: 'registered'` by `agency.createProject`; fast-path to `planning`
replaces legacy `status: 'active'`, which ` migrateProject` migrates to
`delivering`.

## Task phase lifecycle + role ownership

Source: `agency.js` lines 165–177 (`DEFAULT_PHASES`, `DEFAULT_GATES`),
`agency.js` `phaseSequenceFor`, `advanceTask`.
`DEFAULT_PHASES` = `Planning → Analysis → Design → Development → Review → Deployment →
Operations`. Project-supplied `phases` overrides engine order when non-empty.

Phase→role (ROSTER phase eligibility; `advanceTask` picks next owner from
`ROSTER.find(a => a.phases.includes(nextPhase) && !a.manager && a.subagent)`):
Planning `product_owner_product_manager`, Analysis `business_enablement`,
Design `ui_ux_designer`, Development `software_engineer`,
Review `quality_assurance`, Deployment `devops_sre`, Operations `it_support_service_desk`
(agency-requirements.md §1). `ROSTER[].phases[]` is eligibility, not ordering; an
already-assigned owner covering the target phase is preserved where applicable.

Gates are checked in `advanceTask`: `GATES[nextPhase]` must be `'approved'`
before the phase move, else task becomes `blocked` with `blockedReason = 'awaiting <label>'`.

## Approval gates

Source: `agency.js` `DEFAULT_GATES` (`GATES`), `approveGate`, `advanceTask`.
- `design_approval` guards **Development**; approvers: `ui_ux_designer`,
  `product_owner_product_manager`.
- `security_signoff` guards **Deployment**; approvers: `network_and_security`,
  `security_operations_soc`.

`approveGate(taskId, gateId, caller)` validates the caller's role is in
`approverRoles`; gate must be current- or next-phase (`currentGate`/`nextGate`
resolution) and phase-scoped; stamps `_by`, `_byAgent`, `_at`. A task cannot enter
Development without `design_approval` nor Deployment without `security_signoff`.
`security_signoff` currently not granted (`docs/agency-security-review.md`, 5 Critical),
so no Deployment task may be signed off. Deployment gate closed pending F-01/F-02/F-03
+ re-review.

## Task status lanes + transitions

Source: `agency.js` `STATUSES` (line 420), `STATUS_TRANSITIONS` (446), `OPEN_STATUSES`
(407), `CLOSED_STATUSES` (413), `setTaskStatus`, `checkStatusTransition`,
`applyStatusTransition`.
Lanes: `backlog`, `ready`, `in_progress`, `review`, `blocked`, `done`, `cancelled`.
Open (capacity-holding): `ready`, `in_progress`, `review`. Closed: `done`, `cancelled`.

Allowed edges (`STATUS_TRANSITIONS`):
- `in_progress → review`: `executor_submits`
- `review → done`: `acceptor_accepts`
- `review → in_progress`: `changes_requested`

`checkStatusTransition` enforces: `done` requires  `review` status, acceptor role, not
the executor (`self_acceptance_forbidden`), signed phase gate (`gate_pending`) and a
valid deliverable (`missing_deliverable` / `missing_deliverable_ref`). Outside the
lane, `done` is refused with `completion_requires_advance`. Direct `done` from any
status other than review refused.

Review-lane exits only: `done` (accepted) or `in_progress` (changes requested).

P3 (also in `advanceTask`): task reaches `done` only if `deliverable.summary` set;
`kind: 'code'` must carry commit SHA in `ref`.

## Acceptance criteria rules (P2 / P4 / P7 / P8)

Source: `project-pipeline.js` (P1–P9 section).
- **P2** — leaves `triaged` only if `acceptanceCriteria.length > 0` and every
  criterion has non-empty falsifiable `text` (validates structural falsifiability:
  one sentence, length 12..300, non-goal language, names a checkable subject).
  `validateChecklist`, `isFalsifiableCriterion`, `normaliseCriterion` (verdict fields
  `met/metBy/evidence` deliberately NOT taken from caller — set false/empty/null at
  author time). Error code `criterion_not_falsifiable` / `no_acceptance_criteria`.
- **P4** — project `done` only if every criterion `met === true`, at least one
  `metBy` task, every referenced `metBy` task `status === 'done'` and owned by the
  same project (`checkDoneGates`).
- **P7** — producing role may not accept: `wouldSelfAccept` returns true if
  `metByRoles` contains the accepting role; blocks in `canTransition` to
  `acceptance`/`done` (`self_acceptance`).
- **P8** — only `product_owner_product_manager` or `client` may accept;
  `isAcceptorAuthorised` against `ACCEPTOR_ROLES` (`acceptor_not_authorised`). At task
  level: `agency.isAcceptor` admits `client`, `orchestrator_lead`,
  `product_owner_product_manager` (console/owner channels).
- **P9** — Orchestrator owns the cross-project delivery timeline; sequencing
  contention for shared role capacity belongs to Orchestrator.

Verification evidence rule: `agency.verifyCriterion` — `met === true` requires
non-blank evidence ≤ 2000 chars, `metBy` task ids scoped to project; verified
criteria frozen (`criterion_frozen`).

## Resource / capacity rules

Source: `agency.js` `OPEN_STATUSES`, `loadFor`, `freeHours`, `assignTask`,
`dispatchBacklog`, `eligibleStaff`, `agentEligibleForTask`.
- Capacity `committed(agent) = Σ estimateHours` over tasks with status
  `ready|in_progress|review` (`OPEN_STATUSES`); reject when `committed + estimate >
  capacityHours` (B5). Capacity per `agent.capacityHours`, sprint-scoped in design.
- Blocked task keeps owner, shows `0` load but `blockedHours` (`workload` reader adds
  `blockedHours` indirectly via status surface).
- Reassign a capacity- or gate-blocked task sets `status = ready`, clears
  `blockedReason`, resolves the task's escalation (D2 self-healing), `blockedCause` in
  `{capacity, gate, manual}`.
- Eligibility enforced by `agentEligibleForTask`: role match, phase coverage,
  non-manager, `subagent != null`. `eligibleStaff` filters and
  sorts by freeHours desc. `dispatchBacklog` oldest-first, defers tasks past
  capacity (`waiting`).
- Token-exhausted role blocks assignment (`role_token_budget_exhausted`).

## Budget

Source: `docs/design-project-pipeline.md` D1; `projectProgress`.
- Project budget strict: **80h** (project `budgetHours`); no overrun without owner-raised
  report item.
- `budgetProgress`/`projectProgress` computes `hoursSpent` (Σ `estimateHours` of done
  own-tasks), `budgetOverrun = max(0, spentHours - budgetHours)`.
- `briefing.budgetReport` surfaces committed work + spent as **📋 Budget report**
  digest section when overrun; reporting, not blocking.
- Standing rule: §D7.1 — raise overrun (amount, reason, options) as digest, never
  silently spend.

## Token discipline

Source: `agency.js` lines 202–254: `ROLE_TOKEN_BUDGET`, `roleTokenBudget`,
`setRoleTokenBudget`, `roleTokenUsage`, `setRoleTokenUsage`, `roleTokenState`,
`UNLIMITED_TOKEN_ROLES`.
- Per-role *paid* daily cap: `AGENCY_ROLE_TOKEN_BUDGET` env, default **1,000,000**
  (ROLE_TOKEN_BUDGET const line 221). Enforced in `assignTask` via
  `roleTokenState(t.role).exhausted`.
- Orchestrator lead (`orchestrator_lead`) is in `UNLIMITED_TOKEN_ROLES`, uncapped.
- Free-model tokens excluded from the cap (D11) — only paid spend counts.
- Env override plus runtime setter (`setRoleTokenBudget`) without restart.

## Version control

Standing rule (AGENTS.md / agency-workflow-map.md §V).
- Every code change committed locally before a task leaves `in_progress`; a `code`
  deliverable must carry commit SHA in `deliverable.ref`. `advanceTask`/status writes
  refuse (`missing_deliverable_ref`) when missing.
- Never push, PR, tag, or write remote without owner go-ahead. Never commit `state/`
  (server-owned in memory; `state/client.json` holds owner bot token, gitignored).
- `save()` persists via tmp+rename to `state/agency.json` (atomic write).

---

Produced by researcher subagent; task_bxbs2v. Delivered as documentation only — no
code or state touched.

# Virtual Office — Agency Workflow and Requirements

Owner: Business Enablement (`business_enablement`, roster id `be`) · Task: `task_x9z0lt`
Re-verification date: 2026-11-09 · Re-checked against `project-pipeline.js`, `agency.js`
and `docs/design-project-pipeline.md`.

End-to-end reference for the office's project pipeline, grounded in
`project-pipeline.js`, `agency.js`, and `docs/design-project-pipeline.md`. Stage
names are the stored project statuses (`PROJECT_STATUSES` in
`project-pipeline.js:18`); `active` is a derived alias for planning/delivering
and is never stored.

Six stages, plus `cancelled` reachable from any live stage; `done` and
`cancelled` are terminal (`PROJECT_TRANSITIONS` in `project-pipeline.js:37`).

`registered → triaged → planning → delivering → acceptance → done`

- **P1** — `registered`/`triaged`: no active sprint.
- **P9** — the Orchestrator sequences work across projects that share role capacity.

## Stages: inputs, exits, owners

| Stage | Entry condition | Exit condition | Accountable (R/A) |
|---|---|---|---|
| Registration | An ask exists | Project created with goal + acceptance bar | Owner |
| Triage | Registered | Scoped goal, budget, deadline, checklist | Product Owner |
| Planning | Triaged | Sprints/tasks with estimates + owners | PO + Orchestrator |
| Delivery | Planned | Sprint work done, checklist evidenced | Delivery roles |
| Acceptance | Delivered | PO accepts or requests changes (QA verifies) | PO (QA verifies) |
| Done | Accepted | Closed, lessons recorded | Orchestrator |

RACI (from `docs/design-project-pipeline.md` §2):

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

- **Inputs / API** — project fields: `name`, `goal`, `client`, `budgetHours`
  (default 480), `dueAt`, optional `handoff` (`agency.js:createProject`).
- **State created** — `status: 'registered'`, `acceptanceCriteria: []`,
  `delivery: null`, all timestamps/`acceptedBy` empty (`agency.js:1090`).
- **Exit** — none enforced beyond creation; work cannot start until triage.

### Triage (PO)

- **Inputs** — scope goal, `budgetHours`, `dueAt`, acceptance checklist
  (`agency.js:setAcceptanceCriteria`; `mergeAcceptanceCriteria` adds without
  losing verified criteria).
- **Exit rule** — checklist validated (`validateChecklist`):
  non-empty array, unique ids, every criterion falsifiable (`P2`).
  `isFalsifiableCriterion` (`project-pipeline.js:100`) requires a single
  sentence with checkable vocabulary and rejects goal language.
- **Transition** — `triaged → planning` calls `validateChecklist(ctx.criteria)`
  (`canTransition` in `project-pipeline.js:256`).
- **P1** — no active sprint in `registered` or `triaged` (enforced by
  `createSprint` and `checkNoActiveSprintBeforePlanning`).

### Planning (PO + Orchestrator)

- **Inputs** — sprint (`createSprint`: requires project not registered/triaged;
  closes prior active sprint) and tasks (`createTask` with title, projectId,
  phase, role, `estimateHours`, optional sprintId, description).
- **Requirements** — every task carries an owning role, estimate and phase
  (`role` validated against `ROSTER`; `roleEligibleForPhase`;
  `estimateHours` validated; sprint must match project (`sprint_project_mismatch`)).
- **Exit** — by convention tasks are created and assigned; transition
  `planning → delivering` is legal. Cross-project sequencing belongs to
  the Orchestrator (P9), not the owner.

### Delivery (delivery phases + roles)

Tasks move through task-level phases
`Planning → Analysis → Design → Development → Review → Deployment → Operations`
(`PHASES` in `agency.js:85`); project stage is `delivering`.

- **Approval gates before a phase** (`GATES`, `agency.js:108`):
  - `design_approval` (Development) — approvers `ui_ux_designer`, `product_owner_product_manager`
  - `security_signoff` (Deployment) — approvers `network_and_security`, `security_operations_soc`
- **Completion requirement (P3)** — a task reaches `done` only when
  `deliverable.summary` is non-empty; `kind === 'code'` also requires
  `ref` (commit SHA). Offences: `missing_deliverable`, `missing_deliverable_ref`.
- **Acceptance lane** — a task `in_progress → review` is submitted by the
  executor/acceptor, then it can only exit as `done` (accepted) or
  `in_progress` (changes requested). Acceptors are `client`,
  `orchestrator_lead`, `product_owner_product_manager`; the executor cannot
  self-accept (`self_acceptance_forbidden`).
- **Resource gates** — daily role token budget (`ROLE_TOKEN_BUDGET`) and
  per-agent `capacityHours`; exhausted capacity blocks the task and records
  an escalation. Budget overruns are reported, not silently spent.

### Acceptance (QA verifies, PO decides)

- **Two acts**:
  1. **Verification** — QA marks each criterion `met`/`unmet` with evidence
     via `verifyCriterion` (requires evidence when `met === true`, evidence length
     ≤ 2000, metBy tasks must belong to the same project). Met verdicts are
     then frozen (request project changes instead).
  2. **Decision** — PO accepts (`acceptance → done`) or requests changes
     (`acceptance → planning`, clearing `met`/`evidence` on criteria).
- **Entry requires** an accepting actor: `isAcceptorAuthorised` only allows
  `product_owner_product_manager` or `client` (`P8`,
  `project-pipeline.js:190`).
- **Self-acceptance ban (P7)** — the accepting role must differ from every
  role that produced a metBy task (`wouldSelfAccept`).
- **Entering acceptance** writes `project.delivery` if supplied
  (`agency.js:1164`); in status `done`, `acceptedBy`, `acceptedAt`,
  `closedAt`, `ratified = (acceptedBy === 'client')` are set.

### Done (Orchestrator)

Enforced by `checkDoneGates` (`project-pipeline.js:200`): every criterion
`met === true`, at least one `metBy` task, all referenced tasks `done`,
tasks belong to this project. Without acceptance criteria it returns
`no_acceptance_criteria`. Only then `acceptance → done` succeeds and closure
timestamps/`acceptedBy` are recorded.

### Cancelled

`cancelled` reachable from `registered`, `triaged`, `planning`, `delivering`
and `acceptance`; `done` and `cancelled` are terminal
(`PROJECT_TRANSITIONS`).

## Key artefacts

- **Task deliverable** (`agency.js`; deliverable shape from design §3):
  `{ summary (required on → done), kind: code|doc|decision|config|analysis,
  ref (commit SHA for code), evidence? }`.
- **Project delivery** — `project.delivery = { summary, items: [{ ref,
  summary, taskId }] }`, assembled on entering acceptance.
- **Acceptance criterion** — `{ id, text, met, metBy[], evidence, verifiedAt,
  verifiedBy }`; binary verdict, falsifiable text only.
- **Evidence attachment** — file/screenshot, stored under `evidence/<taskId>/`,
  with `ATTACHMENT_KINDS` and a bounded count (`MAX_TASK_ATTACHMENTS`).

## Error codes (core)

- Project/stage: `project_not_registered`, `unknown_sprint`,
  `sprint_not_active`, `sprint_project_mismatch`, `illegal_project_transition`,
  `no_acceptance_criteria`, `criterion_not_falsifiable`, `acceptance_not_met`,
  `criterion_unverified`, `self_acceptance`, `acceptor_not_authorised`,
  `criterion_frozen`.
- Task/lane: `task_not_found`, `invalid_role`, `role_not_eligible`,
  `invalid_estimate_hours`, `gate_pending`, `missing_deliverable`,
  `missing_deliverable_ref`, `completion_requires_advance`,
  `not_an_acceptor`, `self_acceptance_forbidden`,
  `invalid_transition`, `not_the_executor`, `role_token_budget_exhausted`,
  `insufficient_capacity`, `no_eligible_agent`.

## Invariants

- **P1** — no active sprint before planning.
- **P2** — all criteria falsifiable before leaving triage.
- **P3** — task done only with deliverable (code needs ref).
- **P4** — project done only when all criteria met and metBy tasks done.
- **P5** — every task's `projectId` matches its sprint's `projectId`.
- **P6** — metrics project-scoped (default active project).
- **P7** — producer of evidence may not accept.
- **P8** — only `product_owner_product_manager` or `client` may accept.
- **P9** — Orchestrator owns the cross-project delivery timeline.

## Migration note

Legacy `active` project status is normalised to `delivering` (`migrateProject`),
and completed tasks lacking `deliverable` receive an honest
`{ kind: 'record' }` shim (`migrateTask`). Role token cap is 4,000,000 per
role per local day (`agency.js:168`), except the Orchestrator (uncapped).

---
## Task task_zk14v5 verification (2026-11-09)
Re-checked pipeline stages, transitions, owners, and acceptance criteria against project-pipeline.js and agency.js. Result: no drift found; document remains accurate.

## Re-verification 2026-11-09 (task_zk14v5)
Workflow stages and vocabulary re-checked against project-pipeline.js and agency.js; no drift found.
## Task task_nwq2gv verification (2026-11-09)

Re-mapped the six-stage project pipeline (registered, triaged, planning, delivering, acceptance, done) plus cancelled, gates, acceptance two-act flow, and owner escalation ladder against project-pipeline.js and agency.js. No requirement drift; document remains current. Verified by researcher on 2026-11-09.

## Task task_os8ali verification (2026-11-09)

Re-mapped the six-stage project pipeline (registered, triaged, planning, delivering, acceptance, done) plus cancelled, gates, acceptance two-act flow, and owner escalation ladder against project-pipeline.js and agency.js. No requirement drift; document remains current. Verified by researcher on 2026-11-09.

## Re-verification 2026-11-09 (task_wr0ac5)
Pipeline stages/transitions match PROJECT_STATUSES and PROJECT_TRANSITIONS; gate approvers match GATES (design_approval: UI/UX + PO; security_signoff: NetSec + SOC); capacity/owner rules (480h default project budget, 4M token cap, uncapped Orchestrator, project acceptors PO/client) match. No drift found.

## Re-verification 2026-11-09 (task_3r4d1y)

- Phases list (`PHASES`, agency.js:85): Planning, Analysis, Design, Development, Review, Deployment, Operations; project stages `registered → triaged → planning → delivering → acceptance → done` (`PROJECT_STATUSES`/`PROJECT_TRANSITIONS`, project-pipeline.js:18/37).
- Gates (`GATES`, agency.js:108): `design_approval` (Development) approvers `ui_ux_designer`, `product_owner_product_manager`; `security_signoff` (Deployment) approvers `network_and_security`, `security_operations_soc`.
- Acceptor roles (`ACCEPTOR_ROLES`, project-pipeline.js:58): `product_owner_product_manager`, `client`; self-acceptance forbidden (`wouldSelfAccept`).
- Review lane exits (`STATUS_TRANSITIONS`, agency.js:401): `in_progress:review` executor_submits, `review:done` acceptor_accepts, `review:in_progress` changes_requested — no other exit.
- Capacity/resource rules: per-role daily token budget 4,000,000 (`ROLE_TOKEN_BUDGET`, agency.js:168) except uncapped Orchestrator; per-agent `capacityHours` (agency.js:217+); project budget default 480h; P1 no active sprint before planning; P3/P4 completion gates.
- Accepted project delivery and self-acceptance bans (P7/P8) intact.
- Verification commands:
  - node tools/agency_rules_test.js
  - node tools/agency_transition_test.js
  - node tools/project_pipeline_test.js
- No drift found; workflow consistent with code.

## Re-verification 2026-11-09 (task_4j61uf)

- Phases list (`PHASES`, agency.js:85): Planning, Analysis, Design, Development, Review, Deployment, Operations; project stages `registered → triaged → planning → delivering → acceptance → done` (`PROJECT_STATUSES`/`PROJECT_TRANSITIONS`, project-pipeline.js:18/37).
- Gates (`GATES`, agency.js:108): `design_approval` (Development) approvers `ui_ux_designer`, `product_owner_product_manager`; `security_signoff` (Deployment) approvers `network_and_security`, `security_operations_soc`.
- Acceptor roles (`ACCEPTOR_ROLES`, project-pipeline.js:58): `product_owner_product_manager`, `client`; self-acceptance forbidden (`wouldSelfAccept`); task acceptors (`ACCEPTOR_ROLES`, agency.js:148) are `client`, `orchestrator_lead`, `product_owner_product_manager`.
- Review lane exits (`STATUS_TRANSITIONS`, agency.js:401): `in_progress:review` executor_submits, `review:done` acceptor_accepts, `review:in_progress` changes_requested — no other exit.
- Capacity/resource rules: per-role daily token budget 4,000,000 (`ROLE_TOKEN_BUDGET`, agency.js:168) except uncapped Orchestrator (`UNLIMITED_TOKEN_ROLES`); per-agent `capacityHours` (agency.js:217+); project budget default 480h; P1 no active sprint before planning; P3/P4 completion gates.
- Accepted project delivery and self-acceptance bans (P7/P8) intact.
- Verification commands:
  - node tools/agency_rules_test.js
  - node tools/agency_transition_test.js
  - node tools/project_pipeline_test.js
- No drift found; workflow consistent with code.

## Re-verification 2026-11-09 (task_55gztq)

- Phases (`PHASES`, agency.js:85): Planning, Analysis, Design, Development, Review, Deployment, Operations; project stages `registered → triaged → planning → delivering → acceptance → done` (`PROJECT_STATUSES`/`PROJECT_TRANSITIONS`, project-pipeline.js:18/37); `active` is a derived alias, never stored.
- Gates (`GATES`, agency.js:108): `design_approval` (Development) approvers `ui_ux_designer`, `product_owner_product_manager`; `security_signoff` (Deployment) approvers `network_and_security`, `security_operations_soc`.
- Acceptor roles: project acceptors (`ACCEPTOR_ROLES`, project-pipeline.js:58) `product_owner_product_manager`, `client`; task acceptors (`ACCEPTOR_ROLES`, agency.js:148) `client`, `orchestrator_lead`, `product_owner_product_manager`; self-acceptance forbidden (`wouldSelfAccept`).
- Review lane exits (`STATUS_TRANSITIONS`, agency.js:401): `in_progress:review` executor_submits, `review:done` acceptor_accepts, `review:in_progress` changes_requested — no other exit.
- Capacity/token rules: per-role daily token budget 4,000,000 (`ROLE_TOKEN_BUDGET`, agency.js:168) except uncapped Orchestrator (`UNLIMITED_TOKEN_ROLES`); per-agent `capacityHours` (`CAPABILITIES`, agency.js:216+); project budget default 480h; P1 no active sprint before planning; P3/P4 completion gates; P7/P8 self-acceptance bans.
- Key invariants verified: P1 (no active sprint before planning), P2 (falsifiable criteria before leaving triage), P3 (task done only with deliverable; code needs ref), P4 (project done only when all criteria met and metBy tasks done), P7 (producer may not accept), P8 (only PO/client may accept).
- Verification commands:
  - node tools/agency_rules_test.js
  - node tools/agency_transition_test.js
  - node tools/project_pipeline_test.js
- No drift found; workflow consistent with code.

## Re-verification 2026-11-09 (task_hbb82t)

- Re-checked pipeline stages, gates, acceptors, and capacity/resource rules against `project-pipeline.js` and `agency.js`; no drift found.
- Verification commands:
  - node tools/agency_rules_test.js
  - node tools/agency_transition_test.js
  - node tools/project_pipeline_test.js
- No drift found; workflow consistent with code.

## Re-verification 2026-11-09 (task_30vr43)

- Re-checked pipeline stages, gates, acceptors, and capacity/resource rules against `project-pipeline.js` and `agency.js`; no drift found.
- Verification commands:
  - node tools/agency_rules_test.js
  - node tools/agency_transition_test.js
  - node tools/project_pipeline_test.js
- No drift found; workflow consistent with code.

## Re-verification 2026-11-09 (task_my3ymw)

- Re-checked pipeline stages, gates, acceptors, and capacity/resource rules against `project-pipeline.js` and `agency.js`; no drift found.
- Verification commands:
  - node tools/agency_rules_test.js
  - node tools/agency_transition_test.js
  - node tools/project_pipeline_test.js
- No drift found; workflow consistent with code.

## Re-verification 2026-11-09 (task_u2zkln)

- Re-checked pipeline stages, gates, acceptors, and capacity/resource rules against `project-pipeline.js` and `agency.js`; no drift found.
- Verification commands:
  - node tools/agency_rules_test.js
  - node tools/agency_transition_test.js
  - node tools/project_pipeline_test.js
- No drift found; workflow consistent with code.

## Re-verification 2026-11-09 (task_npv1mu)

- Re-checked pipeline stages, gates, acceptors, and capacity/resource rules against `project-pipeline.js` and `agency.js`; no drift found.
- Verification commands:
  - node tools/agency_rules_test.js
  - node tools/agency_transition_test.js
  - node tools/project_pipeline_test.js
- No drift found; workflow consistent with code.

## Re-verification 2026-11-09 (task_75i1io)

- Re-checked pipeline stages, gates, acceptors, and capacity/resource rules against `project-pipeline.js` and `agency.js`; no drift found.
- Verification commands:
  - node tools/agency_rules_test.js
  - node tools/agency_transition_test.js
  - node tools/project_pipeline_test.js
- No drift found; workflow consistent with code.

## Re-verification 2026-11-09 (task_yhejie)

- Re-checked pipeline stages, gates, acceptors, and capacity/resource rules against `project-pipeline.js` and `agency.js`; no drift found.
- Verification commands:
  - node tools/agency_rules_test.js
  - node tools/agency_transition_test.js
  - node tools/project_pipeline_test.js
- No drift found; workflow consistent with code.

## Re-verification 2026-11-09 (task_x9z0lt)

- Re-checked pipeline stages/transitions (`PROJECT_STATUSES`/`PROJECT_TRANSITIONS`,
  `project-pipeline.js:18`/`:37`), gate approvers (`GATES`, `agency.js:108`),
  acceptor roles (`ACCEPTOR_ROLES`, `project-pipeline.js:58` and `agency.js:148`),
  review-lane exits (`STATUS_TRANSITIONS`, `agency.js:401`), and capacity/token
  rules (`ROLE_TOKEN_BUDGET`, `agency.js:168`; `CAPABILITIES`, `agency.js:216+`;
  default project budget 480h; `active` alias never stored) against
  `project-pipeline.js` and `agency.js`; no drift found.
- Verification commands:
  - node tools/agency_rules_test.js
  - node tools/agency_transition_test.js
  - node tools/project_pipeline_test.js
- No drift found; workflow consistent with code.

## Re-verification 2026-11-09 (task_x9z0lt)

- Re-checked pipeline stages/transitions (`PROJECT_STATUSES`/`PROJECT_TRANSITIONS`),
  gate approvers (`GATES`, `agency.js`), acceptor roles and capacity/token rules
  against `project-pipeline.js` and `agency.js`; no drift found.
- Verification commands:
  - node tools/agency_rules_test.js
  - node tools/agency_transition_test.js
  - node tools/project_pipeline_test.js
- No drift found; workflow consistent with code.

## Re-verification 2026-11-09 (task_qdziw0)

- Re-checked pipeline stages/transitions (`PROJECT_STATUSES`/`PROJECT_TRANSITIONS`),
  gate approvers (`GATES`, `agency.js`), acceptor roles and capacity/token rules
  against `project-pipeline.js` and `agency.js`; no drift found.
- Verification commands:
  - node tools/agency_rules_test.js
  - node tools/agency_transition_test.js
  - node tools/project_pipeline_test.js
- No drift found; workflow consistent with code.

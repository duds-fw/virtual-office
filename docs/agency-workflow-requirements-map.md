# Agency Workflow & Requirements Map (as implemented)

<!-- office:board-history-record -->

This map describes the **current** Virtual Office agency workflow as coded in this repository (`agency.js`, `project-pipeline.js`, `server.js` routes, and related docs). It is descriptive of the codebase state, not a proposal.

## Overview

The office is a **project/sprint/task agency simulator** backed by a JSON file (`state/agency.json`, in-memory load/save in `agency.js`). The HTTP API (`server.js`) exposes state, mutations, approvals, escalations, autonomy hooks, and interoffice handoffs. A 3D/console UI consumes the API.

Core flow (high level):
1. **Projects** are registered and move through a staged pipeline (registered → triaged → planning → delivering → acceptance → done/cancelled).
2. **Sprints** are time-boxed containers tied to a project; creation/activation rules enforce project state and close prior active sprints per project (per current engine behavior).
3. **Tasks** are created within a project (optionally a sprint), assigned to a phase and matrix role, staffed via assignment rules (capacity, token budget, eligibility), moved through lifecycle/status rules and phase gates, then closed with a deliverable.
4. **Gates** block phase transitions (design approval before Development entry in practice via gate map; security sign-off before Deployment entry).
5. **Escalations** record blocked/overdue situations with a defined path; some are auto-created on blocks (capacity/token/gate contexts) and can be resolved.
6. **Metrics/standups/activity** summarize work; some are project-scoped.

## Phases (task/work phases)

Defined in `agency.js` `PHASES`:  
`Planning`, `Analysis`, `Design`, `Development`, `Review`, `Deployment`, `Operations`.

Phase→default role mapping (`PHASE_ROLE`):  
Planning→`product_owner_product_manager`, Analysis→`business_enablement`, Design→`ui_ux_designer`, Development→`software_engineer`, Review→`quality_assurance`, Deployment→`devops_sre`, Operations→`it_support_service_desk`.

Rules (D5): `ROSTER[].phases[]` is **eligibility** (who may serve a phase), not ordering for picking defaults inappropriately. When advancing tasks, the engine may preserve the current role if it still covers the target phase; otherwise it re-derives via `roleForPhase`/default table logic. `createTask` defaults role to the phase’s expected matrix role (subject to eligibility checks).

## Project pipeline (stages)

Owned by `project-pipeline.js`, enforced in `agency.js` transitions.

### Stored statuses
`registered`, `triaged`, `planning`, `delivering`, `acceptance`, `done`, `cancelled` (`active` is a derived alias for `planning|delivering` only).

### Legal transitions
- `registered → triaged | cancelled`
- `triaged → planning | cancelled`
- `planning → delivering | cancelled`
- `delivering → acceptance | cancelled`
- `acceptance → done | planning | cancelled` (rework returns to planning in that model)
- terminal: `done`, `cancelled`

### Key invariants / guards (selected)
- **P1**: projects in `registered`/`triaged` must not have an active sprint created under them (engine refuses). A project reaching `done`/`cancelled` closes active sprints.
- **P2**: cannot leave `triaged` without a non-empty, validated falsifiable `acceptanceCriteria[]` (checklist rules in `project-pipeline.js`).
- **P3**: task cannot reach `done` without a valid deliverable summary (and code deliverables have ref/commit rules enforced by engine/deliverable-ref).
- **P4**: project cannot reach `done` unless all criteria met, each has evidence/metBy constraints per rules, and referenced tasks are done (enforced in transition logic).
- **P7/P8**: acceptance authority and self-acceptance restrictions (acceptors limited; verifier/acceptor separation rules apply).
- **P9**: cross-project sequencing/timeline ownership is described as Orchestrator responsibility in design/decisions docs (operational enforcement varies by feature maturity).

### Project operations (API-level concepts)
- Create project (starts `registered`), triage (set criteria/budget/due context), plan/open sprint context, deliver/verify/accept/ratify/cancel flows exist as endpoints in design/server surface (see `docs/design-project-pipeline.md` and `server.js`).

## Sprint workflow

- `createSprint({ projectId, name, goal, days })`: requires known project; refuses if project in `registered`/`triaged` or `done`/`cancelled`. Closes other active sprints for the same project, creates a new `active` sprint (14 days default).
- `closeSprint(sprintId, opts)`: only if active; sets `completed`, `completedAt`, optional `closedReason`.
- Project close transitions also close active sprints for that project.

## Task lifecycle (status model — high level)

The engine maintains task statuses (e.g. `backlog`, `ready`, `in_progress`, `review`, `blocked`, `done` appear in code paths and docs such as decisions D3). Key behaviors:
- Tasks created via `createTask` with validation: project exists, role valid/eligible for phase, estimate valid, sprint (if given) belongs to project. Task id is minted deterministically from name/title/phase/role with collision handling.
- **Assignment** (`assignTask`): checks role token budget (per-day, with day awareness), selects eligible staff if not specified, respects capacity/load rules, may set blocked with reasons (capacity, token exhaustion, etc.) and create escalations.
- **Gates**: `GATES` map (e.g. Development may require `design_approval` by certain approver roles; Deployment may require `security_signoff`). Advancing into a gated phase can be blocked until approved (`gate_pending`/blocked states in practice).
- **Advancement** (`advanceTask`): moves task across phases per `PHASES` order with gate checks; may clear owner on phase transitions in some flows (per D1), and sets deliverable/acceptance constraints at completion paths.
- **Review/acceptance flow (D3 summary)**: `in_progress → review` by executor; leaving `review` to `done` typically via acceptor/orchestrator path with deliverable and self-acceptance rules; `review → in_progress` for changes requested. Direct `done` from other statuses may be refused depending on transition rules.
- **Deliverables**: required to complete/done in relevant paths (`deliverable.summary` required; `kind: 'code'` often requires `ref`/commit validation via `deliverable-ref`).
- **Attachments**: tasks may carry attachments (stored/served via API conventions described in code comments).

## Approval gates

From `agency.js`:
- **Development**: gate `design_approval`, label “Design approval”, approvers include `ui_ux_designer`, `product_owner_product_manager` (per current table).
- **Deployment**: gate `security_signoff`, label “Security sign-off”, approvers include `network_and_security`, `security_operations_soc`.

Gate approval is recorded on the task/gates structure and checked before entering the gated phase (behavior in `advanceTask`/status transitions).

## Escalations

- Path: Product Owner (L1) → Orchestrator (L2) → Client (L3) (`ESCALATION_PATH`).
- `BLOCK_ESCALATION_MS` controls timing expectations (default 24h in code).
- Escalations are created on certain blocks (e.g. capacity, token budget exhaustion) and can be resolved via API/engine helpers; resolved entries remain recorded with resolution metadata.

## Roster, capacity, tokens

- Roster defines agents/roles, matrix roles, subagents, capacity hours, eligible phases, manager flags, departments (site profile may customize names/titles/departments but not matrix role/capacity/phase eligibility/subagent semantics as stated in `readSiteProfile` comment).
- Assignment enforces eligibility and capacity (`loadHours` vs `capacityHours` patterns); blocked reasons distinguish capacity vs gate vs manual causes in decisions/docs.
- **Token budgets**: per-role daily budget (`ROLE_TOKEN_BUDGET` / adjustable via `setRoleTokenBudget`). Usage tracked per role with a day stamp; exhausted roles are blocked from new assignments until next day/refresh conditions per implementation.

## Metrics, standups, activity

- `metrics()` provides velocity/utilization/sprint/project-oriented summaries (project-scoped via `projectId` where supported; behavior noted in decisions such as D4/D6 context).
- Standups and activity logs are recorded (`logActivity`, standup structures) for reporting.

## Constraints / invariants summary (engine-enforced)

- No writing `state/agency.json` directly while server expects in-memory model (operational rule in repo guidance).
- Project status vocabulary is enforced by pipeline; `active` not stored.
- Task creation requires valid project, valid/eligible role for phase, valid estimate, sprint must match project if supplied.
- `done` requires deliverable (and code deliverable rules); project `done` requires acceptance criteria satisfied per P4.
- Self-acceptance and acceptor role restrictions apply (P7/P8).
- Some transitions refuse with structured reasons (e.g. `illegal_project_transition`, `gate_pending`, `missing_deliverable`, `role_token_budget_exhausted`, etc., as implemented).

## Open gaps / things to clarify (from repo artifacts)

- **`task_hkq6yi`** (historical L1 escalation noted in decisions): upstream sprint-board integration was diagnosed as ambiguous; PO options recorded (re-scope to internal API, supply external upstream, or drop). Status depends on current board state.
- **Authentication/identity hardening**: decisions and security review notes indicate ongoing hardening (per-role identities, trust boundaries) affecting Deployment sign-off posture (see `docs/agency-decisions.md`, security review docs).
- **Multiproject sequencing details**: P9 assigns Orchestrator ownership of cross-project timeline; full operational UI/policy may be iterative.

## Key source files

- `agency.js` — domain model, state I/O, projects/sprints/tasks/escalations, assignment, gates, metrics helpers.
- `project-pipeline.js` — project statuses, transitions, checklist/falsifiability, acceptance guards, progress.
- `docs/design-project-pipeline.md` — design and RACI for pipeline.
- `docs/agency-decisions.md` — ratified decisions (D1–D7 context).
- `docs/project-sprint-data-model.md` — this companion data model doc.

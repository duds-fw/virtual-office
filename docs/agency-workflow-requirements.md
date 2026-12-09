# Agency Workflow & Requirements

Source of truth for this office's workflow. Derived from `agency.js`, `docs/agency-decisions.md` and `docs/design-project-pipeline.md`. Every claim below names its source (`file:line`).

## 1. Workflow shape

The office runs work through two nested machines:

- **Task machine** — a task moves through a fixed phase ladder, with two approval gates and a three-lane status vocabulary.
- **Project machine** — a project moves through six stages (Registration → Triage → Planning → Delivery → Acceptance → Done). **Status: designed, not shipped** — the code still stores `status: 'active'` and has no stage endpoints (see §6).

### 1.1 Phases (`agency.js:92`)

```
Planning → Analysis → Design → Development → Review → Deployment → Operations
```

Each phase has one default owner role (`agency.js:104-112`):

| Phase | Default role (matrix role) |
|---|---|
| Planning | `product_owner_product_manager` |
| Analysis | `business_enablement` |
| Design | `ui_ux_designer` |
| Development | `software_engineer` |
| Review | `quality_assurance` |
| Deployment | `devops_sre` |
| Operations | `it_support_service_desk` |

Role eligibility is capability-driven, not order-driven (D5): a role's `phases[]` (`agency.js:274-301`) says what it *may* work; the table above says what is *expected*. Preserve the current role when it already covers the target phase (e.g. `database_engineer` across Design→Development); re-derive only when it cannot serve the target phase.

### 1.2 Gates (`agency.js:142-153`)

Two entry gates block a task from entering a phase until approved:

| Gate id | Protects phase | Approver roles |
|---|---|---|
| `design_approval` | Development | `ui_ux_designer`, `product_owner_product_manager` |
| `security_signoff` | Deployment | `network_and_security`, `security_operations_soc` |

`security_signoff` is **currently NOT granted** — F-01/F-02/F-03 remain open (`agency-decisions.md` security verdict). No Deployment task may be signed off until re-review passes.

### 1.3 Task status vocabulary (`agency.js:433`, `STATUS_TRANSITIONS` at `agency.js:459-463`)

Statuses: `backlog, ready, in_progress, review, blocked, done, cancelled`. Lanes:

- **Backlog** — not yet staffed.
- **Ready / in_progress** — being worked; consumes capacity.
- **review** — work complete, awaiting acceptance; still consumes capacity (D3).
- **blocked** — keeps its owner, out of `loadHours`, visible via `blockedHours`.
- **done / cancelled** — terminal.

Legal transitions are exactly three (`agency.js:459-463`):

- `in_progress → review` — executor submits.
- `review → done` — acceptor accepts (or `advance` at the last phase).
- `review → in_progress` — changes requested.

A plain status write of `done` from any other status is refused (`completion_requires_advance`). Completion outside the lane stays `advanceTask`'s job, which walks phases and honours gates.

### 1.4 Acceptance / acceptors (`agency.js:182-183`)

`ACCEPTOR_ROLES = ['client', 'orchestrator_lead', 'product_owner_product_manager']` with kinds `['owner', 'console']`. QA verifies but does not decide (D7.2). The executor may never accept its own work (P7).

### 1.5 Escalation (`agency.js:169-173`)

Path: agent → Product Owner (L1) → Orchestrator (L2) → Client (L3). `BLOCK_ESCALATION_MS` defaults to 24h (`agency.js:185`).

### 1.6 Sprint / project binding (D4)

- `createSprint` is close-and-roll: an incumbent active sprint is demoted to `completed` with `completedAt`, then the new one is created `active`; a non-closing caller gets `409 duplicate_active_sprint`.
- `createTask` enforces `sprint.projectId === task.projectId` and project existence, else `409 sprint_project_mismatch`; when a sprint is given, `task.projectId` is derived from it.
- P1b: a sprint never outlives its project — `transitionProject()` closes the project's active sprint in the same transition (`completed`, `completedAt`, `closedReason`); `activeSprint()` returns only a sprint with `status: 'active'`. Enforced in `agency.js` (`transitionProject`, `closeProjectSprints`, `activeSprint`).

## 2. Roles

- **Roster** is a capability catalogue (`agency.js:274-301`) filtered by the site profile (`buildRoster`, `agency.js:321-349`); the tech office staffs 17 capabilities (`DEFAULT_ROSTER`, `agency.js:307-310`); a company site staffs its own named people.
- `validateRoster` (`agency.js:360-391`) requires: every phase has a non-manager worker, every gate has an approver, at least one acceptor, unique matrix roles, and (for company sites) departments populated.
- **Capacity** is per role per sprint (`capacityHours`, e.g. 24–40h). Token budget is per role per day: `ROLE_TOKEN_BUDGET` = 4,000,000 (`agency.js:202`), with `orchestrator_lead` uncapped (`UNLIMITED_TOKEN_ROLES`, `agency.js:230`). Budget is read against a named day; stale figures do not exhaust the cap (`roleTokenState`, `agency.js:241-257`).
- **Scopes** (`SCOPE_BY_MATRIX_ROLE`, `agency.js:122-129`): `approve` for ux/po/netsec/soc; `control` for devops/orchestrator. Client scopes: `board, client` (`CLIENT_SCOPES`, `agency.js:139`).

## 3. Requirements derived from current behaviour

Invariants P1–P9 (`design-project-pipeline.md` §4):

- **P1** — A project in `registered`/`triaged` has no active sprint (enforced at sprint open + transition guard).
- **P1b** — A sprint never outlives its project (engine-enforced, see §1.6).
- **P2** — A project leaves `triaged` only if `acceptanceCriteria.length > 0` and every criterion has non-empty falsifiable `text`.
- **P3** — A task reaches `done` only if `deliverable.summary` is set. For `code` kind, `deliverable.ref` must carry a commit SHA (D6).
- **P4** — A project reaches `done` only if every criterion is `met === true`, has at least one `metBy` task, and every referenced task is `done`.
- **P5** — Every task's `projectId` matches its sprint's `projectId`.
- **P6** — `metrics()` is project-scoped (optional `projectId`, defaults to active project).
- **P7** — The delivery role may not accept its own delivery; the accepting role must differ from every role that produced a `metBy` task.
- **P8** — Only `product_owner_product_manager` or `client` may accept a project.
- **P9** — The Orchestrator owns the cross-project delivery timeline; a project may not be advanced ahead of another contending for the same role's capacity unless explicitly sequenced.

Additional standing rules:

- **Deliverable** on a task (`{summary, kind, ref, evidence}` with `kind ∈ code|doc|decision|config|analysis`) is required on `→ done` (`design-project-pipeline.md` §3).
- **Acceptance criteria** are a typed binary checklist (`{id, text, met, metBy[], evidence}`); free text cannot gate a transition (D7.3).
- **Budget** is strict: the office does not exceed `budgetHours`; overruns become a digest report item, not an overrun (D7.1).
- **Version control** (D6): every code change committed locally before a task leaves `in_progress`; a `code` deliverable must carry the commit SHA in `deliverable.ref`; never push/PR/tag without owner go-ahead; never commit `state/`.
- **Read path is pure** (D9.6): `GET /api/agency/state` computes and returns; persistence only from explicit writes. `GET /api/agency/health` writes nothing (D9.6 addition).
- **Identity**: the UI holds no domain vocabulary; it is served by `GET /api/agency/vocabulary` (D9 standing rule). The UI is an observer plus a small named set of owner acts (D9.1).

Error codes referenced: `completion_requires_advance`, `sprint_project_mismatch`, `duplicate_active_sprint`, plus pipeline codes `project_not_registered`, `no_acceptance_criteria`, `criterion_not_falsifiable`, `missing_deliverable`, `illegal_project_transition`, `acceptance_not_met`, `criterion_unverified`, `self_acceptance`, `acceptor_not_authorised`, `unknown_sprint`, `sprint_not_active` (`design-project-pipeline.md` §5).

## 4. Roles involved (RACI summary)

| Stage | Accountable (A) | Responsible (R) |
|---|---|---|
| Registration | Owner | Owner |
| Triage | Product Owner | Product Owner |
| Planning | Product Owner | Orchestrator |
| Delivery | Product Owner | Phase-matched delivery role |
| Acceptance (verify) | Product Owner | QA |
| Acceptance (decide) | Product Owner | Product Owner |
| Acceptance (ratify) | Owner | Product Owner |
| Done | Orchestrator | Orchestrator |
| Cross-project timeline | Orchestrator | Orchestrator |

## 5. Current vs desired

- **Current (shipped):** task machine with phases/gates/statuses/sprints is live; persistence, merge, roster validation, token budgets, escalation, acceptance transitions and D6 version-control enforcement are live. The project pipeline (six stages, acceptance criteria, deliverable-gated `done`, project-scoped metrics, stage endpoints) is **designed, not shipped** — `agency.js` still seeds `status: 'delivering'` as a legacy alias and there are no stage endpoints. Treat `active` as a derived alias for `planning`/`delivering` only.
- **Desired (designed):** Registration→Triage→Planning→Delivery→Acceptance→Done with typed acceptance checklist, deliverable on every task, project-scoped metrics, QA verification then PO acceptance, owner ratification only on scope/budget/risk change, and Orchestrator-owned cross-project timeline (P9).
- **Open gaps:** `security_signoff` closed (F-01/F-02/F-03); authentication for the agency API deferred; `schemaVersion`/migration policy deferred to the persistence task; sprint points mapping pending PO call (D4 notes).

## 6. Evidence pointers

- Phases / roles / gates / statuses: `agency.js:92`, `104-112`, `142-153`, `433`, `459-463`, `182-183`, `169-173`.
- Roster / capacity / token budget: `agency.js:274-349`, `360-391`, `202`, `230`, `241-257`.
- Sprint/project binding: `agency.js` D4 notes; `transitionProject`/`closeProjectSprints`/`activeSprint` (referenced in `design-project-pipeline.md` §4 P1b).
- Invariants P1–P9: `docs/design-project-pipeline.md` §4.
- Decisions D1–D10: `docs/agency-decisions.md`.
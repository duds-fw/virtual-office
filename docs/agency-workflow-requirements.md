# Agency workflow & requirements (Virtual Office)

<!-- office:board-history-record -->

**Status:** draft (task_sxshwx) · **Date:** 2026-12-11  
**Sources:** `agency.js`, `docs/design-project-pipeline.md`, `docs/agency-decisions.md` (D1–D10), `project-pipeline.js`, `server.js` (routes referenced by name).

---

## 1) End-to-end workflow (pipeline)

From `docs/design-project-pipeline.md` (§2), projects move through six stages:

| Stage | Entry | Exit | Owner (RACI A) |
|-------|-------|------|----------------|
| Registration | Ask exists | Project created (goal + acceptance bar intent) | Owner |
| Triage | Registered | Scoped: budget, deadline, acceptance checklist (falsifiable) | Product Owner |
| Planning | Triaged | Sprints/tasks created with estimates + owners | PO + Orchestrator (A: PO) |
| Delivery | Planned | Sprint work done; acceptance checklist evidenced | Delivery roles (A: PO) |
| Acceptance | Delivered | PO accepts or requests changes (QA verifies) | Verification: QA (A: PO); Ratification: Owner if scope/budget/risk changes |
| Done | Accepted | Closed; lessons recorded | Orchestrator |

**Statuses (design):** `registered → triaged → planning → delivering → acceptance → done` (with `cancelled` from non-terminal stages). Engine may retain `active` as derived compat in some reads; new behavior follows pipeline rules.

**Cross-project:** Orchestrator owns cross-project delivery timeline and sequencing when shared roles contend (P9); owners decide only on scope/budget/committed-date forks.

---

## 2) Key requirements

### 2.1 Capacity & staffing
- Roster defines capacity hours per agent/role; assignments consume load (`loadHours`). Owners at ceiling are fully booked (not “blocked” by free-hours misread) per SOP note in decisions.
- Phase→role defaults via explicit table (D5); `ROSTER[].phases[]` is eligibility. Preserve current role if it covers next phase when appropriate.
- Rebalancing: move work to same-role agent with free capacity when over capacity (orchestrator responsibility in tick flow).

### 2.2 Gates (approval)
- Defined in `GATES` (e.g. Development requires design approval by `ui_ux_designer`/`product_owner_product_manager`; Deployment requires security sign-off by `network_and_security`/`security_operations_soc`).  
- Gate approval is recorded on tasks (`gates.<id> = 'approved'`) via approval flows; completion paths enforce gates (D3/F-03 direction: status writes constrained; advance/checks apply).

### 2.3 Review & acceptance (D3, D7)
- `review` = submitted, awaiting acceptance (consumes capacity). Transitions (conceptual): `in_progress → review` (executor submits), `review → done` (acceptor), `review → in_progress` (changes requested). Only executor submits to review; only acceptors leave to done/changes.  
- Acceptors (normal): client, Orchestrator, Product Owner (QA verifies, does not accept). No self-acceptance (P7). PO or client may accept project acceptance (P8); owner ratifies strategic changes.
- A task reaching `done` requires a `deliverable.summary` (P3). Project done requires all acceptance criteria met with valid `metBy` and referenced tasks done (P4).

### 2.4 Deliverables & evidence
- Task `deliverable`: `{ summary, kind, ref?, evidence? }`. Code deliverables must reference committed work per repo/version-control rules (commit SHA / qualified ref as enforced).
- Project `acceptanceCriteria[]`: typed binary checklist `{ id, text, met, metBy[], evidence? }`; falsifiable at triage (P2).
- Attachments supported via engine constraints (`ATTACHMENT_KINDS`, limits) stored under evidence paths served through authenticated routes.

### 2.5 API/operation constraints (selected)
- Board state served via API; clients must not edit `state/agency.json` directly while server runs (server holds state in memory).
- Status transitions validated server-side (single transition table). “done” often requires advance/completion rules rather than arbitrary status PATCH in restricted paths.
- Metrics can be project-scoped (`?projectId=`) per P6/design.

### 2.6 Token/cost discipline (operational requirement)
- Bounded reads, filtered outputs, rtk/caveman guidance, small delegations, no repeated tool calls without reason (see repo `AGENTS.md` / role guidelines).

---

## 3) Current implementation touchpoints (traceability)

- **Core model & rules:** `agency.js`  
  - `PHASES`, `PHASE_ROLE`, `GATES`, `SCOPE_BY_MATRIX_ROLE`, roster/capacity logic, task/sprint/project structures, transition/validation helpers, token usage/budgets, escalation helpers.
- **Pipeline invariants/helpers:** `project-pipeline.js` (referenced by `agency.js` / docs; enforces P1–P9 concepts in code paths).
- **HTTP API:** `server.js` (routes for agency state, tasks, projects, sprints, advances, approvals, escalations, metrics with `projectId`, etc., per design §5 and implemented routes).
- **Deliverable refs:** `deliverable-ref.js` (validation rules for refs).
- **Task IDs:** `task-id.js` (`mintTaskId`).
- **Paths/secrets:** `office-paths.js` (state dir, office root).
- **UI consumption:** `public/app.js` (`model()`, `renderBoard`, `renderWorkload`, `renderEscalations`), `public/app.css` styles for board/workload/escalations.
- **Docs (authority/design):** `docs/design-project-pipeline.md`, `docs/agency-decisions.md`, `docs/sop-virtual-office.md` (draft), `docs/role-guidelines.md` (draft).

---

## 4) Gaps / notes (from current docs)
- Some legacy behaviors may exist (e.g. `active` status aliasing) until fully migrated; verify in `agency.js`/`server.js`.
- Authentication/identity hardening referenced in decisions (D6/D7 context, security sign-off notes) may constrain which roles can call which endpoints in production use.
- Metrics project scoping and sprint close/roll details must match D4 and `metrics()` implementation.
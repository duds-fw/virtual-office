# Agency Requirements Map

Purpose and scope. This document maps the Virtual Office "agency" (the engine in `agency.js`,
the HTTP surface in `server.js`, and the operator console in `public/index.html`) as
a software system. It is the Analysis-phase artifact for the agency work: it states
what the system must do, who owns each stage, and what must be true before the office
can call a delivery done. It is grounded in `agency.js`, `server.js`, `docs/agency-data-model.md`,
`docs/agency-decisions.md` (D1–D10) and `docs/design-project-pipeline.md`. Precedence
follows D8.3: `agency.js` mechanism > decisions > this document.

## 1. Workflow stages and phase owners

The agency work unit is a task that moves through seven ordered phases (PHASES, `agency.js:22`):
`Planning → Analysis → Design → Development → Review → Deployment → Operations`.

Role ownership on `advanceTask` is driven by an explicit phase→role table (D5), not by
roster order. `ROSTER[].phases[]` is eligibility, not ordering, and the current role is
preserved when it already covers the target phase.

| Phase | Owner (matrixRole) | Role |
|---|---|---|
| Planning | `product_owner_product_manager` | Product Owner |
| Analysis | `business_enablement` | Business Enablement |
| Design | `ui_ux_designer` | UI/UX Designer |
| Development | `software_engineer` | Software Engineer |
| Review | `quality_assurance` | Quality Assurance |
| Deployment | `devops_sre` | DevOps/SRE |
| Operations | `it_support_service_desk` | IT Support |

Legal task statuses: `backlog, ready, in_progress, review, blocked, done`. `review`
means work complete awaiting acceptance and stays open (consumes capacity); only the
executor may enter it, and only the acceptor or Orchestrator may leave it (`review → done`
or `review → in_progress`; a direct `done` write from any other status is refused with
`completion_requires_advance`). `done` is terminal and stamps `completedAt`.

Two phase-entry gates exist (`GATES`, `agency.js:25`): `design_approval` must be
approved (by `ui_ux_designer` or `product_owner_product_manager`) before a task may
enter Development; `security_signoff` (by `network_and_security` or
`security_operations_soc`) before Deployment. Today `security_signoff` is **not granted**
(`docs/agency-security-review.md`, 5 Critical), so no Deployment task may be signed off.

## 2. Functional requirements by domain

### 2.1 Projects and sprints
- A project carries name, goal, client, budgetHours and createdAt; a sprint binds to a
  project (`sprint.projectId === task.projectId` enforced at task creation, D4) with
  start/end dates and status.
- Close-and-roll sprint lifecycle (D4): creating a sprint for a project that already has
  an active one demotes the incumbent to `completed` with `completedAt`; a caller that
  does not intend this receives `409 duplicate_active_sprint`.
- `createTask` derives `task.projectId` from the sprint when a sprint is given and
  validates project existence, else `409 sprint_project_mismatch`.
- `metrics().currentSprint` is project-scoped (`?projectId=`); unscoped resolves to the
  project with the most recent task.
- D4 follow-up: snapshot committed points/hours at sprint close and scope `utilization`
  to a single sprint, so velocity becomes meaningful.
- Project stage machine (SOP §3.5, designed not shipped): 7 states
  `registered|triaged|planning|delivering|acceptance|done|cancelled`, transitions
  T1–T7 with triggers/initiators/preconditions; typed binary acceptance criteria
  (P2 falsifiability).

### 2.2 Tasks and capacity
- Task fields: title, projectId, sprintId, phase, role, estimateHours, points
  (`max(1, round(estimateHours/4))`), ownerId, status, gates, blockedReason,
  createdAt/startedAt/completedAt/dueAt, defect.
- B5 capacity: `committed(agent) = Σ estimateHours` over tasks with status
  `ready|in_progress|review`; reject when `committed + estimate > capacityHours`.
  Capacity is sprint-scoped (per D4); a re-assign to the same owner does not
  double-count; a blocked task keeps its owner and 0 load but shows `blockedHours`.
- A successful re-assign of a capacity- or gate-blocked task sets `status=ready`,
  clears `blockedReason`, resolves the task's escalation (D2 self-healing), with
  structured `blockedCause` in {`capacity`,`gate`,`manual`}.
- Default role on creation follows the phase→role table and must yield an assignable
  agent (subagent != null).
- `defect` must have a writer so `metrics().defects` is not structurally zero.

### 2.3 Board and workload
- `GET /api/agency/state` returns phases, gates, escalationPath, projects, sprints,
  tasks, roster, escalations, activity, metrics, standup.
- `GET /api/agency/workload` returns per-agent loadHours, freeHours, utilization,
  status, blockedHours; `freeHours` may read 0 for a fully booked owner without implying
  blocked (SOP-13.5).
- Workload reads must be pure: no mutation or save on read (D9.6, F-17).
- Authorization for the board is split into Telemetry / Engine command / Owner decision
  channels (D9.2); the console holds no domain vocabulary and loads it from
  `GET /api/agency/vocabulary`.

### 2.4 Approval gates
- `approveGate(taskId, gateId, caller)` validates the caller's role is in
  `approverRoles`; approval is phase-scoped (a gate may only be signed when relevant to
  the task's current phase) and recorded with approver role + timestamp.
- A task cannot enter Development without `design_approval`, nor Deployment without
  `security_signoff` (`advanceTask` enforces).
- Acceptance (T6) splits verification (QA marks criteria met/unmet) from
  acceptance (Product Owner) and ratification (owner, only when scope/budget/risk
  changes). Invariants P7 (no self-acceptance) and P8 (only PO or client may accept).

### 2.5 Autonomy and ticker
- The autonomy subsystem (`/api/autonomy/*`, `runAutonomyTick`, budget tracking) drives
  task execution and records activity; F-04/F-05 prompt injection is closed by
  sanitising caller text before it reaches prompts.
- Autonomy budget has a kill switch (`/api/autonomy/stop`, `.autonomy_stop` file) and
  token ceiling; standing rule: budget overruns are reported, never silently spent (D7.1).
- Delegation spans a bounded window (restart cadence ~3.5 min); work must land within it.

### 2.6 Client channel and decisions
- `POST /api/client/decision` raises strategic questions (question, context, options,
  taskId/projectId/sprintId, requestedBy, severity); `POST /api/client/decision/answer`
  records the answer.
- `answeredBy` must be derived from the authenticated session, plus `answeredVia` in
  {`console`,`chat`} (F-07); identity binding is part of the hardening set.
- The two owner channels (console and chat) both present the same decision objects and
  post to the same engine method, so they cannot structurally disagree (D9.4).
- Client loop tasks (review loop, client feedback surface) move to Sprint 3
  per D7/D9 scope decisions.

### 2.7 Standup and metrics
- `standup()` (daily, one record per day, cap 60) reports per-agent done/in-progress/
  blockers, loadHours, capacityHours, totals.
- Standup date uses `localDate()` (UTC rollover bug fixed, F-17-related).
- Metrics: velocity, currentSprint, leadTime, utilization, defects, SLA, throughput,
  escalations; `defects` requires a task-level writer.
- Escalations carry level (1..3, `min(3, 1 + floor((now - blockedSince)/24h))`),
  owner, blockedSince, and must be resolvable (`resolvedAt` writer +
  `POST /api/agency/escalation/:id/resolve`).

### 2.8 Security
- Findings from `docs/agency-security-review.md` (20 findings, 5 Critical) are tracked
  as board tasks; the `security_signoff` gate stays closed until F-01, F-02, F-03
  land and a re-review passes.
- No `execFile` of the OpenCode CLI with user-controlled prompt content (F-04).
- Owner-channel takeover and owner-decision forgery (F-06, F-07) are closed on the
  owner decision channel, not deferred.

## 3. Non-functional requirements

- **Auth/secrets:** every `/api/*` request authenticated (shared token minimum;
  per-role identities per `docs/design-api-identity.md`); credential guard applies
  to all `/api/*` paths (`server.js` S5). Origin allowlist replaces `*`; bind
  `127.0.0.1` rather than `0.0.0.0` for F-01. Secrets live in files/env, never
  committed (`state/`, `state/client.json` gitignored, D6).
- **Persistence/atomic write:** `state/agency.json` written via tmp+rename; load
  must be non-destructive (no reseed on partial parse); `schemaVersion` with
  migration policy (task `task_dv1hpc`); server owns state, never edit while
  running.
- **Local date:** standup and date-stamped records use `localDate()` (UTC trap
  fixed) so rollover matches the operator's day.
- **Rate limits:** enforce per-token/per-IP limits on state-mutating routes
  (currently absent).
- **XSS safety:** no unescaped interpolation of activity/decision text in the
  console; HTML-escape all engine output rendered in `public/index.html`.
- **Audit:** append-only on-disk activity journal (D9.3) separate from
  `state/agency.json`; every board change and agent lifecycle event recorded at
  the moment it happens; gate approvals carry role + timestamp; decisions carry
  `answeredBy` + `answeredVia`; version-controlled code deliverables carry commit SHA
  (P3, D6).

## 4. Acceptance and verification expectations

For the office to call its own work done:
- Unit/regression suite runs with `node --test` (no external dependencies) and
  covers invariants B1–B9 plus the status transition table; green before deploy.
- `tools/sop-consistency-check.js` green (262 checks) covering roster, phase
  eligibility, status vocabulary, gate ids/approvers, escalation levels, capacity,
  token budget, clause cross-references, invariants, project stage machine and API
  surface; validated by deliberate mutation (17 corruptions caught).
- Security re-review passes and `security_signoff` granted (currently not granted)
  before any Deployment task is signed off.
- HTTP smoke: each endpoint returns the documented status codes (400 malformed,
  403 forbidden role, 404 unknown entity, 409 rule violation).
- Code tasks record a `deliverable` with `ref` pointing at a real commit SHA; no
  uncommitted changes on delivered files (P3, D6 gate).
- Sensitivity: changes must not exceed the project budget without an owner-raised
  budget report (D7.1, strict 80h).

## 5. Open decisions and gaps register

- Authentication model: shared-token vs full per-role identities implementation
  (`docs/design-api-identity.md`); client loop moved to Sprint 3 (D7.3/D9).
- `schemaVersion` and migration policy ownership (task `task_dv1hpc`).
- Whether `points = max(1, round(estimateHours/4))` survives the sprint lifecycle
  (PO call at D4 ship).
- `security_signoff` gate closed until F-01/F-02/F-03 land and re-review passes.
- Pipeline is designed, not shipped: projects still created with `status: 'active'`;
  no `acceptanceCriteria`, no `task.deliverable`, no stage endpoints yet
  (design-project-pipeline §3.5).
- SOP/role guidelines now ratified (D8, 2026-10-26); designed-vs-shipped markers
  remain authoritative.
- L1 escalation `task_hkq6yi` re-scoped to integrate the office's own
  `GET /api/agency/state`; option (b) external upstream is a client scope/spend
  decision.
- SOP/consistency checker moves from document-shape to code-and-document agreement
  once pipeline ships.
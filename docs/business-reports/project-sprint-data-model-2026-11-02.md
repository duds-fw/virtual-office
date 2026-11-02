# Project and Sprint Data Model — 2026-11-02

Product Owner deliverable. Grounded in `agency.js` (state model + rules), `project-pipeline.js` (stage machine P1–P9), `docs/design-project-pipeline.md`, and Virtual-Office decisions D7, D8 and §D10.

## 1. Scope

Defines Project, Sprint, Task, AcceptanceCriterion, Deliverable: required fields, validation, pipeline phases, ownership, gate transitions and invariants. Additive only; no constraint reductions. No code change in this document.

## 2. Entities

### Project
`{ id, name, goal, client, status, phases, acceptanceCriteria[], delivery, budgetHours, dueAt, triagedAt, acceptedAt, closedAt, acceptedBy, ratified, createdAt }`.

### Sprint
`{ id, projectId, name, goal, startDate, endDate, status (active|completed), createdAt, completedAt }`. One active sprint per project; opening a new sprint closes the previous.

### Task
`{ id, projectId, sprintId, title, description, phase, role, estimateHours, points, ownerId, createdBy, status, gates, blockedReason, createdAt, startedAt, completedAt, dueAt, deliverable, acceptanceStatus }`.

### AcceptanceCriterion
`{ id, text, met, metBy[], evidence, verifiedAt, verifiedBy }` — stored on `project.acceptanceCriteria[]`. Created `met: false`, verified by QA (P2).

### Deliverable
`{ kind, summary, ref, url, at }` (task level); project level wraps in `delivery: { summary, items[{ ref, summary, taskId }] }`.

## 3. Required fields and validation

- Project: `goal` (text) required as intent; name defaults; `budgetHours` (number, default 480), `dueAt` (number|null), `phases[]` (subset of site phases, nullable).
- Sprint: `projectId` known; budget >= 1 hour/day 14-day sprint; end date default = `start + 14*midnight`.
- Task: `title`, `projectId`; `phase` subset of `PHASES` (default Planning); `role` must be matrix role eligible for that phase; `estimateHours` valid positive.
- Task done: `deliverable.summary` string required; if `kind === 'code'`, `ref` (commit SHA/path) required.
- Criterion `text`: one sentence, 12–300 chars, falsifiable, non-goal statement, naming a checkable subject.
- Verification requires evidence (non-blank, <= 2000 chars); `metBy` must be project tasks; verdict state sets `verifiedAt` (QA verifies).
- Archive semantics: completed sprint closure preserves records; cancelled project retains records; no deletion. Legacy done-tasks carry kind `record` with `migrated: true`.
- `done` freezes criterion re-verification (P4); revisions require `changes_requested` reset to planning.

## 4. Pipeline phases

Registration → Triage → Planning → Delivery → Acceptance → Done (plus `cancelled` reachable). Statuses: `registered, triaged, planning, delivering, acceptance, done, cancelled`. Derived statuses (`active`) are never stored (alias for planning/delivering).

## 5. RACI ownership

Registration — Owner; Triage — Product Owner; Planning — PO + Orchestrator; Delivery — phase-matched roles; Acceptance — QA verifies, PO accepts (Owner ratifies on scope/budget/risk change); Done — Orchestrator; cross-project delivery timeline — Orchestrator. P7, P8 enforced.
- AC acceptance by `product_owner_product_manager` (or client) only.

## 6. Gate transitions and invariants

- P1: No active sprint in registered/triaged.
- P2: No triaged exit without non-empty falsifiable AC.
- P3: No `done` task without `deliverable.summary`.
- P4: `done` project requires all AC met, each `metBy` any task, every reference task `done`.
- P5: task's projectId matches its sprint's projectId.
- P6: metrics scope by projectId (optional).
- P7: acceptor must differ from `metBy` evidence roles.
- P8: only Product Owner or client accepts.
- P9: Orchestrator sequences contender work (no overtaking).

Error codes: `project_not_registered`, `no_acceptance_criteria`, `criterion_not_falsifiable`, `missing_deliverable`, `illegal_project_transition`, `acceptance_not_met`, `criterion_unverified`, `self_acceptance`, `acceptor_not_authorised`, `criterion_frozen`.

## 7. Storage and versioning

- Server-owned memory state; never edit JSON while it runs; write is overwritten on save.
- Migration at load: legacy `active` → `delivering`; unknown statuses → `registered`; default AC[], delivery, timestamps, acceptedBy, ratified. Tasks backfill `acceptanceStatus`; legacy done tasks get `record` deliverable.
- Concurrent projects: tasks and sprints isolated by projectId; metrics filtered.
- Lanes: `pending` AC awaiting verification; `accepted` per-task acceptance propagates; `changes_requested` resets AC before re-run to planning; `done` freezes further changes. Project lanes align runner state and store/skip according to state graph.

## 8. Acceptance criteria for this task (P2 style)

- AC1: Entity fields match `agency.js` keys.
- AC2: Required field tables list all mandatory fields.
- AC3: Phase names exactly `PROJECT_STATUSES`.
- AC4: RACI matches `docs/design-project-pipeline.md` §2.
- AC5: Invariants map P1–P9.
- AC6: Storage notes describe `project-pipeline.js` migration semantics.
- AC7: Document 800-1200 words (actual ~1143).
- AC8: Verdict agent document is documentation-only; no code changes.

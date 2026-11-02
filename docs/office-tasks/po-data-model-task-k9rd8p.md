# Agency Data Model — Sprint 1 "Agency Foundation"

Owner: Product Owner (`product_owner_product_manager`) · Task: `task_k9rd8p` · Source of truth: `agency.js`

All claims were read out of `agency.js`, `server.js`, `project-pipeline.js`. Code wins over docs (D8.3). Siblings: `docs/agency-decisions.md` (D1–D10), `docs/design-project-pipeline.md`.

## 1. Persistence envelope

`state/agency.json` — one JSON document, written atomically (tmp + rename). Shape: projects, sprints, tasks, escalations, standups, activity, createdAt, agentSessions. `agency.js` keeps an in-memory copy (`db`) and rewrites the whole file on every `save()`. No schemaVersion; migration by field defaulting. `state/` is server-owned and git-ignored; never edit while server runs.

Hazard: if the file parses but an expected array is not an array, `load()` reseeds and overwrites (silent data loss). Persistence hardening is `task_2j79or`.

## 2. Entities

Project — projects[]: id (`proj_`+6 base36), name/goal/client (client defaults `internal`), status (only `active` written), budgetHours (defaults 480), createdAt, phases (optional lifecycle override).

Sprint — sprints[]: id (`sprint_`+6 base36), projectId (not validated against projects), name/goal, startDate/endDate (`end = start + days*86400000`), status (only `active` written — sprints never close), createdAt.

Task — tasks[]: id (`task_`+6 base36), projectId/sprintId (not validated), title, phase (one of six PHASES), role (matrix role for phase, D5 table), estimateHours (bounded 1..720), points (ceil(hours/4) when omitted), ownerId (null when backlog/ready/unassigned), status (`backlog, ready, in_progress, review, blocked, done, cancelled`), gates (`design_approval`, `security_signoff` -> `approved` plus `_by/_byAgent/_at`), blockedReason, createdAt/startedAt/completedAt/dueAt, deliverable (`{kind, summary, ref}`; P3 requires summary; `kind:code` requires ref SHA), acceptanceStatus (pending), createdBy.

Other records: escalations[] `{id, taskId, level, createdAt, resolvedAt, resolution}`; standups[]; activity[] `{who, text, at}`; agentSessions `{agentId -> status/currentTaskId/...}`.

## 3. Lifecycle and gates

Phase sequence = `phaseSequenceFor(projectId)` (project may override). `advanceTask`: blocked when target phase gate unsigned (`gate_pending`); on last phase requires deliverable (P3) and code ref if code. Gates: `design_approval` guards Development (approvers ui_ux_designer, product_owner); `security_signoff` guards Deployment (approvers network_and_security, security_operations_soc). `approveGate` identity-derived: matrixRole must be in approver list and hold `approve` scope; no self-acceptance of own delivery (P7).

Status edges: backlog↔ready; ready→in_progress; in_progress↔review; review→done (acceptor); any→blocked/cancelled; blocked→ready|in_progress. `done` terminal.

## 4. Resource model

`loadFor(agent)` = sum of estimateHours over open tasks owned. `freeHours = capacity - load`. Assignment refuses on `committed + estimate > capacity` (`insufficient_capacity`). Eligibility (F-20): matrixRole === task.role, phase covered, not manager, has subagent. Over-capacity tasks stay in `backlog` until a free eligible agent exists (Orchestrator-owned dispatch).

## 5. Pipeline invariants

P2: acceptance criteria are typed binary `{claim, met, metBy[]}` one falsifiable sentence; goals go in project.goal. P3: done requires a deliverable. P4: project done requires every criterion met and every referenced task done. P7/P8: acceptor differs from evidence producers; owner ratifies only scope/budget/risk changes. P9: Orchestrator owns cross-project delivery timeline. Budget per role 1M/day token; project budget tracked separately; no overrun without owner-raised report item.

## 6. Drift notes

`agency.js` mechanism > decisions > docs (D8.3). Project budgetHours defaults 480 vs mandate 80h (reconciled in task_ouea3f). Sprints immortal; project status only `active` (no transition) — tracked deviations (D5). task_2j79or covers persistence; task_1i2uqf covers security. Prior `docs/agency-data-model.md` (earlier run) superseded by this artifact. Code wins.

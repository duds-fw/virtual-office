# Data model: Projects, Sprints, Tasks (Virtual Office)

<!-- office:board-history-record -->

**Status:** draft spec (task_qmrv5c) · **Date:** 2026-12-11  
**Sources:** `agency.js`, `docs/design-project-pipeline.md`, `docs/agency-decisions.md` (D1–D7), `project-pipeline.js` (invariants referenced).

This document describes the current/target data model for the agency engine. It is descriptive of implemented fields where known and aligned to the pipeline design.

---

## 1) Entities

### 1.1 Project
Represents an engagement/client goal tracked through the pipeline.

**Key fields (observed/target):**
- `id` (string, required) — e.g. `proj_*`
- `name` (string, required)
- `goal` (string, optional/required by stage rules)
- `client` (string, optional)
- `status` (string, required). Pipeline target states (design): `registered | triaged | planning | delivering | acceptance | done | cancelled`. Engine may still use legacy `active` in some paths; treat `active` as derived/compat where noted.
- `budgetHours` (number, optional)
- `dueAt` (number|null, epoch ms)
- `createdAt` (number, epoch ms)
- `triagedAt`, `acceptedAt`, `closedAt` (number|null)
- `acceptedBy` (matrix role string|null) — e.g. `product_owner_product_manager` or `client` on ratification flows
- `ratified` (boolean)
- `acceptanceCriteria[]` (array, required before leaving triage per P2):  
  `{ id, text, met: boolean, metBy: string[], evidence?: string }` (typed binary checklist)
- `delivery` (object|null): `{ summary, items: [{ ref, summary, taskId }] }` assembled when entering acceptance (design)
- `handoff` / other metadata (optional; engine-defined)

**Invariants (selected):** P1 (no active sprint work patterns in early stages), P2 (criteria required/falsifiable to leave triage), P4 (done requires all criteria met + referenced tasks done), P8 (only PO/client accept in normal flow).

### 1.2 Sprint
Timeboxed container of tasks for a project (close-and-roll behavior per D4).

**Key fields:**
- `id` (string, required) — e.g. `sprint_*`
- `projectId` (string, required) — must match tasks’ project
- `name` (string, required)
- `goal` (string, optional)
- `startDate` (number, epoch ms)
- `endDate` (number, epoch ms)
- `status` (string) — e.g. `active`, `completed` (closed sprints retain tasks; see D4/P1b)
- `createdAt` (number)
- `completedAt` (number|null) when closed
- `closedReason` (string|null) when closed by project closure (P1b)

**Rules (D4/P1b):**
- Creating a sprint for a project that already has an active sprint: close-and-roll (close incumbent) or `409 duplicate_active_sprint` depending on path.
- A sprint never outlives its project: closing/cancelling project closes active sprint in same transition.
- `activeSprint()` returns only active sprints for the project context.

### 1.3 Task
Unit of work assigned to a role/agent, moving through phases with gates and review.

**Key fields (core):**
- `id` (string, required) — minted via `task-id` rules (e.g. `task_*`)
- `projectId` (string, required)
- `sprintId` (string|null) — set when planned; must be consistent with project (P5)
- `title` (string, required)
- `description` (string, optional)
- `phase` (string, required) — one of `PHASES`: Planning, Analysis, Design, Development, Review, Deployment, Operations
- `role` (matrix role string, required for staffing semantics) — derived via phase→role table rules (D5) unless explicitly set with constraints
- `estimateHours` (number, required in practice for planning)
- `points` (number, optional)
- `ownerId` (agent/roster id|null) — assigned agent; may be cleared on phase advance per D1
- `status` (string) — see lifecycle below
- `gates` (object) — gate approval markers, e.g. `{ design_approval: 'approved' }` when satisfied
- `blockedReason` (string|null), `blockedCause` (structured cause in design/D2 context: `capacity|gate|manual` where modeled)
- `createdAt`, `startedAt`, `completedAt` (numbers/null)
- `dueAt` (number|null)
- `deliverable` (object|null, required to complete meaningfully per P3):  
  `{ summary: string (required before done), kind: 'code'|'doc'|'decision'|'config'|'analysis', ref?: string, evidence?: string }`
- `acceptanceStatus` (`pending|accepted|changes_requested`) for review/acceptance flows
- `attachments[]` (optional) — evidence files managed by engine routes (names/kinds constrained)

**Status lifecycle (high level, from D3/B4 and code):**
- Typical forward flow includes `backlog` → `ready` → `in_progress` → `review` → (done via advance/accept rules).  
- `review` means work submitted awaiting acceptance; leaving `review` is constrained (acceptor/changes requested). Direct `done` from non-eligible states is refused in favor of `advance`/lane rules.  
- Gates: `Development` requires design approval; `Deployment` requires security sign-off (see `GATES` in `agency.js`).

---

## 2) Relationships
- **Project 1—N Sprint** (`sprint.projectId` → project).
- **Project 1—N Task** (`task.projectId` → project).
- **Sprint 1—N Task** (`task.sprintId` → sprint); consistency enforced (P5): task’s project must match sprint’s project.
- **Task → owner (Agent/Roster)** via `ownerId` (matrix role context via `role` / roster).
- **Task → Deliverables/Evidence** via `deliverable`, attachments, and acceptance checklist linkage (`acceptanceCriteria[].metBy` references task ids).

---

## 3) Key invariants (summary)
- **P1/P1b:** sprint/project lifecycle coupling; no work left on closed project/sprint inappropriately.
- **P2:** triage exit requires non-empty falsifiable acceptance criteria.
- **P3:** task cannot be done without `deliverable.summary` (and code deliverables have additional repo/commit rules per repo standards).
- **P4:** project done requires all criteria met, metBy set, and referenced tasks done.
- **P5:** `task.projectId === sprint.projectId` when sprint set.
- **P6:** metrics should be project-scoped where applicable.
- **P7:** deliverer cannot accept their own delivery.
- **P8:** only PO or client may accept project (ratification rules apply).
- **P9:** Orchestrator sequences cross-project contention for shared capacity.

---

## 4) Example JSON snippets

### 4.1 Project (illustrative)
```json
{
  "id": "proj_office_build",
  "name": "Build the Virtual Office",
  "goal": "Ship agency pipeline end-to-end",
  "client": "internal",
  "status": "delivering",
  "budgetHours": 480,
  "dueAt": null,
  "createdAt": 1796986416295,
  "triagedAt": 1796987000000,
  "acceptedAt": null,
  "closedAt": null,
  "acceptedBy": null,
  "ratified": false,
  "acceptanceCriteria": [
    {
      "id": "ac1",
      "text": "Pipeline stages enforced in API",
      "met": false,
      "metBy": [],
      "evidence": ""
    }
  ],
  "delivery": null
}
``` 

### 4.2 Sprint (illustrative)
```json
{
  "id": "sprint_1",
  "projectId": "proj_office_build",
  "name": "Sprint 1 — Agency Foundation",
  "goal": "Core model + gates",
  "startDate": 1796986416295,
  "endDate": 1798196016295,
  "status": "active",
  "createdAt": 1796986416295,
  "completedAt": null,
  "closedReason": null
}
``` 

### 4.3 Task (illustrative)
```json
{
  "id": "task_qmrv5c",
  "projectId": "proj_office_build",
  "sprintId": "sprint_1",
  "title": "Define project & sprint data model",
  "description": "Document entities and invariants.",
  "phase": "Planning",
  "role": "product_owner_product_manager",
  "estimateHours": 8,
  "points": 2,
  "ownerId": "po",
  "status": "ready",
  "gates": {},
  "blockedReason": null,
  "blockedCause": null,
  "createdAt": 1796986416296,
  "startedAt": null,
  "completedAt": null,
  "dueAt": 1798196016295,
  "deliverable": null,
  "acceptanceStatus": "pending",
  "attachments": []
}
``` 

---

## 5) Open questions
- Confirm whether legacy `status: "active"` on projects is still emitted anywhere or fully replaced by pipeline statuses in all API responses.
- Confirm canonical field names for blocked structure (`blockedCause`) across `agency.js` and docs (some docs say “structured blockedCause”; implementation may vary).
- Confirm attachment schema constraints (max count/kinds) match `ATTACHMENT_*` constants in code.
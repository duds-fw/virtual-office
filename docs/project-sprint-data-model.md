# Project, Sprint, Task — data model (practical)

**Scope:** the office’s board data as implemented in `agency.js` (and shaped by `docs/design-project-pipeline.md`, owner decisions in `docs/agency-decisions.md` D7/D10). This is a working reference for engineers/agents changing the model or API.

**Source of truth at runtime:** in-memory state owned by `agency.js`, persisted to `state/agency.json` (server owns the file while running; do not hand-edit under a live server).

---

## Entities

### Project (`projects[]`)

Represents a unit of work tracked through the pipeline.

**Key fields (current implementation):**

- `id` (string): e.g. `proj_…`
- `name`, `goal`, `client` (string)
- `status` (string): pipeline state (see Lifecycle). Current code uses: `registered`, `triaged`, `planning`, `delivering`, `acceptance`, `done`, `cancelled` (plus legacy migration may map older `active` → `delivering` in practice; treat `active` as a **derived alias** for `planning|delivering` in APIs/UI language).
- `acceptanceCriteria` (array): typed checklist items `{ id, text, met, metBy[], evidence, ... }` (normalized/validated by pipeline rules). Required before leaving `triaged` (P2).
- `delivery` (object|null): `{ summary, items[] }` written on entering `acceptance` (per design).
- `budgetHours` (number), `dueAt` (number|null)
- `triagedAt`, `acceptedAt`, `closedAt` (number|null)
- `acceptedBy` (matrixRole|null), `ratified` (boolean)
- `createdAt` (number, epoch ms)
- `handoff` (object|null): interoffice handoff record (bridge) when handed to a partner (e.g. `{ to, state, ... }`); absent for work delivered locally.

**Notes:**
- Registration creates projects in `registered` (no active sprint). Closing a project (`done`/`cancelled`) closes its active sprints in the same transition.

### Sprint (`sprints[]`)

A timeboxed container of tasks for a project.

**Key fields (current implementation):**

- `id` (string): e.g. `sprint_…`
- `projectId` (string): owning project (must exist)
- `name`, `goal` (string)
- `startDate`, `endDate`, `createdAt`, `completedAt` (number|null)
- `status` (string): `active` or `completed` (engine enforces “one active sprint per project” by closing prior active sprint when a new sprint is opened).
- `closedReason` (string|null, optional): set when closed by transition/close operations.

**Notes:**
- A sprint never outlives its project: moving a project to `done`/`cancelled` closes active sprints and records `closedReason` (e.g. project reached terminal state).
- `activeSprint(projectId)` returns only a sprint with `status === 'active'` (closed projects yield no active sprint).

### Task (`tasks[]`)

The unit of execution assigned to a role/agent within a project (and usually a sprint).

**Key fields (current implementation):**

- `id` (string): derived/minted by `mintTaskId(...)` (deterministic-ish from project name/title/phase/role context in practice); must be unique in state.
- `projectId` (string, required), `sprintId` (string|null): sprint must belong to the same project if provided.
- `title`, `description` (string; `description` trimmed if provided)
- `phase` (string, one of `PHASES`), `role` (matrix role string)
- `estimateHours` (number, validated range), `points` (number, derived from hours)
- `ownerId` (agent id|null), `createdBy` (string|null)
- `status` (string, from `STATUSES`)
- `gates` (object): gate approvals keyed by gate id (e.g. design/security sign-off state)
- `blockedReason` (string|null), `decisionId` (string|null)
- `createdAt`, `startedAt`, `completedAt`, `dueAt` (numbers/nulls)
- `deliverable` (object|null): required before `done` (P3). For `kind === 'code'`, `ref` must carry a commit SHA and must resolve via `resolveRef(...)`.
- `acceptanceStatus` (string): e.g. `pending|accepted|changes_requested` (per task acceptance flow)
- `attachments` (array): attachment records (files served via authenticated routes)
- `trelloCardId`, `trelloBoardId`, `slackChannel` (strings/nulls, optional integrations)

**Notes:**
- Task creation defaults phase to `Planning` if invalid; role defaults via phase→role rules unless explicitly provided and eligible.
- Tasks may be created without a sprint in some flows? Current `createTask` sets `sprintId` from provided sprint or `activeSprint(p)` (may be null). `sprint_project_mismatch` is enforced when a sprintId is supplied.

---

## Relationships

- `Project (1) — (N) Sprint` via `Sprint.projectId`.
- `Project (1) — (N) Task` via `Task.projectId`.
- `Sprint (1) — (N) Task` via `Task.sprintId` (optional but common). When set, `Task.sprintId` must reference a sprint whose `projectId` equals `Task.projectId` (enforced).
- `Task.ownerId` → `ROSTER` agent id (optional). Eligibility is constrained by role/phase and staffing rules (managers/subagents rules apply).
- `Task.gates` is keyed by gate ids defined by `GATES` (e.g. `design_approval`, `security_signoff`); advancing into gated phases may require approval.
- `Project.acceptanceCriteria[].metBy[]` references task ids (used for acceptance evidence).
- Handoff: `Project.handoff` links a project to an interoffice partner flow (separate from sprint/task ownership).

---

## Lifecycle states (relevant to data model)

### Project statuses (pipeline)
Legal set (stored): `registered`, `triaged`, `planning`, `delivering`, `acceptance`, `done`, `cancelled`.

- `registered`: created; cannot have an active sprint (P1).
- `triaged`: scoped (goal/budget/deadline/checklist expectations apply); still no active sprint until planning rules allow.
- `planning`: planning/sprint setup stage (active work not the same as “delivering” in all contexts).
- `delivering`: work in flight (seed/default narrative uses this for active delivery).
- `acceptance`: delivered, awaiting verification/acceptance flow.
- `done` (terminal): accepted/closed with timestamps set in transitions.
- `cancelled` (terminal): closed without completion.

**Derived:** `active` is treated as derived/alias for `planning|delivering` in some read paths; do not rely on storing `active` as the canonical status.

Key transition constraints (enforced by pipeline logic): leaving `triaged` requires non-empty, falsifiable `acceptanceCriteria` (P2). Reaching `done` requires acceptance conditions satisfied per design (P4/P7/P8 context). Moving to `done`/`cancelled` closes active sprints.

### Sprint statuses
- `active`: current sprint for the project (at most one active per project by engine behavior).
- `completed`: closed (explicit close, superseded by new sprint, or closed when project ends).

### Task statuses (`STATUSES`)
`backlog`, `ready`, `in_progress`, `review`, `blocked`, `done`, `cancelled`.

Highlights:
- `review` is an open/working-adjacent state awaiting acceptance decision (not “done”).
- `done`/`cancelled` are terminal-ish in practice; `done` requires `deliverable.summary` (P3) and, for code deliverables, a resolvable commit ref in `deliverable.ref` (plus ref resolution rules).
- Gated phase advancement can set `blocked` with `blockedReason` (e.g. awaiting approval). Token-budget exhaustion can also block assignment flows.

---

## Storage and validation constraints (practical)

- **Persistence:** `state/agency.json` via `agency.js` load/save with merge-on-write behavior to reduce clobbering concurrent edits; the running server is the writer of record in normal operation.
- **Projects:**
  - `createProject` starts at `registered`; `handoff.to` must be in allowed set if provided.
  - `transitionProject` enforces legal transitions and invariants (see `project-pipeline.js` + reasons like `illegal_project_transition`, `no_acceptance_criteria`, etc.).
  - Checklist writes: `setAcceptanceCriteria` replaces; `writeAcceptanceCriteria` enforces acceptor authorization and merge/replace semantics (merges by default when verified criteria exist unless explicitly overridden).
  - `verifyCriterion` requires caller, evidence rules when marking met, frozen-after-done behavior, and restricts `metBy` to this project’s tasks.
- **Sprints:**
  - `createSprint` requires known `projectId`; refuses if project is `registered|triaged|done|cancelled` (P1/closure rules). Creating a new active sprint closes any existing active sprint for that project.
  - `closeSprint` only allowed on `active` sprint; records `completedAt` and optional `closedReason`.
- **Tasks:**
  - `createTask` validates `phase` (defaults to `Planning`), validates/derives `role` (must be eligible for phase if given), enforces sprint belongs to project (`sprint_project_mismatch`), validates `estimateHours` via `validEstimate` (range `MIN_ESTIMATE_HOURS..MAX_ESTIMATE_HOURS`), mints unique `id`, sets defaults (`status='backlog'`, `gates={}`, arrays/fields initialized).
  - `assignTask` checks role token budget, agent eligibility (`agentEligibleForTask`), capacity (`capacityHours` vs committed open-task hours), may set `blocked` with reason on insufficient capacity or budget exhaustion; on success sets owner/session hints and moves from `backlog` → `ready` when appropriate.
  - `advanceTask` requires authenticated caller context in practice; enforces gate approval for next phase (blocks if pending), enforces deliverable presence/ref rules when completing (`done`), and otherwise advances phase/role with resets.
  - Status transitions follow a controlled transition table (see `STATUS_TRANSITIONS` / `checkStatusTransition`) rather than arbitrary writes.
- **IDs and refs:**
  - Task IDs minted via `mintTaskId` (stable derivation intent) with collision avoidance against existing IDs.
  - Deliverable refs validated by `resolveRef` for completion rules (especially code commits).
- **General:**
  - Prefer API transitions over direct file edits. Activity is logged via `logActivity`/journal paths in code. 
- **Operational note:** multiple processes may write; merges aim to preserve concurrent changes, but avoid manual edits while the server is live.

---

## Minimal field cheat sheet (quick glance)

- **Project:** `id, name, goal, client, status, acceptanceCriteria[], delivery|null, budgetHours, dueAt, triagedAt/acceptedAt/closedAt, acceptedBy, ratified, createdAt, handoff|null`
- **Sprint:** `id, projectId, name, goal, startDate, endDate, status(active|completed), createdAt, completedAt|null, closedReason|null`
- **Task:** `id, projectId, sprintId|null, title, description?, phase, role, estimateHours, points, ownerId|null, createdBy|null, status, gates{}, blockedReason|null, decisionId|null, createdAt, startedAt|null, completedAt|null, dueAt|null, deliverable|null, acceptanceStatus, attachments[], trelloCardId/trelloBoardId/slackChannel|null`
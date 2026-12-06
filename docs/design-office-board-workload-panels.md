# Design: Office Board & Workload Panels

**Status:** design notes (for implementation/alignment)  
**Scope:** Console UI panels in the FOUNDRY web app (client-only rendering) for operational visibility of work and staffing.  
**Audience:** frontend/design + engineering implementing or refining the Organization surface.

## Context

- The console is the owner-facing FOUNDRY web app served from `public/` (`index.html`, `app.js`, `app.css`, `model.js`). There is no build step; plain HTML/CSS/JS.
- These panels surface **engine truth** from the agency/office model (no invented numbers). When the office is offline or payloads are malformed, panels show explicit fallback states (OFFLINE/unavailable/empty), matching existing rules in the app.
- This doc covers two primary panels called out by the task (**Office Board**, **Workload & Resources**) plus the closely related **Escalations** panel that appears alongside them in the Organization view (same data flow; included for layout coherence).

## Layout

### Where they appear

- **Primary screen:** Organization (`screenOrganization()` in `app.js`). Route/title context comes from `ROUTE_TITLES.organization` (“Organization — The people, the roles and the work”).
- **Vertical order (desktop and mobile stack):**
  1. **Office Board** (full-width panel)
  2. **Workload & Resources** (full-width panel)
  3. Two-column grid (`fd-grid fd-grid-two`): left = **Leadership**, right = **Escalations**
  4. Orchestrator section, then optional Standup section (when present)

### Responsive behavior (from CSS)

- **Desktop:** panels are wide; the two-column block becomes single column under ~1180px in general grid rules; Organization content uses the shared container (`.fd-content`).
- **Tablet/narrow (~≤900px):** layout stacks; grids collapse toward single column; touch targets remain button/row affordances (no hover-only critical actions).
- **Mobile:** bottom tab bar applies; panels remain stacked. Board rows and workload rows wrap naturally; long text is truncated in key places (see Components).

### Visual language (tokens/classes)

- Panels use `.fd-panel`, `.fd-panel-head`, `.fd-panel-body`, borders/blur per FOUNDRY skin (`app.css`).  
- Status/phase use existing pill and phase classes (`.fd-pillbadge`, `.fd-board-phase.is-*`, tone classes via `statusToneClass`).  
- Accessibility: headings use stable IDs where set (e.g. `fdBoardTitle`, `fdWorkloadTitle`, `fdEscalationsTitle`) for `aria-labelledby`.

## Components

### 1) Office Board (`renderBoard`)

**Purpose:** Show all **open** tasks ordered for operational triage (engine status groups), with key metadata and blockers/gates visible at a glance.

**Structure:**
- **Header:** icon + “Office Board”; count badge = number of open tasks.
- **Body states:**
  - No model yet: loading/empty message (“The office has not answered yet.”) with `aria-busy`.
  - Malformed board tasks (`state.board.tasks` not an array): error note “Office board unavailable — agency payload malformed.”
- **Meta line (when model available):** project name (from metrics/project, trimmed) + active sprint name + days left, or “No active sprint”; plus “X in flight”, “Y blocked” (computed from model status groups).
- **Open task list:** container `.fd-board` of rows `.fd-row.fd-board-row`. Each row includes:
  - Phase chip: `.fd-board-phase.is-<phase-slug>` (phase normalized to lowercase slug).
  - Main column: task title (trimmed to ~64 chars, full title in `title` attribute), facts line: `status · estimate · points · owner` (owner resolved via `agentById`, else “unassigned”), optional blocked reason line when blocked.
  - Chips (right side, as applicable): gate warning when a phase gate exists and not approved (`shield` + gate label); due date pill; acceptance badges (`accepted` / `changes requested`); deliverable indicator (check pill) when present; if blocked and an open escalation matches task, age chip like “X blocked”.
  - Status pill at far right using engine `statusTones` mapped to FOUNDRY tone classes.
- **Closed tasks (optional section):** if any closed tasks exist, a toggle button “Closed tasks (N)” expands/collapses a list of closed rows (simpler layout: phase, title, status pill). Uses `data-board-toggle` / `data-board-closed` hooks for behavior.

**Sorting (open):** by engine-defined board status rank (working → ready → review → blocked → others), then by `createdAt` ascending.

### 2) Workload & Resources (`renderWorkload`)

**Purpose:** Show **non-manager** agents grouped by department with load vs capacity, token-health dot, and current assignment context.

**Structure:**
- **Header:** icon + “Workload & Resources”; count = number of people shown (managers excluded).
- **Body states:**
  - No model: loading message.
  - `state.board.roster` present but not an array: note “Workload unavailable — agency payload malformed.”
- **Summary line:** total load/capacity hours and percent, plus “N over capacity” or “none over capacity”.
- **List:** `.fd-wl`, grouped by department in `vocab.departments` order, unknown/empty department sorted last then alpha; within group sorted by utilization (desc), then name.
- **Row (`.fd-row.fd-wl-row`):** category agent icon, name + title/matrix role + status, load block (meter + “X h of Y h (pct%)” or “— capacity n/a”), token dot (`.fd-wl-token`) colored by token state (green/amber/red) with tooltip `tokenToday / tokenCapacity`, right side “now: …” (trimmed current task) or “no task”.

**Notes:** Totals and rows reflect the rendered set (workers only). Capacity/token fields come from model/board-derived agent records.

### 3) Escalations (`renderEscalations`)

**Purpose:** Read-only view of open escalations (with level, owner, age) and resolved history.

**Structure:**
- **Header:** “Escalations” with count of open items.
- **Open:** list rows with alert icon, task title/reason, level pill (L1–L3 styling by severity), owner, age (`ageLabel`). Empty state: “Nothing is escalated.”
- **Resolved:** subsection “Resolved (N)” listing resolved entries (title, resolution or “—”, owner, resolved age). No actions in UI (display only).

## Data Needs

All data is consumed via the existing console data path (no direct file reads from UI): `apiFetch` + model build in `app.js`/`model.js`. Key sources:

- **Live/board snapshot:** `GET /api/opencode/live` (with board revision handling) providing `agency` (board) and `boardRev`. Board supplies tasks, roster context, escalations, metrics (project/sprint), standup, etc., as used by `buildModel`.
- **Vocabulary:** `GET /api/agency/vocabulary` — statuses/groups, tones, phases/gates, departments, project/stage vocab (drives ordering, labels, gate display, grouping).
- **Capacity (optional enrichment):** `GET /api/agency/capacity` — merged into state/model where applicable (workload/token details depend on fields present in model/board after sync).
- **Activity/log:** used elsewhere; Escalations and Board may reference escalation records from board/model (`openEscalations`, `escalations`).

**Conceptual fields (non-exhaustive):**
- **Tasks (open/closed sets via model):** `id`, `title`, `phase`, `status`, `createdAt`, `ownerId`, `estimateHours`, `points`, `dueAt`, `acceptanceStatus`, `deliverable`, `blockedReason`, gates map, escalation linkage via `taskId` for blocked cases.
- **Agents/workers (model):** `manager`, `department`, `name`, `title`/`matrixRole`, `category`, `status`, `loadHours`, `capacityHours`, `tokenToday`, `tokenCapacity`, `tokenExhausted`, `tokenUtilization`, `currentTask`.
- **Escalations:** `taskId`, `taskTitle`, `reason`, `level`, `owner`, `blockedSince`, `resolvedAt`, `resolution`.
- **Metrics context:** current project/sprint (`name`, `goal`, `daysRemaining`) for Board meta line.

## Interactions

- **Board:**
  - Read-only task rows (no inline status edits described here); click behavior is not specified in the shown rendering beyond standard affordances (rows are divs in current implementation). Future interaction (if added) should preserve engine-authoritative transitions server-side.
  - **Closed tasks toggle:** button expands/collapses the closed list (`aria-expanded` toggled by existing UI logic where wired).
- **Workload & Resources:** read-only display; token dot shows tooltip with usage summary (`title`). No drag/drop or reassignment in this panel’s current design.
- **Escalations:** read-only; no resolve/create controls in the panel (resolution is an engine/operational action elsewhere).
- **Global/related:** stale data indicator appears when last sync is older than threshold (“last updated Xs ago”). Offline/locked states are communicated by banners and panel fallbacks per app rules.
- **Filtering:** the Organization screen does not define separate Board/Workload filters in the reviewed code; search/filter controls shown in other screens (Projects/Agents) are distinct. Any future filters (by phase, department, owner) should be additive and keep defaults = full operational view.

## States to cover (design checklist)

- Loading (no model / fetch in flight): empty/loading copy with appropriate busy semantics where used.
- Empty: “No open tasks…” (Board), “No agents registered.” (Workload), “Nothing is escalated.” / empty resolved list (Escalations).
- Malformed payload: explicit unavailable notes (do not infer from partial data).
- Stale: warning note when sync age exceeds threshold.
- Offline/simulation/locked: handled by page-level banners; panels still follow “no invented numbers” rule.

## Acceptance notes

- **Placement/render:** Organization screen (`#/organization`, `screenOrganization()`) renders Office Board, then Workload & Resources, then Escalations (plus existing Leadership/Orchestrator/Standup context) from the same model/poll; no new fetch or dependency.
- **Board:** shows open tasks only by default, sorted by engine status rank (working → ready → review → blocked → others) then `createdAt` asc; each row shows phase, title, status/estimate/points/owner facts, gate warning when unapproved, due/acceptance/deliverable chips as applicable, blocked reason + blocked-age when escalated; closed-tasks toggle reveals closed rows with count.
- **Workload:** shows non-manager roster rows grouped by `state.vocab.departments` order (unknown last), sorted by utilization desc then name; each row shows name/title/status, load-vs-capacity bar + hours/% (or “capacity n/a”), token-health dot with tooltip, and current task/“no task”; summary shows total load/capacity/% and over-capacity count.
- **Data truth:** all values come from existing live/model sources (`/api/opencode/live` → agency board, vocab, optional capacity merge); no invented numbers; gate/phase/status labels follow engine vocab.
- **States:** loading (`aria-busy`/empty copy) when no model; explicit unavailable note when board tasks or roster payload is malformed; empty states for no open tasks / no agents / no escalations; stale-data note shown when sync is old. Panels remain read-only (no status/gate/assignment mutations).

## Out of scope (for this note)

- Exact API route implementation details beyond the listed endpoints.
- Orchestrator form submission behavior and standup rendering beyond placement context.
- Visual redesign of FOUNDRY tokens (use existing `app.css` system).
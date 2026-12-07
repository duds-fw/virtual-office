# Design: Office Board & Workload Panels

**Status:** finished design (implementable)  
**Scope:** Console UI for the Organization screen — Office Board + Workload & Resources (Escalations co-located for layout). Client-only rendering, no new fetch.

## 1. Purpose & scope

- **Office Board** (`renderBoard`): every open task, ordered by engine status groups, with phase, owner, estimate, gates/blockers visible; closed tasks collapsible.
- **Workload & Resources** (`renderWorkload`): non-manager roster rows with load vs capacity, token health, current assignment.
- **Escalations** (`renderEscalations`): read-only open + resolved escalations, co-located in the same screen.
- Read-only panels: no inline status/gate/assignment mutation; engine remains authoritative for transitions.

## 2. Information architecture

UI reads one live poll `GET /api/opencode/live` → `data.agency` (same payload as `GET /api/agency/state`) held as `state.board`, plus `GET /api/agency/vocabulary`. No direct `/api/agency/state` or `/api/agency/workload` call from the browser.

- `/api/agency/state` top-level keys feeding panels: `phases`, `gates`, `escalationPath`, `projects`, `sprints`, `tasks`, `roster`, `escalations`, `activity`, `metrics`, `standup`.
- `/api/agency/workload` returns `{ roster: [...] }`; identical roster to `state.roster`. Per-role fields: `id`, `name`, `title`, `matrixRole`, `manager`, `department`, `phases`, `capacityHours`, `loadHours`, `freeHours`, `utilization`, `tokenToday`, `tokenCapacity`, `tokenUtilization`, `tokenExhausted`, `tokenDay`, `tokenStale`, `status`, `activeTaskId`, `activeTaskTitle`, `sessionStatus`, `sessionId`.
- Board fields from `state.tasks[]`: `id`, `title`, `projectId`, `phase`, `role`, `estimateHours`, `points`, `ownerId`, `status`, `gates`, `blockedReason`, `dueAt`, `acceptanceStatus`, `deliverable`, `createdAt`. Gate labels from `state.gates` (phase-scoped) and `state.vocabulary`.
- Board meta from `metrics.project` (`id`, `name`, `status`) and `metrics.currentSprint` (`name`, `daysRemaining`). Escalations matched by `escalations[].taskId` with `level`, `owner`, `blockedSince`, `resolvedAt`, `resolution`.
- Workload grouping/order from `vocabulary.departments`; status tones from `vocabulary.taskStatusTones`; status groups (`open/working/closed/blocked/review/ready`) drive filtering/sorting.

## 3. Board panel design

- **Placement:** full-width, first in Organization screen.
- **Lanes (single ordered list, not kanban):** working (in flight) → ready → review → blocked → others, then `createdAt` asc. Closed (`done`/`cancelled`) collapsed.
- **Card row (`.fd-row.fd-board-row`):** phase chip `.fd-board-phase.is-<phase-slug>`; title (trimmed 64, full in `title`); facts line `status · estimate · points · owner` (owner via `agentById`, else `unassigned`); blocked reason line (danger) when blocked.
- **Chips:** gate warning (shield + label) when phase gate exists and `gates[gate.id] !== 'approved'`; due-date pill; acceptance (`accepted`/`changes requested`); deliverable check pill; blocked-age chip when an open escalation matches the task.
- **Status pill** far right using `statusTones` → FOUNDRY tone classes.
- **Closed section:** toggle `Closed tasks (N)` with `data-board-toggle` / `data-board-closed`, `aria-expanded`; rows show phase + title + status pill.
- **States:** loading (no model, `aria-busy`); malformed (`tasks` not array → unavailable note); empty (`No open tasks on the board.`); stale note when sync > 21s.
- **Interactions:** rows are read-only; closed toggle is the only control. Any future status/gate/advance action must call engine endpoints (`POST /api/agency/task/:id/status`, `/advance`, `/approve`) and surface `gate_pending`/`not_authorised` errors; never bypass or locally flip a gate.

## 4. Workload panel design

- **Placement:** full-width, second in Organization screen.
- **Rows (`.fd-row.fd-wl-row`):** for `manager === false` agents only; grouped by department in `vocabulary.departments` order (unknown last, then alpha); within group by utilization desc then name.
- **Row content:** agent icon (category); name; title/matrixRole + status; load block meter + `X h of Y h (pct%)` or `— capacity n/a`; token dot `.fd-wl-token` colored green/amber/red with tooltip `tokenToday / tokenCapacity`; `now: <task>` or `no task`.
- **Summary line:** total worker load/capacity hours and percent; `N over capacity` or `none over capacity`.
- **Mapping to workload API:** all hour/token figures come from roster fields above; `loadHours`/`freeHours`/`utilization` may be joined from `state.roster` (engine is source of truth for hours).
- **States:** loading (no model, `aria-busy`); malformed roster (not array → unavailable note); empty (`No agents registered.`); stale note.

## 5. Layout & visual hierarchy

- Organization screen order: Board → Workload → two-column grid (Leadership, Escalations) → Orchestrator → optional Standup.
- Panels are full-width cards (`.fd-panel`) with `.fd-panel-head` (h2 + `.fd-count`) and `.fd-panel-body`; grids collapse to one column on narrow widths; panels stack on mobile.
- Existing classes reused: `.fd-row`, `.fd-row-main`, `.fd-row-title`, `.fd-row-sub`, `.fd-pillbadge`, `.fd-meter`, `.fd-empty`, `.fd-note`, `.fd-board*`, `.fd-wl*`, `.fd-esc*`. No new dependencies.

## 6. Accessibility & UX states

- Semantic `<section>` per panel with `aria-labelledby` pointing at stable h2 IDs (`fdBoardTitle`, `fdWorkloadTitle`, `fdEscalationsTitle`).
- Loading uses `aria-busy="true"`; empty/error copy is visible text, not color-only.
- Status conveyed by text pill + tone class; token health has tooltip; blocked reason text shown, not just red color.
- Closed-tasks toggle is a real `<button>` with `aria-expanded`, keyboard reachable, `:focus-visible` outline.
- Truncation keeps full text in `title` attributes; rows use `min-width:0` for wrapping.
- Contrast follows FOUNDRY tokens; no hover-only critical actions.

## 7. Acceptance / verification

Done means: Organization screen renders Board then Workload from the existing live model; open tasks sorted by engine status rank then `createdAt`; card content and chips as specified; closed toggle works; workload rows grouped/sorted with meter, token dot tooltip, current task; loading/malformed/empty/stale states present; no new fetch/dependency; panels read-only.

Verification must be performed in a real browser via playwright MCP; run the sweep `node /home/opencode/virtual-office/tools/ui_verify.js`. Do not hand-roll HTTP assertions for UI behavior. Report which states (loading, empty, error, populated) and widths were actually exercised and which were not.

Assumptions: console continues to consume `/api/opencode/live` (not direct state/workload routes); engine remains source of truth for gates/statuses.
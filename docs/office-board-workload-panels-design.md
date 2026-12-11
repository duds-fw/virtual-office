# Office Board & Workload Panels — Design Spec

<!-- office:board-history-record -->

**Task:** `task_an7ckq` (Design office board & workload panels)  
**Phase:** Design  
**Date:** 2026-12-10  
**Status:** Draft (grounded in current console implementation)

## 1. Purpose and scope

Two panels give the operator a live view of the office without reading raw state:

- **Office Board** — what work exists, where it sits in the pipeline, and what is blocked. It answers "what is happening now?" at task granularity.
- **Workload & Resources** — who is carrying the work, how much capacity is committed, and whether any role is overbooked. It answers "who can take the next thing?"

Both panels are read-only views over the agency board payload (`/api/agency/state`, consumed via `apiFetch` and normalized by `buildModel()` in `public/model.js`). The Workload panel also reflects token state that the same model exposes; no separate `/api/agency/workload` fetch is required by the current UI (the endpoint exists for API consumers).

Out of scope: editing tasks inline, drag-and-drop reassignment, creating tasks from the board, or a separate workload API fetch in the browser.

## 2. Board panel

### 2.1 Layout

- Panel shell: `.fd-panel` with header (`#fdBoardTitle`, list icon, open-task count badge) and body.
- Meta line (row-sub): project name (title = goal) · sprint name + days left (or "No active sprint") · `N in flight` · `N blocked`.
- Main list: `.fd-board` containing one `.fd-row.fd-board-row` per open task.
- Closed block (collapsed by default): a toggle button `Closed tasks (N)` (`data-board-toggle`, `aria-expanded="false"`) revealing `.fd-board-closed-list[hidden]` with compact closed rows.
- Stale note: when last poll age > 21s, show `fd-note is-warn` "last updated Ns ago".

### 2.2 Columns / grouping

The board is a single ordered list (not kanban columns) grouped by work state through sort order:

1. in-flight / working status (`m.workingStatus`, e.g. `in_progress`)
2. ready
3. review
4. blocked
5. remaining open statuses

Within the same rank, tasks sort by `createdAt` ascending (oldest first). Closed tasks (`m.closedStatuses`) are excluded from the main list and shown in the collapsed closed block.

### 2.3 Task card (row) fields

Each row renders, in order:

| Field | Source | Rendering |
|---|---|---|
| Phase chip | `task.phase` | `.fd-board-phase.is-<phaseClass>`; shows phase name or `—` |
| Title | `task.title` | `.fd-row-title`, truncated to 64 chars, full title in `title` attr |
| Facts line | `status`, `estimateHours`, `points`, `ownerId` | `status · Xh · Xpt · ownerName` (owner resolved via `m.agentById`; falls back to `unassigned`) |
| Blocked reason | `task.blockedReason` | second `.fd-row-sub.is-danger` only when task is blocked and reason exists (truncated 72 chars) |
| Gate chip | `gateForPhase(task.phase)` + `task.gates[gate.id]` | shield + gate label when phase has a gate and it is not `approved` |
| Due date | `task.dueAt` | muted pill `dateLabel(dueAt)` when present |
| Acceptance | `task.acceptanceStatus` | `accepted` (ok) or `changes requested` (danger) pill when set |
| Deliverable | `task.deliverable` | cyan check pill when present |
| Blocked age | matching open escalation (`m.openEscalations` by `taskId`) | `ageLabel(blockedSince) blocked` when task is blocked and escalation exists |
| Status pill | `task.status` | `.fd-pillbadge` toned by `m.statusTones[status]` via `statusToneClass` |

### 2.4 Interactions

- **Closed toggle:** click `[data-board-toggle]` toggles `aria-expanded` and the `hidden` attribute on `[data-board-closed]`. No navigation.
- **Current implementation is view-only:** rows are not links and there is no inline status-change control. (A future iteration may open a task detail drawer; not in this spec.)
- Polling/refresh is owned by the app shell; the panel re-renders from model state.

### 2.5 Empty / loading / error states

- Model null (no answer yet): "The office has not answered yet." + `aria-busy="true"`.
- `state.board.tasks` not an array (malformed payload): bad note "Office board unavailable — agency payload malformed."
- No open tasks: "No open tasks on the board." (closed block may still render if done tasks exist).

## 3. Workload panel

### 3.1 Layout

- Panel shell: `.fd-panel` with header (`#fdWorkloadTitle`, users icon, people count badge) and body.
- Summary line: `X h of Y h (Z%) · none over capacity` or `N over capacity` (`.fd-wl-over`).
- Body: `.fd-wl` grouped by department. Each group renders a `.fd-wl-dept` label then sorted agent rows.
- Stale note: same rule as board (>21s).

### 3.2 Per-role row

Each row (`.fd-row.fd-wl-row`) shows:

| Field | Source | Rendering |
|---|---|---|
| Agent icon | `categoryIcon(a.category)`, accent `agentAccent(a)` | `.fd-agent-icon` |
| Name | `a.name` | `.fd-row-title` |
| Role + status | `a.title || a.matrixRole`, `a.status` | `.fd-row-sub` |
| Load meter | `a.loadHours`, `a.capacityHours` | `.fd-meter` with width = `pct(load/cap)` and tone from `capacityTone(load, cap)`; text `X h of Y h (Z%)`; if no capacity, `— capacity n/a` |
| Token indicator | `a.tokenToday`, `a.tokenCapacity`, `a.tokenUtilization`, `a.tokenExhausted` | `.fd-wl-token` dot (green/amber >=80%/red exhausted), `title` shows `today / capacity` |
| Current task | `a.currentTask` | `now: <task>` truncated to 40 chars, or `no task` |

### 3.3 Grouping and ordering

- Scope: `m.agents` where `manager === false` (leaders are shown in the separate Leadership panel).
- Group by `a.department` (empty -> rendered as "Unassigned").
- Department order follows `state.vocab.departments` when present; unknown departments after known ones, alphabetical fallback.
- Within a department: sort by utilization descending (`load/cap`, 0 when no capacity), then name ascending.

### 3.4 Over-capacity signal

- A role is over capacity when `loadHours > capacityHours`.
- Summary counts over-capacity roles: `none over capacity` (ok) or `N over capacity` (`.fd-wl-over` danger styling).
- The meter tone (`capacityTone`) gives the per-row signal (normal/warn/over).

### 3.5 Empty / loading / error states

- Model null: "The office has not answered yet." + `aria-busy="true"`.
- `state.board.roster` present but not an array: bad note "Workload unavailable — agency payload malformed."
- No people: "No agents registered."

## 4. Data bindings

### 4.1 Source endpoints (current)

| Panel | Endpoint | Model fields used |
|---|---|---|
| Board | `GET /api/agency/state` | `board.tasks`, `board.standup` (screen), `m.tasks`, `m.closedStatuses`, `m.workingStatus`, `m.blockedStatuses`, `m.statusTones`, `m.agentById`, `m.openEscalations`, `m.metrics.project`, `m.metrics.currentSprint` |
| Workload | `GET /api/agency/state` | `board.roster`, `m.agents` (manager/name/title/matrixRole/department/status/loadHours/capacityHours/currentTask/tokenToday/tokenCapacity/tokenUtilization/tokenExhausted/category), `state.vocab.departments` |

`GET /api/agency/workload` exists as an API surface for capacity/utilisation consumers but the current console renders workload from the state payload's roster/agents via `buildModel()`. A future optimisation may switch the panel to the dedicated endpoint; the field names above remain the contract.

### 4.2 Field contract (must remain stable)

- Task: `id`, `title`, `status`, `phase`, `ownerId`, `estimateHours`, `points`, `createdAt`, `dueAt`, `gates`, `blockedReason`, `acceptanceStatus`, `deliverable`.
- Agent (roster): `id`, `name`, `title`, `matrixRole`, `department`, `category`, `status`, `manager`, `loadHours`, `capacityHours`, `currentTask`, `tokenToday`, `tokenCapacity`, `tokenUtilization`, `tokenExhausted`.
- Escalation: `taskId`, `blockedSince`, `level`, `resolvedAt`.
- Metrics: `project.name/goal`, `currentSprint.name/daysRemaining`.

## 5. Accessibility and responsiveness

- Landmarks/labels: each panel is a `<section>` labelled by its `h2` (`aria-labelledby="fdBoardTitle"` / `"fdWorkloadTitle"`).
- Loading: `aria-busy="true"` on the body while model is null.
- Toggle: closed-tasks button exposes `aria-expanded` and controls a `hidden` region.
- Icons are decorative (`aria-hidden="true"` in `icon()` helper); status meaning is carried by text pills/labels, not color alone.
- Text truncation keeps full values in `title` attributes (task title, project name).
- Small screens: rows wrap via existing flex/grid CSS; board meta and facts use plain text separators so they reflow naturally. Meter/token/now columns stack under the main block at narrow widths (CSS `.fd-wl-row` wraps; keep no horizontal scroll as the constraint).
- Keyboard: toggle is a native `<button>`; rows are currently non-interactive (no tab traps). Any future row action must be a button/link with visible focus.

## 6. Acceptance checklist

1. **Board renders open tasks:** given a state payload with tasks, the panel lists every non-closed task and shows the open count badge equal to that number.
2. **Board order is deterministic:** open tasks are ordered by status rank (in_progress/working → ready → review → blocked → rest) then `createdAt` ascending.
3. **Board row shows required facts:** each row displays phase, title, status, owner (or `unassigned`), and estimate/points when present; blocked rows show `blockedReason` when set.
4. **Gate signal is correct:** a task whose phase has a gate and `gates[gate.id] !== 'approved'` shows the gate chip; an approved/missing-gate case shows none.
5. **Closed toggle works:** clicking "Closed tasks (N)" flips `aria-expanded` and reveals/hides the closed list; closed count matches done tasks.
6. **Workload excludes managers:** only agents with `manager === false` appear; the people count equals that set.
7. **Over-capacity is signalled:** summary shows `N over capacity` when any worker has `loadHours > capacityHours`, and `none over capacity` otherwise; per-row meter reflects load/cap.
8. **Malformed payload degrades safely:** a non-array `board.tasks` / `board.roster` renders the panel-level error note (not a crash), and a null model renders the loading empty state.

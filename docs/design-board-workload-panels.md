# Design Spec — Office Board & Workload Panels

**Status:** defined (Sprint 1 — Agency Foundation)  
**Owner:** UI/UX Designer (ux)  
**Project:** proj_office_build — Build the Virtual Office to work like a real agency  
**Last updated:** 2026-12-11

Covers two client-visible panels in the Virtual Office console: the **Board** (projects/sprints/tasks) and the **Workload** (capacity/utilization). Grounded in `docs/project-sprint-task-data-model.md`, `docs/agency-workflow-requirements.md`, and the existing console (`public/index.html`, `public/app.js`).

## 1. Board panel

**Purpose:** show the current sprint's work and let the office move tasks through allowed lanes with full context.

**Layout**
- Header: project name + current sprint name + sprint goal/dates; counters for `open / in_progress / blocked / done` (scoped to current sprint).
- Board body: columns by task status in lane order: `backlog`, `ready`, `in_progress`, `review`, `blocked`, `done` (collapsed by default). Each column shows count.
- Task card (minimum fields): title, task id (short), phase badge, owner (name/role), estimateHours, gate/block indicator, deliverable marker when present.

**Filters (client-side, combinable)**
- Project (default: active project), Sprint (default: current active sprint), Owner, Status, Phase. A "clear filters" action resets to defaults.

**Interactions**
- Open task drawer/detail: shows description, phase, role, owner, status, estimate, gates (approved/pending + approver), deliverable (kind/summary/ref), blockedReason, acceptanceStatus, timestamps.
- Move status: only allowed transitions offered (per `STATUS_TRANSITIONS`); disallowed moves hidden/disabled with reason. `review -> done` only via accept action; `in_progress -> review` via submit.
- Blocked reason visible inline on card and in detail; never hidden behind hover-only affordance.

**Data source:** `GET /api/agency/state` (board, tasks, roster, metrics, standup). Mutations via task status/patch endpoints (authorized).

## 2. Workload panel

**Purpose:** show per-role capacity so staffing/overload is visible at a glance.

**Layout**
- Table/list rows per matrix role (roster member) showing: role label, owner name, capacity ceiling (h), committed hours (h), free hours (h), utilization % (bar + number), current task count, token spend today / budget (where available).
- Summary line: total utilization %, roles over capacity count, roles fully booked count.

**Signals (visual + text, not color-only)**
- `over capacity`: committed > ceiling — red-toned badge + "Over capacity" label + rebalance hint.
- `full`: committed == ceiling — neutral "Full" label.
- `available`: committed < ceiling — shows free hours.
- `idle`: committed == 0 — muted "Idle" label.

**Data source:** `GET /api/agency/workload` (capacity/utilisation per role) plus `GET /api/agency/metrics`/state for token/budget context.

## 3. Sprint/project context header

- Always-visible context bar above board: current sprint name, date range, goal (truncated with expand), progress (done/total tasks), open and blocked counts.
- Project selector switches board+workload scope; unknown/empty project shows explicit empty state (not a silent blank).

## 4. States

- **Empty:** no project/sprint/tasks — message explains what is missing and which action creates it (create project / create sprint). No blank panel.
- **Loading:** skeleton rows/columns; no layout jump on load.
- **Error:** inline error banner with human message + retry; preserves last good data when available.
- **Over-capacity warning:** shown in workload summary and on affected role rows/cards (text label + icon, not color alone).

## 5. Accessibility & UI notes

- Text contrast meets WCAG AA against theme background; status/gate meaning never conveyed by color alone (label + icon/shape).
- Keyboard: all filters, cards, and actions focusable in logical order; drawer traps focus while open and restores on close; Esc closes drawer.
- Readable labels (no icon-only actions without aria-label). Live counters update announced politely (`aria-live="polite"`).
- Responsive: columns stack/scroll horizontally on narrow screens; workload table becomes stacked cards under 720px; no information lost.
- Consistent with existing console theme (existing CSS variables/fonts); no new dependency.

## 6. Acceptance checks (falsifiable)

1. Board renders one column per status (`backlog, ready, in_progress, review, blocked, done`) with correct task counts for the selected sprint.
2. Each card shows title, owner, phase, estimateHours, and a blocked/gate indicator when applicable.
3. Status move control offers only transitions valid for the task's current status; invalid transitions are not actionable.
4. Workload lists every roster role with capacity, committed, free, utilization % and a text state (`over capacity`/`full`/`available`/`idle`).
5. A role with committed > ceiling displays an "Over capacity" text label (visible without relying on color).
6. Empty project/sprint renders an explicit empty-state message (no blank board).
7. Keyboard-only user can open a task detail and close it (focus returns to triggering card).
8. A browser check through the playwright MCP server verifies items 1,2,4,5,6 in a real browser (no hand-rolled HTTP UI assertions).

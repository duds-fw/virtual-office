# Office board & workload panels — design spec

## 1. Purpose
Two console panels that make the agency's in-flight work and staff load visible:
- **Office board** — the task pipeline across projects/sprints.
- **Workload panel** — the resourced roster and each agent's load.

Data comes from `GET /api/agency/state` (board: projects, sprints, tasks, escalations, metrics, standup) and `GET /api/agency/workload` (roster). No new endpoints.

## 2. Layout / regions
Console is the existing FOUNDRY shell (`public/index.html`): sidebar nav + topbar + `#fdContent` main. Panels are views rendered into `#fdContent`.

- **Office board view** (`section#board`): three-column layout on wide screens (≥1024px): left rail = project/sprint selector + filters (240px), center = task columns (fluid), right rail = escalations + standup snapshot (300px). On narrow (<1024px) rails collapse into collapsible drawers; columns become horizontally scrollable.
- **Workload view** (`section#workload`): single region, roster grid. Header row = site name + "today" day + total utilisation. Body = role cards in roster order.

## 3. Office board components
- `ProjectSwitcher` — dropdown from `projects[]` (id, name, status, budgetHours). Active project derived: first with status `delivering`, else first.
- `SprintHeader` — active sprint from `sprints[]` filtered by projectId + status `active`: name, goal, startDate/endDate.
- `TaskColumns` — kanban by `STATUSES` order: backlog, ready, in_progress, review, blocked, done. Each card: id, title, phase, role, ownerId (resolved to roster name), estimateHours, points, sprintId, dueAt, blockedReason, acceptanceStatus. `cancelled` hidden behind a toggle.
- `TaskCard` — clickable; opens detail drawer (read-only fields + status transition actions gated by caller). Blocked cards show `blockedReason` and red accent.
- `EscalationRail` — list from `escalations[]`: id, taskTitle, level, owner, reason, blockedSince, resolvedAt (resolved rows collapsed under "Resolved (N)").
- `StandupSnapshot` — `standup` object (summary lines).
- `MetricsStrip` — `metrics` (velocity, SLA, utilisation, escalations.open).

## 4. Workload panel components
- `CapacityHeader` — totals: sum capacityHours, sum loadHours, overall utilisation, count of over-capacity agents, count of token-exhausted agents.
- `AgentCard` (one per roster entry, in roster order):
  - identity: id, name, title, matrixRole, department, manager flag.
  - load: loadHours, capacityHours, freeHours, utilization (bar, colour by threshold: <0.7 ok, 0.7–0.95 warn, ≥0.95 over).
  - active task: activeTaskId, activeTaskTitle (link to board card).
  - token budget: tokenToday, tokenCapacity, tokenUtilization, tokenExhausted, tokenDay, tokenStale (stale badge if tokenStale).
  - status badge: manager / working / idle; sessionStatus, sessionId when present.
- `OverCapacityBanner` — shown when any agent has load > capacity or tokenExhausted.

## 5. Data fields shown (summary)
Board: project.id/name/status/budgetHours; sprint.id/name/goal/start/end/status; task.id/title/phase/role/ownerId/estimateHours/points/status/blockedReason/dueAt/acceptanceStatus; escalation.id/taskTitle/level/owner/reason/blockedSince/resolvedAt; metrics.*; standup.
Workload: roster entry fields above + derived load/free/utilization + token fields + session fields.

## 6. States
- **Loading**: skeleton cards/columns; disable filters; show "Loading office…" in main. No partial data render.
- **Empty (board)**: no tasks → empty-state illustration + "No tasks yet" + CTA to create task (role-gated). No sprint → "No active sprint" placeholder in SprintHeader.
- **Empty (workload)**: roster empty → "No staffed roles" (should not happen for valid site; treat as config error).
- **Blocked**: task status `blocked` or open escalation on it → red accent + `blockedReason`/escalation reason; EscalationRail non-empty.
- **Over-capacity**: agent load > capacityHours or tokenExhausted → amber/red banner + per-card over badge; CapacityHeader counts.
- **Error**: fetch failure / non-2xx → error banner with retry; keep last good data if present (stale flag). Auth failure (401/403) → keygate.
- **Token-stale**: agent tokenStale → "stale" badge, no spend shown as current.

## 7. Interactions
- Click task card → detail drawer (fields read-only; status transition buttons only for permitted caller; blocked tasks show escalation link).
- Filter board by phase/role/owner/status; persist in URL query (no server state).
- Drag-and-drop between columns only where transition is legal (server validates); optimistic update with rollback on 4xx.
- Workload cards link activeTaskId to board card; clicking an over-capacity agent filters board to their tasks.
- Escalation rail rows link to task card; resolved section collapsed by default.
- Refresh: poll state every 15s while tab visible; manual refresh button; pause polling when detail drawer open.
- Keyboard: cards focusable (tab), Enter opens drawer, Esc closes; columns as regions with aria-labels.
- Responsive: see §2; touch targets ≥44px; horizontal scroll for kanban on mobile.

## 8. Accessibility
Semantic landmarks (main, nav, aside), labelled controls, visible focus ring (existing `--fd-*` focus styles), colour not sole signal (icons + text alongside colour), aria-live on main for route changes.

## 9. Out of scope
No new API endpoints, no server changes, no auth changes, no 3D office view changes. Visual styling uses existing `public/app.css` tokens (`--fd-*`); new classes prefixed `fd-`.
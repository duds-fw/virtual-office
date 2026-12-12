<!-- office:board-history-record -->
# Office Board & Workload Panels

**Owner:** UI/UX (task_an7ckq) · **Date:** 2026-12-12 · **Scope:** public console, `public/app.js` + `public/index.html`

## 1. Where they live

`screenOrganization()` in `public/app.js` renders, in order:

1. `renderBoard(m)` — "Office Board"
2. `renderWorkload(m)` — "Workload & Resources"
3. Leadership + Escalations grid (`renderEscalations(m)`)
4. Orchestrator section

Both read the single view model `m = model()` rebuilt from the one live poll (`GET /api/opencode/live` → `data.agency`), held as `state.board`. No extra fetch is issued by either panel.

## 2. Office Board (`renderBoard`)

**What it shows.** Open tasks (all except `closedStatuses`), sorted by `boardStatusRank` then `createdAt` asc: working → ready → review → blocked → others. A collapsible "Closed tasks (N)" list shows done rows.

**Row anatomy (`fd-board-row`).**

- Phase chip `.fd-board-phase.is-<phase-slug>` (phase text).
- Title (trimmed to 64 chars) + facts line: `status · estimateHours?h · points?pt · ownerName`.
- Chips: gate warning when phase gate not approved; due date pill; acceptance badges (`accepted`, `changes requested`); deliverable check; blocked age from matching `openEscalations` entry.
- Status pill `.fd-pillbadge <statusToneClass(m.statusTones[status])>`.

**Header meta.** Project name (from `m.metrics.project`), sprint + days remaining or "No active sprint", `${inFlight} in flight`, `${blocked} blocked`, plus open count badge.

**Data source fields.**

- `/api/agency/state` → `tasks[]`: `id, title, phase, status, ownerId, estimateHours, points, dueAt, gates, acceptanceStatus, deliverable, createdAt, projectId`.
- `/api/agency/state` → `roster[]` / `m.agentById` for owner name.
- `state.vocab.gates[]`: `{ phase, id, label }` for gate warning.
- `m.openEscalations[]` matched by `taskId` for `blockedSince`.
- Status groups/tone from `state.vocab` (`taskStatusGroups`, `taskStatusTones`).

**States.**

- Loading: `m` falsy → `aria-busy="true"`, "The office has not answered yet."
- Malformed: `state.board.tasks` not array → "Office board unavailable — agency payload malformed."
- Empty open list: renders "No open tasks on the board." (open section).

## 3. Workload & Resources (`renderWorkload`)

**What it shows.** Non-manager agents (`manager === false`), grouped by `department` (order from `state.vocab.departments`, unknowns after then alphabetical). Within a department sorted by utilization desc then name asc. Summary: total load h of total capacity h (percent), plus "N over capacity" or "none over capacity".

**Row anatomy (`fd-wl-row`).**

- Agent icon with accent by category; name + title/matrixRole + status.
- Capacity meter `.fd-meter` + "X h of Y h (Z%)" (or "— capacity n/a").
- Token health dot `.fd-wl-token` (green/amber/red) with `title="tokenToday / tokenCapacity"`.
- "now: <current task title or 'no task'>" (trimmed to 40 chars).

**Data source fields.**

- `/api/agency/state` → `roster[]` (equals `agency.workload(today)`): `id, name, title, matrixRole, department, manager, capacityHours, loadHours, phases, status, category`-derived fields, token fields.
- `/api/agency/workload` → `{ roster: agency.workload(today) }` with the same records plus `freeHours, utilization, tokenToday, tokenCapacity, tokenUtilization, tokenExhausted, tokenDay, tokenStale, activeTaskId, activeTaskTitle, sessionStatus, sessionId`.
- `state.vocab.departments[]` for grouping order.

**States.**

- Loading: `m` falsy → `aria-busy="true"`, "The office has not answered yet."
- Malformed: `state.board.roster` non-null and not array → "Workload unavailable — agency payload malformed."
- Empty: no non-manager agents → "No agents registered." (departments with no members are not rendered).

## 4. Escalations (adjacent, related)

Open escalations with level badge (L1/L2/L3 tone), owner, age; resolved list under "Resolved (N)". Read-only. Empty: "Nothing is escalated."

## 5. UX layout & interaction notes

- Panels are semantic `<section>` with `h2` headings and stable ids (`fdBoardTitle`, `fdWorkloadTitle`, `fdEscalationsTitle`).
- Loading sets `aria-busy="true"` on the body container.
- Staleness: `staleNote()` shows "last updated Ns ago" when `state.lastSync` older than ~21s (warn). Currently Workload renders it; Board should too for consistency.
- Done toggle `.fd-board-toggle` expands/collapses `.fd-board-closed-list` via `hidden` + `aria-expanded`. Keyboard operable (Enter/Space) but lacks `aria-controls` (recommended).
- Token dot carries `title` for hover/focus parity.
- Responsive: rows use flex (`fd-board-row`, `fd-wl-row`); breakpoints at ≤960px and ≤560px. Long titles already trimmed; facts/"now" columns should be allowed to wrap on narrow screens.

## 6. Small design spec — improvements

**Columns (Board).** Keep one primary line per row: phase chip | title+facts | status pill, with chips inline before the pill. Add an explicit empty-state row when `open.length === 0` (beyond summary stats). Keep closed rows collapsed.

**Status badges.** Continue mapping engine tone → `.fd-pillbadge tone-*` via `statusToneClass`; unknown tone falls back to `tone-muted`. Gate warning uses shield icon + label text (not color alone). Blocked age uses text ("Nh blocked").

**Capacity bars (Workload).** `.fd-meter` fill width = `pct(load/cap)`; tone from `capacityTone`: danger when over cap or >95%, amber ≥70%, else default. Always pair bar with numeric text "X h of Y h (Z%)"; show "— capacity n/a" when cap is 0. Over-capacity count highlighted `.fd-wl-over`.

**Token health.** Dot color by `tokenExhausted` (red) / utilization ≥0.8 (amber) / else green; tooltip `tokenToday / tokenCapacity`. Consider inlining the ratio on ≥768px.

**Empty/error states.**

- Board loading placeholder already; keep.
- Board malformed note already; keep.
- Board empty open list: add first-class "No open tasks on the board." (already present) — keep.
- Workload loading/malformed/empty already; keep.
- Network failure: rely on existing global stale/failure affordances; no per-panel toasts.

**Accessibility checklist.**

- Headings + stable ids present.
- `aria-busy` on loading.
- Focus-visible outline on toggle (CSS already).
- Add `aria-controls="boardClosedList"` to toggle.
- Ensure any future clickable rows use button/link semantics and tab order.

## 7. Non-goals / constraints

- No new dependencies, no build step, no new fetch/route. All data from the existing live poll.
- Do not touch unrelated screens or assets.
- Do not edit `state/`.

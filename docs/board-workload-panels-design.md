# Design: Office Board & Workload Panels

**Status:** design spec · **Owner:** UI/UX (task_an7ckq) · **Date:** 2026-12-13
**Scope:** Virtual Office console, Organization screen (`screenOrganization()`): the Office Board and Workload & Resources panels.
**Source of truth:** `public/app.js` renderers `renderBoard` (line 1195) and `renderWorkload` (line 1295), `public/model.js` `buildModel`, `public/app.css`, `agency.js` `state()`/`workload()`, `server.js` routes.

---

## 1. Purpose

The Office Board and Workload & Resources panels are the console's read-only view of what the office is doing and who can take more. They render the same view model `m = model()` that the live poll already produces. They add no fetch, no dependency, and no write to `state/`. Both are defined by the engine's vocabulary (D9): the console maps tones to classes and nothing else.

## 2. Data sources

The console does **not** call `/api/agency/state` or `/api/agency/workload` directly. It holds one board from the live poll and one vocabulary, and rebuilds `m` from them.

| Source | How it arrives | Where consumed |
|---|---|---|
| `GET /api/opencode/live` (`server.js:3345`) | `data.agency` = `agency.state(localDate())`, held as `state.board`; served by revision | `syncLive()` `public/app.js:334` |
| `GET /api/agency/vocabulary` (`server.js:3827`) | `agency.vocabulary()` | `state.vocab`, `public/app.js:293` |
| `GET /api/agency/capacity` (`server.js:3661`) | capacity read model | `state.capacity`, `public/app.js:378` |

The underlying routes the payload mirrors (reference only): `GET /api/agency/state` (`server.js:3834`) returns `agency.state(localDate())`; `GET /api/agency/workload` (`server.js:3889`) returns `{ roster: agency.workload(localDate()) }`.

Fields actually used:

- **Board:** `state.board.tasks[]` — `id, title, phase, status, ownerId, estimateHours, points, dueAt, gates, acceptanceStatus, deliverable, blockedReason, createdAt`. Plus `state.board.roster[]` (via `m.agentById`) for owner names, `state.board.projects[]`/`sprints[]` for header meta, `state.board.escalations[]` for blocked age, `state.board.metrics` (project, currentSprint), `state.board.standup` (not rendered here).
- **Workload:** `state.board.roster[]` — `id, name, title, matrixRole, manager, department, phases, capacityHours, loadHours, freeHours, utilization, tokenToday, tokenCapacity, tokenUtilization, tokenExhausted, status, activeTaskId, activeTaskTitle, sessionStatus`. Plus `state.vocab.departments[]` for group order.
- **Model (`m`):** `tasks, agents, agentById, statusTones, openStatuses, closedStatuses, workingStatus, readyStatuses, reviewStatuses, blockedStatuses, doneStatuses, cancelledStatuses, metrics, lastSync, connected`.

## 3. Board panel

Rendered by `renderBoard(m)` as `<section class="fd-panel" aria-labelledby="fdBoardTitle">` with heading "Office Board" and a count badge `open.length`.

**Ordering.** Open tasks are those not in `m.closedStatuses`, sorted by `boardStatusRank(m, status)` then `createdAt` ascending. Rank groups, in order: `workingStatus` (0), `readyStatuses` (1), `reviewStatuses` (2), `blockedStatuses` (3), everything else (4). Closed tasks (`done`/`cancelled`) are rendered separately in a collapsible "Closed tasks (N)" list.

**Card content** (`fd-board-row`), in DOM order:
1. Phase chip `.fd-board-phase.is-<phase slug>` — `t.phase || '—'` (slug via `phaseClass`).
2. Title `.fd-row-title` — `trimText(t.title, 64)`, full text in `title` attribute.
3. Facts line `.fd-row-sub` — `status · Nh · Npt · ownerName`, joined by ` · ` (estimate only if `estimateHours`, points only if `points`).
4. Blocked reason (only when blocked and `t.blockedReason`) — `.fd-row-sub.is-danger`, trimmed to 72.
5. Chips: gate warning `.fd-board-gate` (shield + gate label) when a phase gate exists and `t.gates[gate.id] !== 'approved'`; due date pill `dateLabel(t.dueAt)`; `accepted` / `changes requested` pills; deliverable tick; blocked age `.fd-board-age` (`ageLabel(escalation.blockedSince)`) when an open escalation matches `taskId`.
6. Status pill `.fd-pillbadge` with tone from `m.statusTones[t.status]`.

**Header meta line:** project name (shortened 48), sprint name + days remaining (or "No active sprint"), `{inFlight} in flight`, `{blocked} blocked`. Stale note above when last sync older than 21 s.

**Empty / error states:**
- `m` falsy (not loaded): `aria-busy="true"` body, "The office has not answered yet."
- `state.board.tasks` not an array: `.fd-note.is-bad` "Office board unavailable — agency payload malformed."
- Open list empty: `.fd-empty` "No open tasks on the board." (summary stats still render).
- Closed list renders only when `done.length > 0`.

## 4. Workload panel

Rendered by `renderWorkload(m)` as `<section class="fd-panel" aria-labelledby="fdWorkloadTitle">`, heading "Workload & Resources", count badge = number of non-manager agents.

**Rows.** One row per agent where `manager === false`, grouped by `department`. Group order follows `state.vocab.departments` (unknowns last, then alphabetical). Within a group, sort by utilisation desc then name asc.

**Row content** (`fd-wl-row`):
- Agent icon (category accent) — `categoryIcon(a.category)`.
- Name `.fd-row-title` = `a.name`; sub line = `title || matrixRole · status`.
- Load cell `.fd-wl-load`: meter bar `fd-meter` with width `pct(load/cap)%` and tone from `capacityTone(load, cap)`; line `X h of Y h (Z%)` (or "— capacity n/a" when no capacity).
- Token dot `.fd-wl-token` with tone `is-red` if exhausted, `is-amber` if utilisation ≥ 0.8 else `is-green`; `title` = `tokenToday / tokenCapacity`.
- Now cell `.fd-wl-now` = `now: <task title trimmed 40>` or `no task`.

**Summary line:** `{load} h of {cap} h (P%) · {over} over capacity` (or `none over capacity`), where `load`/`cap`/`over` aggregate only the rendered (non-manager) rows.

**Empty / error states:**
- `m` falsy: `aria-busy="true"`, "The office has not answered yet."
- `state.board.roster` present but not an array: `.fd-note.is-bad` "Workload unavailable — agency payload malformed."
- No non-manager agents: `.fd-empty` "No agents registered."
- A department with no members is not rendered.
- Missing `capacityHours` (0/null): no meter; load line reads "— capacity n/a".

**Over-capacity signal:** `capacityTone` returns `tone-danger` when `load > cap` or `load/cap > 0.95`; `tone-amber` when `>= 0.7`; empty otherwise. The summary line names the count of rows where `load > cap`.

## 5. Interactions

- **Closed tasks toggle:** `.fd-board-toggle` button with `data-board-toggle`, `aria-expanded`, toggles `hidden` on `.fd-board-closed-list`. Keyboard-operable (button). State is ephemeral (resets on re-render).
- **Rows:** informational only. No click action, no status-transition control exists in either panel. Status transitions happen through the task API elsewhere (proposed: row click opens a task detail drawer — not implemented).
- **Filters:** none present (proposed: filter by phase/owner/status — not implemented).
- **Refresh/polling:** `syncLive()` runs on the existing loop (~7 s), updates `state.board`/`state.boardRev`, calls `rebuild()` + `render()` which replaces `#fdContent`. `staleNote()` warns when last sync older than 21 s. No manual refresh button in these panels.
- **Escalations panel** (adjacent, read-only): open escalations with level badge, owner, age; resolved list under "Resolved (N)". No resolve action in panel.

## 6. Layout / visual notes

Structure follows the existing console: `.fd-panel` (border, radius, backdrop blur) with `.fd-panel-head` (title + count badge) and `.fd-panel-body` (flex column, gap 10). Rows use `.fd-row` flex layout. Board uses `.fd-board` (flex column, gap 10); workload uses `.fd-wl` (flex column, gap 8) with department headers `.fd-wl-dept`.

Visual tokens: `--fd-panel`, `--fd-panel-2`, `--fd-panel-3`, `--fd-line`, `--fd-text`, `--fd-text-2`, `--fd-muted`, `--fd-cyan`, `--fd-blue`, `--fd-violet`, `--fd-green`, `--fd-amber`, `--fd-red`. Pill tones via `.fd-pillbadge` + `tone-*`. Phase chip colours defined per slug in `app.css:785-791`. Meter via `.fd-meter`. Stale/error notes via `.fd-note.is-warn`/`.fd-note.is-bad`. Empty via `.fd-empty`.

Responsive breakpoints (from `app.css`): ≤1180 px home/stats/tiles grids collapse; ≤900 px sidebar hides, tabbar appears, two-column grids become two columns; ≤560 px two-column grids collapse to one. Board/workload rows are flex and should be verified for truncation at 320 px (titles already trimmed; facts may need to wrap). No horizontal scroll introduced by these panels at phone widths.

## 7. Acceptance criteria (falsifiable)

1. Board panel renders every task in `state.board.tasks` that is not in `m.closedStatuses`, ordered by status rank then `createdAt` ascending, and shows count badge = open count.
2. Each board card displays phase chip, title (≤64 chars, full text in `title`), facts line `status · Nh · Npt · owner`, and a status pill with tone from vocabulary; optional chips appear only when their condition holds.
3. Blocked tasks with a matching open escalation render a red `.fd-board-age` chip with `ageLabel(blockedSince)`; without a match, no age chip.
4. Gate warning renders only when `gateForPhase(phase)` exists and `t.gates[gate.id] !== 'approved'`, using the engine-published gate label.
5. Closed tasks render only when present, inside a toggle with `aria-expanded` reflecting visibility.
6. Loading state (`m` null) sets `aria-busy="true"` and shows "The office has not answered yet." on both panels.
7. Malformed tasks/roster (present but not array) shows the corresponding `.fd-note.is-bad` message and no rows.
8. Empty board shows "No open tasks on the board."; empty roster shows "No agents registered."
9. Workload panel renders one row per non-manager agent, grouped by department in engine order, sorted by utilisation desc then name asc.
10. Each workload row shows name, `title · matrixRole · status`, meter + `X h of Y h (Z%)` (or "— capacity n/a"), token dot with `title` tooltip, and `now:` cell.
11. Summary line aggregates only rendered rows and names the count over capacity (or "none over capacity").
12. Neither panel issues a request to `/api/agency/state`, `/api/agency/workload`, or `/api/agency/metrics`; both read `m = model()` only.
13. No `console.error` during load, poll, empty, malformed, and populated states at 320 px and 1440 px widths.

## Source uncertainty

- Exact poll interval and whether capacity endpoint is always fetched are not re-verified here; values taken from `public/app.js` comments (~7 s) and code. Browser/console verification of empty/malformed/stale states was not exercised in this pass (code-level only).
- "Columns by status/phase" is described as the flat ranked list actually rendered; a six-lane horizontal layout exists only as a proposed design in companion docs, not in current code.
- Task transition affordances and filters are marked proposed because no such controls exist in `renderBoard`/`renderWorkload`.

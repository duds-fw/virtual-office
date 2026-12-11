# Design: Office Board & Workload Panels

<!-- office:board-history-record -->

**Status:** design spec (for review) · **Owner:** UI/UX (task_an7ckq) · **Date:** 2026-12-11  
**Context:** Virtual Office console (public UI) surfaces agency state from `GET /api/agency/state` (via `state.board` + `model()` normalization in `public/app.js`). This spec covers the “Office Board” and “Workload & Resources” panels as implemented today, plus guidance for consistent evolution.

---

## 1) Information architecture

### 1.1 Placement (current)
- **Screen:** Organization view (`screenOrganization()` in `public/app.js`) renders:
  1. `renderBoard(m)` — “Office Board”
  2. `renderWorkload(m)` — “Workload & Resources”
  3. Leadership + Escalations grid (`renderEscalations(m)`)
  4. Orchestrator section
- **Intent:** Board = *work items* (what is moving). Workload = *capacity & ownership* (who can take what). Escalations are adjacent because blocked/aged work links both.

### 1.2 Office Board (panel)
- **Heading:** “Office Board” with list icon.
- **Primary content:** ordered list of **open tasks** (all tasks except `closedStatuses`). Ordering (from `boardStatusRank` + `createdAt`):
  1. `workingStatus` (in flight)
  2. any `readyStatuses`
  3. any `reviewStatuses`
  4. any `blockedStatuses`
  5. others
- **Secondary content:** collapsible **Done recently** list (`.fd-board-closed-list`) showing closed tasks (capped in practice by data volume; UI toggles visibility).
- **Per-row anatomy (fd-board-row):**
  - Phase chip (`.fd-board-phase.is-<phase-slug>`) — e.g. Planning/Analysis/Design/Development/Review/Deployment/Operations.
  - Title + facts line: `status · estimateHours?h · points?pt · ownerName` (trimmed title via `trimText`, max 72 chars).
  - Optional chips/notes: gate warning when phase gate not approved, due date pill, acceptance badges (`accepted`, `changes requested`), deliverable present indicator, blocked age from matching `openEscalations` entry.

### 1.3 Workload & Resources (panel)
- **Heading:** “Workload & Resources” with people icon; count badge = number of non-manager agents shown.
- **Summary line:** total load h of total capacity h (percent), plus “N over capacity” or “none over capacity”.
- **Grouped list:** agents grouped by `department` (key order follows `state.vocab.departments` when present; unknowns sorted after, then alphabetically). Within each department sorted by utilization desc, then name asc.
- **Per-row anatomy (fd-wl-row):** agent icon (accent by category), name + title/matrixRole + status, capacity meter + “X h of Y h (Z%)”, token health dot (green/amber/red), “now: <current task title or ‘no task’>” (trimmed).

### 1.4 Escalations (adjacent panel, related)
- Open escalations list with level badge (L1/L2/L3 tone), owner, age; resolved list under “Resolved (N)”. Read-only.

---

## 2) Key data fields (from API/state)

Data is consumed from `GET /api/agency/state` (and mirrored into `state.board` in the console). Normalization via `model()` provides the view model used below.

### 2.1 Board (`renderBoard`, needs `m` non-null)
- `m.tasks[]` (or `state.board.tasks` for presence checks): each task includes (typical): `id`, `title`, `phase`, `status`, `ownerId`, `estimateHours`, `points`, `dueAt` (epoch ms or null), `gates` (map), `acceptanceStatus` (`pending` | `accepted` | `changes_requested`), `deliverable` (truthy when present), `createdAt`.
- Status grouping via model vocab: `m.workingStatus`, `m.readyStatuses[]`, `m.reviewStatuses[]`, `m.blockedStatuses[]`, `m.closedStatuses[]`, `m.doneStatuses[]` (used elsewhere).
- `m.agentById` / `m.agents[]` for owner display (`owner.name`).
- Gates: `state.vocab.gates[]` entries with `{ phase, id, label, ... }`; gate warning if `t.gates[gate.id] !== 'approved'` for that phase’s gate.
- Escalations: `m.openEscalations[]` (matched by `taskId`) for blocked-age chip (`ageLabel(escalation.blockedSince)`). `m.escalations[]` may include resolved entries (used by Escalations panel).
- Project/sprint context (optional header context in fuller layouts): `m.metrics.project`, `m.metrics.currentSprint` (not always rendered in the minimal board header shown above but available).

### 2.2 Workload (`renderWorkload`)
- `state.board.roster` (raw) — validated as array when present; if malformed, show error note.
- `m.agents[]` filtered to non-managers (`manager === false`): `id`, `name`, `title`, `matrixRole`, `department`, `status`, `loadHours`, `capacityHours`, `tokenToday`, `tokenCapacity`, `tokenUtilization`, `tokenExhausted`, `currentTask` (or equivalent string for “now”), `category` (for icon/accent).
- `state.vocab.departments[]` for grouping order.

### 2.3 Staleness / sync
- `state.lastSync` (timestamp): `staleNote()` shows “last updated Ns ago” when older than ~21s (warn styling). Used in Workload panel body; Board may also benefit from the same pattern for consistency.

---

## 3) States (loading / empty / error)

### Loading
- **Board:** when `m` is falsy, panel shows `aria-busy="true"` with “The office has not answered yet.” (empty-state styling).
- **Workload:** same loading placeholder when `m` falsy.

### Empty
- **Board:** if `state.board.tasks` is not an array → error note (malformed). If array present but no open tasks, the open list is empty; UI still shows counts contextually (in-flight/blocked derived from arrays) — consider an explicit “No open tasks.” row in the open section when `open.length === 0` (current code iterates to empty; acceptable if header stats explain, but recommend explicit empty copy).
- **Workload:** if no non-manager agents → “No agents registered.” If a department has no members it is not rendered.
- **Escalations:** “Nothing is escalated.” when no open rows.

### Error
- **Board malformed:** “Office board unavailable — agency payload malformed.” (when `state.board.tasks` not an array).
- **Roster malformed:** “Workload unavailable — agency payload malformed.” (when `state.board.roster` is non-null and not an array).
- **Network/API failure:** console already surfaces global fetch/sync errors; panels should prefer the existing stale/failure affordances (`staleNote`, existing error banners) rather than per-panel toasts unless necessary.

---

## 4) Interactions

- **Board rows:** informational by default (no primary click action documented in current snippet). Future: clicking a row may open task detail drawer/modal (out of scope here) — keep rows keyboard-focusable if made interactive.
- **Done recently toggle:** button `.fd-board-toggle` expands/collapses `.fd-board-closed-list` (`hidden` attribute). Must be operable via keyboard (Enter/Space), expose state via `aria-expanded` on the button and link to region via `aria-controls` (recommended enhancement).
- **Workload rows:** informational; token dot has `title` with `tokenToday / tokenCapacity` for hover/focus tooltip parity.
- **Escalations:** read-only; no resolve actions in panel (resolution is API-driven elsewhere).
- **Refresh:** driven by existing polling/sync loop (`state.lastSync`); no manual refresh button required in these panels unless product adds one globally.

---

## 5) Accessibility & responsive notes

### Accessibility
- Panels use semantic sections with headings (`h2`) and stable ids (e.g. `fdBoardTitle`, `fdWorkloadTitle`, `fdEscalationsTitle`) for labeling.
- Loading states set `aria-busy="true"` on the body container.
- Color is not the only signal: phase uses text + bordered chip styles; gate/blocked use icons + text (“Design approval”, age text); workload uses meter bar plus numeric text (“X h of Y h (Z%)”) and token dot has `title`.
- Ensure focus styles remain visible on interactive controls (toggle button has `:focus-visible` outline in CSS).
- For any future clickable task rows, use a button/link semantics, maintain logical tab order, and announce status changes via live region only if critical (avoid noise).

### Responsive
- Existing breakpoints (from `app.css`): at ≤960px grids collapse and some desktop-only elements hide; at ≤560px further tightening. Board/Workload rows use flex layouts (`fd-board-row`, `fd-wl-row`) that should wrap or stack gracefully — verify long titles and fact strings on narrow screens (current `trimText` limits title length; consider allowing facts to wrap).
- Workload “now” column is right-aligned with max width (`fd-wl-now`); on small screens may need to stack under the main identity block.
- Tables are not used; card/row layout is flexible. Recommend testing at 320px width for truncation and touch target sizes (toggle button padding is adequate).

---

## 6) Open questions
- Should Board show a first-class empty state string when `open.length === 0` (beyond summary stats)?
- Should the Done toggle persist state per session (localStorage) or remain ephemeral?
- Should Workload expose per-agent token capacity numbers inline on small screens (currently via dot + title only)?
- Confirm whether `m.tasks` is the canonical source for Board in all views or if some screens must filter by project/sprint context explicitly (pipeline-aware views may need `projectId` scoping).
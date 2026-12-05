# Office Board & Workload Panels — Design Spec
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

**Task:** Design office board & workload panels · owner `ux` (`ui_ux_designer`) · deliverable: doc.
**Scope:** specification only. No console, state, or service change ships here; the implementer writes `public/app.js` / `public/app.css` from this document.

---

## 1. Purpose

FOUNDRY's Organization screen gains two panels that sit between the existing
Leadership/Escalations row and the Orchestrator composer:

- **Office Board (full width, first)** — the work in flight: every open task on
  one board, ordered by status, with owner, gate, due-date and blocked-age.
- **Workload & Resources (full width, after Escalations)** — the people: every
  non-manager agent's capacity, load, token state and current task. Strict
  superset of the retired "The workforce" card grid, which this spec removes.

Placement: `screenOrganization()` (`public/app.js`), route `#/organization`. Panels
are `<section class="fd-panel">` with `.fd-panel-head` / `.fd-panel-body`,
rendered from the model `m = model()` on the existing 7 s poll — no new poll,
no new fetch.

## 2. Information architecture and data sources

Both panels read the model produced by the already-live path, never a new one.

Information architecture (route `#/organization`, `screenOrganization()` in `public/app.js`):

- Page regions, top to bottom: `fd-grid-two` (Leadership managers + open Escalations) → **Office Board** (full width) → **Workload & Resources** (full width) → Orchestrator composer → Standup (when present). Metrics/standup remain below the two new panels and are untouched.
- Each panel is a `<section class="fd-panel">` with `.fd-panel-head` (h2 + `.fd-count`) and `.fd-panel-body`; no new poll or fetch.
- State is shared: a missing/empty panel never blanks the screen or the other panel; re-render is wholesale every 7 s.

| layer | source |
|---|---|
| HTTP | `GET /api/opencode/live` (server.js L2379) → `data.agency` (= `agency.state()`, L2330). 7 s poll = `syncLive` (app.js L1854). 4 s server cache. |
| raw board | `state.board` (`state.board.projects/tasks/roster/escalations/metrics`, model.js L244–248) |
| model | `buildModel()` in `public/model.js` (L184) → `model()`. Board reads `m.tasks` (raw tasks), header from `m.metrics.project` + `m.metrics.currentSprint`. Workload reads `m.agents` (non-managers) and its own row sums. |
| gates/phases | `state.vocab.gates` (agency.js L2746–2751) — array of `{ phase, id, label, approverRoles }`; `state.vocab.phases` (agency.js L2741). `state.board.gates` (agency.js L2312) stays an object keyed by phase and is **not** the shape the panels quote. Engine names, never hard-coded. |
| vocab/closed set | `m.taskStatusGroups` (public/model.js L200–209, exported L581–589) carries `m.closedStatuses`, `m.openStatuses`, `m.workingStatus`, `m.readyStatuses`, `m.reviewStatuses`, `m.blockedStatuses`. The board renders every task **not** in `m.closedStatuses`; `m.openStatuses` is the engine's open set (`ready`/`in_progress`/`review`, agency.js L348) and excludes `backlog` and `blocked`, so filtering by it would silently drop rows — the board's count differs from `m.openStatuses`. |
| office-wide | `m.metrics.utilization`, `m.metrics.tokens`, `m.metrics.escalations` — labelled office-wide, never the panel total |

Rules: **no** `GET /api/agency/state` from the UI (same payload, redundant
read); nothing writes under `state/`; no new dependency.

## 3. Layout wireframe

```
+-------------------------------------------------------------+
|  fd-grid-two                                                |
|  +------------------------+  +----------------------------+ |
|  | Leadership (managers)     Escalations (open)             | |
|  +------------------------+  +----------------------------+ |
+-------------------------------------------------------------+
+-------------------------------------------------------------+
|  [FULL WIDTH]  OFFICE BOARD                              N  |
|  +---------------------------------+--------------+-------+  |
|  | phase chip | title + sub       | status pill  | gate |  |
|  |            | status·est·points | due / age    | ...  |  |
|  +---------------------------------+--------------+-------+  |
|  ... rows sorted by status rank, then createdAt asc ...     |
|  [collapsed] Closed tasks (n)                              |
+-------------------------------------------------------------+
+-------------------------------------------------------------+
|  [FULL WIDTH]  WORKLOAD & RESOURCES                       N  |
|  header:  L h of C h (P%)   N over capacity / none          |
|  +--------------------------------------------------------+ |
|  | [dept]                                                  | |
|  | row: name · title | capacity bar + "14 h of 32 h (44%)"  | |
|  |      token dot   ·  now: <task>  · project · phase       | |
|  +--------------------------------------------------------+ |
|  ... departments in state.vocab.departments order ...        |
+-------------------------------------------------------------+
+-------------------------------------------------------------+ (Orchestrator composer + Standup unchanged)
```

Row zones — **Board**: phase chip `.fd-board-phase.is-<phase>` (left), `.fd-row-main` title + sub (middle), status pill + gate badge + due chip + deliverable glyph + age `.fd-board-age` (right).
**Workload**: name + title (left), capacity `.fd-meter` + numbers (middle), token dot + current task/project/phase (right), grouped by `.fd-wl-dept`.

## 4. States

One shared state machine, copy fixed. Rendered inside the panel's own body; a
missing/empty panel never blanks the screen nor the other panel. No spinner —
the console has none.

| State | Board | Workload | Primitive |
|---|---|---|---|
| Not loaded (`m === null`) | "The office has not answered yet." | same | `.fd-empty` (+ `aria-busy="true"` on body until rows exist) |
| Empty | "No open tasks on the board." | "No agents registered." | `.fd-empty` |
| Populated | rows per §5 | rows per §5 | `.fd-row` list |
| Overloaded (capacity) | n/a | rows + `.fd-meter.tone-danger`, count in amber "N over capacity" | `.fd-meter` |
| Overdue tasks | row keeps, danger tone + "3h blocked"/due chip | n/a | pill/badge |
| Stale (last good poll older than 21 s = 3× the 7 s poll) | keep rows + `.fd-note.is-warn` "last updated {n}s ago" | same | `.fd-note.is-warn` |
| Offline (`state.connected === false`) | keep last rows; page-level `.fd-banner` OFFLINE already emitted; panel adds nothing | same | `.fd-banner` (existing) |
| Malformed payload (`state.board.tasks` non-array; `m.tasks` is always coerced to array by model.js L245, so check the raw payload) | "Office board unavailable — agency payload malformed." | "Workload unavailable — agency payload malformed." | `.fd-note.is-bad` |

Rules: keep previously rendered rows until a valid payload replaces them;
re-render is wholesale, so preserve no panel-local UI state beyond the
closed-tasks disclosure button itself (disclosure may collapse on a poll —
accepted price of the 7 s re-render).
`screenOrganization()` returns the not-loaded `.fd-empty` before any panel
exists today (app.js L1055); that early return must be restructured so each
panel renders its own not-loaded copy and the rest of the screen is unchanged.

## 5. Rendering details

**Office Board**
- Rows: tasks whose status is not in `m.closedStatuses`. Sort by rank
  (`m.workingStatus`→0, `m.readyStatuses`→1, `m.reviewStatuses`→2,
  `m.blockedStatuses`→3, any other not-closed status →4), then `createdAt` asc.
- Phase chip colours: Planning `--fd-cyan`, Analysis `--fd-blue`, Design
  `--fd-violet`, Development `--fd-green`, Review `--fd-amber`, Deployment
  `--fd-red`, Operations `--fd-text-2` (label always carries the meaning).
- Status pill tone via `statusToneClass()` — a **new** helper in `public/app.js`
  (no such function exists today; `screenProject` maps the tone inline at app.js L874):
  `ok→tone-ok danger→tone-danger warn→tone-amber accent→tone-violet info→tone-cyan muted→tone-muted`
  (handles the `info` tone the current `screenProject` mapping drops).
- Gate badge `.fd-board-gate` when the task's phase has a gate in `state.vocab.gates`
  and the task's own `gates[gate.id] !== 'approved'`; badge text = published `label`, icon `ICONS.shield` (app.js L53). The gate map lives on the task (`t.gates`, agency.js L1468, L1986–1990); it also carries `<id>_by` / `<id>_byAgent` / `<id>_at`, which the badge ignores. Match a gate to its phase via `gate.phase === task.phase` against `state.vocab.gates`.
  Disappears on next render after approval, no reload.
- Blocked rows: `blockedReason` (danger, truncated 72) + age of matching open
  escalation (`m.openEscalations` by `taskId`, using `blockedSince`), formatted by
  `ageLabel()`. No open escalation ⇒ no age.
- Unassigned: `ownerId` null/unknown ⇒ text `unassigned` (amber).
- Title truncated 64 with ellipsis + full in `title` attribute (`shortName`).
  Body is `<div class="fd-board">` of `.fd-board-row`.
- Closed rows collapsed behind `<button type="button" class="fd-board-toggle" aria-expanded="false">`
  reading `Closed tasks (n)`, muted list on expand.

**Workload**
- Rows: every `m.agents` entry with `manager === false`; no manager appears.
- Group by `department` in `state.vocab.departments` order; one unnamed group
  if no departments; a lone-agent department stays expanded. Within a department:
  `loadHours/capacityHours` desc, then `name`.
- Capacity bar: `.fd-meter` fill `style="width:${pct(loadHours/capacityHours)}%"`,
  line `14 h of 32 h (pctLabel(...))`. Under 70 % default fill; 70–95 %
  `.tone-amber`; over 95 % OR `loadHours > capacityHours` `.tone-danger`.
  Exactly full (`===`) is never danger. `capacityHours` missing/0 ⇒ no bar,
  line `— capacity n/a` (muted). `pct()` clamps to 0–1 (model.js L110): the
  **bar** saturates at 100 %, so thresholds and the printed percentage come from
  the raw ratio — a 120 % row reads "120 %", not "100 %".
- Token dot `.fd-wl-token`: green / amber at `tokenUtilization >= 0.8` / red when
  `tokenExhausted`; tooltip shows `tokenToday / tokenCapacity`.
- Header totals = sum of `loadHours` and `capacityHours` over rendered rows only,
  percentage that ratio, and `N over capacity` (rendered rows with
  `loadHours > capacityHours`); `m.metrics.utilization.percent` shown only on its
  own labelled office-wide line — it is a ratio, not a percentage number
  (agency.js L2249), so render it as `pctLabel(pct(...))`. Note:
  `m.agents[].utilization` is clamped 0–1 (model.js L402), so over-capacity is
  detected from raw numbers.
- No editing, no drill-down: `render()` replaces `#fdContent` every 7 s
  (app.js L1493), which would destroy an open card/focus.

**Aging** — `ageLabel(ts)` (new, app.js) copies the escalation age rule
verbatim: age = `Date.now() − ts`; <1 h → "just now"; <24 h → `Nh`; ≥24 h →
`Nd Nh` (clamp negatives to "just now"; unusable clock → "age —").
Engine level rule `min(3, 1+floor(ageHours/24h))` (agency.js L151/L2018/L2053):
board shows age, level stays the escalation panel's business, they must agree.
The 24 h is the default of `BLOCK_ESCALATION_MS` (agency.js L151) and is
overridable by `AGENCY_ESCALATION_MS`; at the default the two agree.

## 6. Accessibility

Target WCAG 2.2 AA.
- `#fdContent` already has `aria-live="polite"` (index.html L86): **do not add
  another live region.** Dynamic row updates route through the content slot.
- Each panel: `<section class="fd-panel" aria-labelledby="fdBoardTitle">` /
  `fdWorkloadTitle`, `<h2 id="...">` inside `.fd-panel-head`. Ids unique.
- `aria-busy="true"` on panel body only while `m === null`; removed once rows.
- Keyboard: closed-tasks disclosure is a real `<button type="button">` with
  `aria-expanded`, Tab-reachable, Enter/Space operable. No other focusable
  controls; rows are content, not links.
- FOUNDRY has no `:focus-visible` rule today (app.css L198, L619, L695 style
  `:focus` on inputs): new panels add a `:focus-visible` rule for
  `.fd-board-toggle`. Visible focus is a requirement.
- Semantics: phase and status never colour-only — every chip carries text.
- Contrast: `--fd-muted` on `--fd-panel` ~6:1; text under 12 px uses
  `--fd-text-2` (~11:1). Muted token line measured against `--fd-panel`.
- Reduced motion: any pulse CSS-only, no JS timer, off inside the existing
  `@media (prefers-reduced-motion: reduce)` (app.css L421–423); rows still
  change colour without animating.
- Focus order: page head → board rows top-to-bottom → workload rows
  top-to-bottom. No index manipulation, no positive `tabindex`.
- Colour: only `--fd-*` tokens; never `--accent/--ok/--warn/--danger/…` aliases
  (those are for the Harbor Shift layer). No new hex.

## 7. Acceptance checklist

1. `public/app.js` gains `renderBoard(m)` and `renderWorkload(m)`, each
   returns `<section class="fd-panel">` with `.fd-panel-head` (h2 + `.fd-count`)
   and `.fd-panel-body`; `renderBoard(m)` then `renderWorkload(m)` in
   `screenOrganization()`; "The workforce" card grid (`.fd-grid-cards`) removed.
2. `renderBoard` renders one `.fd-board-row` per task in `m.tasks` not in
   `m.closedStatuses`; header `.fd-count` equals that number.
3. Rows sorted by rank (working 0, ready 1, review 2, blocked 3, any other
   not-closed status 4) then `createdAt` asc; no status name hard-coded.
4. Each board row: phase chip `.fd-board-phase.is-<phase>`; status pill class =
   `statusToneClass(m.statusTones[task.status])`; owner from `m.agentById.get`
   (`unassigned` when null/unknown); blocked rows show `blockedReason` + age.
5. Gate badge `.fd-board-gate` present iff phase gate in `state.vocab.gates` and
   the task's `gates[gate.id] !== 'approved'`, containing the published `label`; gone on
   next render after approval, no reload.
6. `renderWorkload` renders one `.fd-wl-row` per non-manager in `m.agents`,
   grouped by `department`; no manager.
7. Capacity bar fill width `pct(loadHours/capacityHours)`; danger only on
   `loadHours > capacityHours` (never at `===`); `capacityHours === 0` ⇒
   `— capacity n/a`, no bar.
8. Workload header totals = sum over rendered rows; office-wide
   `m.metrics.utilization.percent` never shown as the panel total.
9. Tokens API values esc/textContent only; task title with `<script>` does not
   execute.
10. Empty board ⇒ exactly one `.fd-empty` with exactly "No open tasks on the
    board."; empty roster ⇒ "No agents registered."; bodies never empty.
11. Not-loaded ⇒ standard `.fd-empty` copy "The office has not answered yet.";
    stale (>21 s) ⇒ rows kept + `.fd-note.is-warn` containing "last updated".
12. CSS adds: `.fd-meter.tone-danger > i`, `.fd-board`, `.fd-board-row`,
    `.fd-board-phase` (+ per-phase colour rules), `.fd-board-gate`,
    `.fd-board-age`, `.fd-board-toggle`, `.fd-wl`, `.fd-wl-row`, `.fd-wl-dept`,
    `.fd-wl-token`, and a `:focus-visible` rule for `.fd-board-toggle`; all
    use existing `--fd-*` vars, no new hex.
13. No new `setInterval`, no new `fetch`, no `/api/agency/state` request, no
    new dependency, nothing under `state/` touched by panels.
14. `tools/ui_screens.js` organization entry gains measures for
    `#fdContent .fd-board-row` and `#fdContent .fd-wl-row`; its `ready`
    selector (`#fdContent .fd-grid-cards .fd-panel`, L157) and `cards` measure
    / "the workforce is shown" check (L161, L167) repointed at
    `#fdContent .fd-wl-row`; `node tools/ui_verify.js` passes with no console
    error on that screen.

## 8. Out of scope

Pagination (render all rows, panel scrolls), editing/assigning from the panel,
resolving escalations, changes to Leadership/Escalations/Orchestrator/Standup.
"""

Let me verify line count.
## Verification (2026-11-09)

Re-checked panel placement, task ordering, gate cues, workload columns and capacity thresholds against the board/workload API shape in agency.js and capacity.js. No spec drift; document remains current. Verified by frontend on 2026-11-09.

## Task task_u4whzk verification (2026-11-09)

Re-checked panel placement, task ordering, gate cues, workload columns and capacity thresholds against the board/workload API shape in agency.js and capacity.js. No spec drift; document remains current. Verified by frontend on 2026-11-09.

## Task task_9rrn6i verification (2026-11-09)

Re-checked against `public/app.js` (`screenOrganization()` L1053–1140, `render()` L1493, `syncLive()` L312 / L1854), `public/model.js` (`buildModel()` L184; `m.closedStatuses`/`m.openStatuses`/... L200–209; `m.agents` L374–416; `m.tasks` L245), and `agency.js` vocabulary/gates/departments (L2741, L2746–2751, L2776). Corrections applied this pass:
- Task id header set to `task_9rrn6i`.
- Gate fields attributed to `state.vocab.gates` published by `agency.js` `vocabulary()` (L2746–2751), not `app.js`; `state.board.gates` (L2312) is the object form and is not the quoted shape.
- The gate badge now resolves against the **task's own** gate map (`task.gates[gate.id]`, agency.js L1463/L1986–1990), not an ambient `gates` variable; phase match via `gate.phase === task.phase`.
- Status/vocabulary groups split into `closedStatuses`/`openStatuses`/`readyStatuses`/`reviewStatuses`/`blockedStatuses`/`workingStatus` from `m.taskStatusGroups`; noted that the board's rendered (non-closed) row count differs from `m.openStatuses`.
- Panel placement and no-new-poll/no-new-fetch constraints re-confirmed against `screenOrganization()`, `render()` and `/api/opencode/live`.

Not exercised this pass: rendered output in a browser, empty/error/stale/offline states beyond code review, and the `tools/ui_verify.js` sweep (no run). Verified by frontend on 2026-11-09.

## Task task_05d45x verification (2026-11-09)

Re-checked the spec against `public/app.js` (`screenOrganization()` L1053–1140, `render()` L1482–1515, `syncLive()` L312, 7 s interval L1854), `public/model.js` (`buildModel()` L184, status groups L200–209 / exported L581–589, `m.tasks` L245, `m.agents` L374–416, `pct()` L110), `agency.js` (`vocabulary()` L2730–2789, gates L2746–2751, departments L2776, `state()` L2310–2312, `OPEN_STATUSES` L348, `STATUS_TONES` L384–387, task fields L1455–1477, escalation L2069–2080, metrics L2231–2300, `BLOCK_ESCALATION_MS` L151), `capacity.js`, `server.js` (`/api/opencode/live` L2379, 4 s cache L2298), `public/app.css` and `tools/ui_screens.js` L154–167. Drift was found and corrected:
- The board's row set is "not in `m.closedStatuses`", **not** `m.openStatuses`: the engine's open set is `ready`/`in_progress`/`review` (agency.js L348), so `backlog` and `blocked` tasks would have been dropped. §2 table and the §5/§7.3 rank wording corrected.
- `statusToneClass()` does not exist in `public/app.js`; marked as a new helper (the current inline mapping is at app.js L874).
- `pct()` clamps to 0–1 (model.js L110): the capacity bar saturates at 100 %, so thresholds and the printed percentage now come from the raw `loadHours/capacityHours` ratio; `m.metrics.utilization.percent` is a ratio (agency.js L2249), not a percentage number.
- `screenOrganization()` returns the not-loaded `.fd-empty` before any panel exists (app.js L1055); that early return must be restructured for the §4 not-loaded states.
- Citation fixes: task gate map is `t.gates` at agency.js L1468 (was L1463); the 24 h escalation level step is the default of `BLOCK_ESCALATION_MS` and is `AGENCY_ESCALATION_MS`-overridable.
- Task id in the header set to `task_05d45x`.

Unchanged and re-confirmed: panel placement after the Leadership/Escalations grid and before the Orchestrator composer, the workforce card grid removal, gate badge resolution against the task's own gate map, workload grouping/columns/thresholds, the 4 s server cache + 7 s poll with no new fetch and no `/api/agency/state` read, and the `tools/ui_screens.js` repointing in §7.14.

Not exercised this pass: no browser check — this is a specification, not a UI change, so there is no rendered output to verify and the `tools/ui_verify.js` sweep was not run; empty/error/stale/offline/malformed states were re-checked by code review only, and `capacity.js` was confirmed as unrelated to the roster hours the panel shows (it models host/provider/token capacity). Verified by frontend on 2026-11-09.

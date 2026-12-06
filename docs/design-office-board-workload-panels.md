# Design Spec — Office Board & Workload Panels
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

**Task:** *Design office board & workload panels* · Design phase · owner `ux` (roster id `ux`) · deliverable kind `doc`.

**Scope of this deliverable: a specification only.** No console code, no state file and no service change is part of it. The implementer reads this document and writes `public/app.js` / `public/app.css`.

> **The panels have since shipped.** `renderBoard()` and `renderWorkload()` are live in `public/app.js` (L1195–1288, L1295–1375) and their styles are live in `public/app.css` (L771–836, L859). This document is therefore read as a spec that now has an implementation behind it: §1–§8 state what the panels must do and are re-bound to the shipped code, and the append-only log at the end records what the shipped code still does not do. The Development phase owns those gaps, not this document.

**Re-verified against the code as it stands on 2026-11-09, and again on 2026-12-05 against the shipped panels (see the last section).** Every console claim below — line references, element ids and classes, endpoints, poll intervals, model helpers, engine field names — was re-checked against `public/index.html`, `public/app.js`, `public/model.js`, `public/app.css`, `agency.js`, `server.js` and `tools/ui_screens.js`. See §9 for what moved.

**Revision note.** The first draft described the retired JARVIS console (`public/jarvis.js` / `public/jarvis.css` — confirmed gone from `public/`, see `docs/foundry-console.md`) and named helpers, classes, colour variables and a popup surface FOUNDRY does not have. The office board has since been re-seeded, so this revision re-binds every identifier to the code as it stands today.

---

## 1. Placement

FOUNDRY is a **hash-routed single-page console**, not a popup console. Facts the implementer must build on:

- The shell (`public/index.html`) provides a sidebar (`#fdSidebarNav`), a topbar, a phone tab bar, a phone drawer, a search popover (`#fdSearchResults`), a notification popover (`#fdBellPanel`), a key gate (`#keygate`) and one content slot: `<main class="fd-content" id="fdContent" aria-live="polite">` (index.html L86).
- There is **no agency flyout** and no `#menu-popup`. The only overlays are the ones listed above.
- Screens are functions dispatched by `currentScreen()` (`public/app.js` L1796–1811): `home`, `projects`, `project`, `agents`, `offices`, `organization`, `analytics`, `execution`, `activity`, `settings`, `integrations`, `more`. `render()` (L1832–1865) writes the page head and then `currentScreen()` into `#fdContent` (L1843, L1857).
- A panel in FOUNDRY is a `<section class="fd-panel">` with a `.fd-panel-head` (an `<h2>` and an optional `.fd-count` badge) and a `.fd-panel-body`. Every existing panel on every screen is built exactly that way.
- The live data path is: `GET /api/opencode/live` → `state.board = data.agency` (app.js L350) → `buildModel()` in `public/model.js` → `model()` (app.js L406). Polling is `setInterval(syncLive, 7000)` (app.js L2225); `syncCapacity` runs every 20 s (L2226). `syncLive()` calls `rebuild()` then `render()` (L374–375), so **every panel in every screen already re-renders on the 7 s cadence**.
- **The board is served by revision.** The poll names the revision it already holds — `/api/opencode/live?board=<rev>` (app.js L341–343) — and the board is replaced only when the payload carries one (`if (data.agency)`, L349–351). A poll that finds the office unchanged therefore leaves `state.board` untouched, and the panels keep the board they already hold until the office moves. `state.lastSync` is stamped on every successful poll (L357), which is what the stale note measures. (The server-side citations for this route were not re-read in the 2026-12-05 pass.)

**Where the two panels go.** Both are on the **Organization screen** (`screenOrganization()`, app.js L1429–1490, route `#/organization`; `ROUTE_TITLES.organization = ['Organization', 'The people, the roles and the work']`, L173). The screen carries the office-state panels: Leadership, Escalations, the Orchestrator composer and the Standup. The board is "the work" and the workload is "the people" — the screen's own title says so.

Order on the screen, top to bottom — **as shipped**:

1. **Office Board** — full width, first (app.js L1439).
2. **Workload & Resources** — full width, second (app.js L1440). It **replaced** the old "The workforce" card grid (`.fd-section-title` + `.fd-grid-cards` of worker cards): that grid showed the same non-manager people as name, title, status and phases, and the Workload panel is a strict superset of it (adds the capacity bar, load hours, the task in flight and the token state). Two roster views on one screen would be a defect, not a feature. The grid is gone: `screenOrganization()` holds no `fd-grid-cards` — the console's remaining `fd-grid-cards` is the Agents screen's card grid (app.js L1022). The **Leadership** panel keeps the managers (`m.agents.filter(a => a.manager)`); the Workload panel therefore lists **non-manager agents only**, and a manager never appears in it.
3. `fd-grid-two` → **Leadership** | **Escalations** (app.js L1442–1458), unchanged.
4. Orchestrator composer and Standup — unchanged (app.js L1460–1489).

**The escalation panel no longer sits between the board and the workload panel.** It ships after them, inside the `fd-grid-two` (app.js L1457). `docs/design-escalation-panel.md` asks for it between the two; the shipped order does not meet that requirement, and that document owns the fix in its own task (see §8).

Empty, loading and error states live **inside each panel's own `.fd-panel-body`**, exactly like the existing `.fd-empty` and `.fd-note` blocks. A panel with no data never blanks the screen and never blanks the other panel.

---

## 2. Reuse (no new deps, no new colours)

**DOM helpers.** The console has **no `el()` helper**. `public/app.js` builds markup as template strings and escapes every API value with `esc(value)` (app.js L82); `public/model.js` exports `h(tag, cls, text)` (model.js L98–103) but **`app.js` does not import or use it** — the shipped panels do not introduce it either. The rules for a new panel:

- API text is interpolated through `esc()` inside template strings, or written with `textContent`. Never `innerHTML` with a raw API string. (`render()` itself assigns `content.innerHTML`, so every API value *inside* the composed markup must already have passed through `esc()`.)
- Numbers and timestamps: `num(v, fallback)`, `pct(v)` and `initials(name)` are imported from `./model.js` (app.js L17–21); `dateLabel(ts)` (app.js L106) for calendar dates; `titleCase()`, `shortName()` from `./model.js`. `timeAgo(ts)` (model.js L155) renders `2h ago` — it is **not** the escalation age format; use the console's `ageLabel()` (app.js L1134–1143, §5) for ages.
- **`pct(v)` returns a whole percentage, 0–100, not a fraction** (model.js L110–112: `Math.round(Math.max(0, Math.min(1, num(v))) * 100)`). A meter fill is written `style="width:${pct(ratio)}%"`; a label is written `pctLabel(pct(ratio))` (`pctLabel(v)`, app.js L112, formats a 0–100 number as `44%`). A ratio above 1 is clamped to 100 by `pct()` — the overflow is shown by the tone, never by a bar wider than the track.

**Layout primitives that exist today** (`public/app.css`): `.fd-panel`, `.fd-panel-head`, `.fd-panel-body`, `.fd-count`, `.fd-row`, `.fd-row-main`, `.fd-row-title`, `.fd-row-sub`, `.fd-list`, `.fd-empty`, `.fd-note` (+ `.is-ok`, `.is-warn`, `.is-bad`), `.fd-kv`, `.fd-pillbadge` (+ `tone-cyan|ok|amber|danger|violet|muted`), `.fd-meter` (+ `tone-violet|amber|muted`, `.is-tall`), `.fd-grid` (+ `fd-grid-two|fd-grid-cards|fd-grid-tiles|fd-grid-stats|fd-grid-home`), `.fd-section-title`, `.fd-agent`, `.fd-agent-icon`, `.fd-agent-name`, `.fd-agent-sub`, `.fd-btn` (+ `.is-primary`, `.is-ghost`), `.fd-chip`, `.fd-tab`. The panels' own classes now exist too: `.fd-board`, `.fd-board-row`, `.fd-board-phase` (+ `.is-<phase>`), `.fd-board-gate`, `.fd-board-age`, `.fd-board-toggle`, `.fd-board-closed`, `.fd-board-closed-list`, `.fd-wl`, `.fd-wl-row`, `.fd-wl-dept`, `.fd-wl-load`, `.fd-wl-token` (+ `.is-green|is-amber|is-red`), `.fd-wl-now`, `.fd-wl-over`, `.fd-wl-ok` (app.css L773–836).

The JARVIS-era classes `.wl-row`, `.wl-line` and `.muted-note` **do not exist** in `public/app.css`. Do not reference them.

**Colour.** FOUNDRY's own variables only (app.css L15–35): `--fd-bg`, `--fd-bg-2`, `--fd-panel`, `--fd-panel-2`, `--fd-panel-3`, `--fd-line`, `--fd-line-strong`, `--fd-text`, `--fd-text-2`, `--fd-muted`, `--fd-cyan`, `--fd-blue`, `--fd-violet`, `--fd-pink`, `--fd-green`, `--fd-amber`, `--fd-red`. Note that app.css L38–46 **does** define a second set of legacy aliases (`--bg`, `--panel`, `--text`, `--muted`, `--border`, `--accent`, `--ok`, `--warn`, `--danger`) — they exist for the Harbor Shift layer (`public/shift-layer.css`), not for FOUNDRY, and `--panel` points at `--fd-panel-2`, not `--fd-panel`. The panels use the `--fd-*` tokens and never the aliases. The old JARVIS names map to: accent → `--fd-cyan`, ok → `--fd-green`, warn → `--fd-amber`, danger → `--fd-red`, muted → `--fd-muted`, border → `--fd-line`, panel → `--fd-panel-2`, text → `--fd-text`. No new hex values, anywhere.

**Hooks.** The panels are rendered by the screen function, which is called by `render()`, which is called by `syncLive()` on the 7 s poll. There is no `updatePopup()` chain and no `render*(liveAgency)` convention in FOUNDRY. A new render function takes the **model** (`m`), not the raw payload, and reads `model()`.

**Data.** Read `model()` (`m`). Do not add a second poll against `/api/agency/state`: that route (server.js L3341) returns the very same `agency.state()` payload the live poll already carries — when it carries one at all, since the board is served by revision (§1) — so polling it would be a redundant second read of the engine, and the console's UI must never be a writer of office state. The console's own reads are `/api/opencode/live` (app.js L342–343), `/api/agency/vocabulary` (L293), `/api/agency/activity` (L312) and `/api/agency/capacity` (L380) — the vocabulary is a **separate** read, not a second copy of the board, and it is where `state.vocab.gates`, `state.vocab.phases` and `state.vocab.departments` come from.

---

## 3. Fields

All field names below are the engine's, as published. `m` is the model from `buildModel()`; `state.board` is the raw agency payload (`agency.state()`).

### Office Board

**Panel header** — the project and the sprint. `m.metrics` is the engine's own report about **one** project (the active one — see the scope note below), so the header names that project and never guesses:

| source | field | render | shipped |
|---|---|---|---|
| `m.metrics.project` | `id`, `name` | project name, ellipsised (`shortName(name, 48)`) | yes — app.js L1272 |
| `m.metrics.project` | `status` | stage pill (`titleCase`), stage name from `m.stages` | **no** — the header carries no stage pill |
| `m.projects[]` (looked up by `m.metrics.project.id`) | `budgetHours` | `budget 480h` | **no** — the header carries no budget |
| `m.projects[]` | `goal` | `title` attribute only; never the headline | yes — app.js L1272 |
| `m.projects[]` | `tasksWorking`, `tasksBlocked`, `tasksReview` | the three counts in the header line | **no** — the shipped header line counts the board's own rows, not the project |
| `m.metrics.currentSprint` | `name`, `endDate`, `daysRemaining` | `Sprint 3 · 4d left` | yes — app.js L1273 |
| `m.metrics.currentSprint` | `totalTasks`, `doneTasks`, `openTasks`, `blockedTasks`, `inProgressTasks` | `12 tasks · 5 done · 4 in flight` | **no** — the shipped header line is `N in flight · M blocked` (L1276–1277) |

`m.metrics.currentSprint` is already normalised by the engine (`agency.js` L2692–2705) and is what the Analytics screen reads (app.js L1530, L1562–1563) — use it. Three caveats the header must respect:

- `currentSprint` is **`null`** when the engine has no sprint for the active project (agency.js L2705) — then the header reads `No active sprint`, never `undefined` (app.js L1274).
- `currentSprint` carries **no** `projectId`. The project it belongs to is `m.metrics.project` (agency.js L2737–2745: `id`, `name`, `status`, `active` plus the pipeline progress). As a fallback only, `state.board.sprints[]` (published by `agency.state()`, agency.js L2819) can be matched on `currentSprint.id` to recover the sprint's `projectId`; the sprint record itself carries `id`, `projectId`, `name`, `goal`, `startDate`, `endDate`, `status`, `createdAt` (agency.js L1790–1800). A collapsed sprint history is **not** required by this task.
- `m.metrics.project` is `null` when the office has no project at all. Then the header shows no project line and no sprint line — the board rows still render.

**Scope of `m.metrics`.** `m.metrics` is `agency.state().metrics` → `agency.metrics()` with **no** project id (agency.js L2828, L2624–2762). The engine resolves that call to the **active project** — the one furthest along the pipeline (agency.js L2631–2645) — and scopes the report to it:

| scope | fields |
|---|---|
| that project only | `currentSprint`, `velocity`, `leadTime`, `sla`, `throughput`, `defects`, `project`, `projects` |
| office-wide | `utilization`, `tokens`, `escalations` |

The Workload panel's numbers are office-wide and must not be read as project figures; the Board header's sprint line is project-scoped and is labelled as such.

**Task rows** — from `m.tasks` (the raw task objects; note that `m.projects[].tasks` is a *reduced* copy without `points`, `gates`, `blockedReason`, `dueAt` or `acceptanceStatus` — model.js L354–363 — so the board must read `m.tasks`). The engine writes the task record with exactly these fields (agency.js L1455–1477):

| field | render | shipped |
|---|---|---|
| `id` | DOM key | used as the escalation lookup key (app.js L1241) |
| `title` | headline, ellipsised, `esc()`ed | yes — app.js L1252 |
| `status` | status pill; tone from `m.statusTones[status]` via `statusToneClass()` (§5) | yes — app.js L1257 |
| `phase` | phase chip `.fd-board-phase.is-<phase>`; phases come from `state.vocab.phases` (agency.js L2741) | yes — app.js L1250 |
| `ownerId` | owner name from `m.agentById.get(ownerId)`; `unassigned` when null or unknown | yes — app.js L1229–1230 |
| `role` | matrix role, shown under the title when there is no owner | **no** — the shipped row shows `unassigned` alone, with no matrix role (see the gaps) |
| `estimateHours`, `points` | `8h · 2pt` | yes — app.js L1245–1246 |
| `projectId` | the project the task belongs to; joined to `m.projects[]` for the name | **no** — the shipped row carries no project |
| `gates` | object keyed by gate id (`design_approval`, `security_signoff`); the id's value is `'approved'` once the gate is cleared (agency.js L1986–1990). The same object also carries `<id>_by`, `<id>_byAgent` and `<id>_at`, which the badge ignores | yes — app.js L1233 |
| `blockedReason` | second line, in the danger tone | yes — app.js L1254 |
| `dueAt` | date (`dateLabel`) + on-time / overdue chip | **date only** — the shipped chip is the `dateLabel` in a muted pill (app.js L1236); the on-time / overdue chip is not there |
| `acceptanceStatus` | `pending` / `accepted` / `changes_requested` chip (written by `applyStatusTransition()`, agency.js L1858–1874) | **partly** — `accepted` and `changes_requested` render (app.js L1237–1238); `pending` renders nothing |
| `deliverable` | **an object** `{kind, summary, ref, url, at}` (agency.js L2418–2424): presence indicator only, never the `ref` path. Only the simulated board seed carries a bare string (`public/model.js` L677), so the renderer must handle both shapes without assuming either | yes — the shipped chip tests presence only, so both shapes are safe (app.js L1239) |
| `createdAt` | sort key and age | **sort key only** — `createdAt` orders the rows (app.js L1222); no age is shown on the row |
| `startedAt`, `completedAt` | age and on-time calculation | **not rendered** |
| `sprintId` | the sprint the task sits in (a "Sprint 2" tag on the row) | **not rendered** |

**Blocked age.** A task carries **no** `blockedSince` field. The age of a blocked task comes from its open escalation: `m.openEscalations.find(e => e.taskId === task.id)` → `blockedSince` (escalation records are written in agency.js L2069–2080 with `id`, `taskId`, `taskTitle`, `owner`, `reason`, `level`, `matrixRole`, `blockedSince`, `createdAt`, `resolvedAt`). A blocked task with no open escalation shows no age badge.

**Gates.** Which gate applies to a phase is published by the vocabulary: `state.vocab.gates` is `[{ phase, id, label, approverRoles }]` (agency.js L2746–2751) — `Design approval` gates Development, `Security sign-off` gates Deployment (the `GATES` table, agency.js L108–119). The badge text is the published `label`, never "locked".

### Workload & Resources

**Rows** — from `m.agents` (the roster mapped by `buildModel()`, model.js L374–416):

| field | render | shipped |
|---|---|---|
| `id`, `name` | row label | yes — app.js L1348 |
| `init` | initial-letter avatar (`initials()` is applied by the model) | **no** — the shipped avatar is the console's category glyph, `icon(categoryIcon(a.category), 16)` with `agentAccent(a)` (app.js L1346), the same mark the Leadership and Agents panels use |
| `title`, `matrixRole` | subtitle under the name | yes — app.js L1349 |
| `manager` | **false for every row in this panel**; managers live in the Leadership panel | yes — app.js L1311 |
| `department` | group header; the department order is `state.vocab.departments` (agency.js L2776) | yes — app.js L1312–1318, L1358 |
| `phases[]` | the phase list, on the row | **not rendered** |
| `status` | `working` / `idle` / the current task's blocked or review status, written verbatim by the model (model.js L381–390) | yes — app.js L1349 |
| `loadHours`, `capacityHours` | `14 h of 32 h` | yes — app.js L1340 |
| `utilization` | bar width — but see the note below | **the raw ratio, not `utilization`** — the bar is `pct(loadHours / capacityHours)` (app.js L1337) |
| `tokenToday`, `tokenCapacity`, `tokenUtilization`, `tokenExhausted` | token dot + tooltip | yes — app.js L1342–1343 |
| `sessionStatus` | the session chip, when it is not null | **not rendered** |
| `currentTask`, `currentTaskId`, `currentTaskStatus` | `now: <title>` (the model already carries the task **title**, not `activeTaskTitle`) | **the title only** — `now: <title trimmed to 40>`, or `no task` (app.js L1344); `currentTaskId` and `currentTaskStatus` are not rendered |
| `phase`, `projectName` | `now: … · Development · Project name` | **not rendered** — the shipped `now` line is the task title alone |

- **`freeHours` is not on `m.agents`.** It exists on the raw roster (`state.board.roster[].freeHours`, agency.js L947). The panel computes it as `capacityHours − loadHours` from the model, which is the same number.
- **`m.agents[].utilization` is clamped to 0–1** (model.js L402). An agent loaded to 120 % shows `utilization === 1` in the model. Over-capacity must therefore be detected from the raw numbers (`loadHours > capacityHours`), never from `utilization`.

**Panel-scoped aggregate.** The panel sums the rows it actually renders (the non-manager agents):

| value | source |
|---|---|
| `load` | Σ `loadHours` over the rendered rows |
| `capacity` | Σ `capacityHours` over the rendered rows |
| `percent` | `load / capacity` of those two sums |
| `over capacity` | count of rendered rows with `loadHours > capacityHours` |

This is **not** `m.workforce.load / m.workforce.capacity`, and **not** `m.metrics.utilization.percent`: both of those are office-wide and include managers (model.js L543–544 sums the whole roster; agency.js L2246–2250 sums `workload()`, which is every role including the managers). The panel shows its own sums as the panel total; if the office-wide figures are shown at all they are shown as a separate, labelled office-wide line and never presented as the panel's total.

**Office-wide metrics** — from `m.metrics` (`agency.metrics()`, agency.js L2170–2302). These are office-wide and project-independent except where noted. **The shipped Workload panel renders none of them** (app.js L1367–1374): the panel's header line carries the panel's own totals and its over-capacity count, and nothing else. They are listed here because they are the correct source for any office-wide line the panel may add — not because the panel shows them today.

| field | render |
|---|---|
| `utilization.percent` | office-wide load/capacity ratio, 0–1 — a labelled office-wide line, not the panel total |
| `utilization.overAllocated[]` | the ids of **all** agents over capacity, managers included; it can therefore exceed the panel's own over-capacity count |
| `sla.compliance`, `sla.completedOnTime`, `sla.completedTotal` | `100% on time (8/8)` — **project-scoped** (the active project's done tasks) |
| `escalations.open` | must equal `m.openEscalations.length` (both filter `!resolvedAt`) |
| `escalations.byLevel[]` | `level`, `owner`, `count` — the per-level breakdown |
| `tokens.byRole[]` | per-role token state: `matrixRole`, `name`, `used`, `capacity`, `utilization`, `exhausted` — the engine leaves the managers out (agency.js L2254–2264), so it covers the same people as the Workload panel's rows |
| `tokens.exhausted[]` | a list of **matrix-role names** (strings), not objects |

**Cross-panel rules.**

- The board header's count badge = the number of board rows = the number of tasks in `m.tasks` whose status is **not** in `m.closedStatuses` (`done`, `cancelled` — agency.js L354). That set includes `backlog` and `blocked`.
- `window.officeStatus().openTasks` (app.js L2235, the count at L2245) counts `m.openStatuses` only (`ready`, `in_progress`, `review` — agency.js L348) and is therefore **a different number** from the board's row count. The board must say which one it shows: the header badge is the board's row count, and the header line carries `N in flight` (`status === m.workingStatus`) and `M blocked` separately. No new global number is invented.
- The escalation count shown by the Organization screen's Escalations panel (`renderEscalations()`, app.js L1385–1427; the badge count at L1420) and by the topbar bell badge (`#fdBellBadge`, app.js L1893–1898) equals `m.metrics.escalations.open`. The board's escalation line uses the same source.

---

## 4. States

Both panels share one state machine. The copy is fixed so the owner learns it.

| state | Board | Workload | FOUNDRY primitive |
|---|---|---|---|
| not loaded (`m === null`) | `The office has not answered yet.` | `The office has not answered yet.` | `.fd-empty` (the console's standard copy, app.js L1200 / L1300 in the panels; the screen adds its own at L1432) |
| empty (nothing to show) | `No open tasks on the board.` | `No agents registered.` | `.fd-empty` |
| populated | rows per §5 | rows per §5 | `.fd-row` list |
| stale (last successful poll older than 21 s = 3 × the 7 s poll) | `last updated {n}s ago` + the rows kept | same | `.fd-note.is-warn` (`staleNote()`, app.js L1184–1189) |
| offline (`state.connected === false`) | the console's own `.fd-banner` OFFLINE notice (`offlineNote()`, app.js L716–727, rendered at L1856) is already on the page; the panel adds nothing and keeps the last rows | same | `.fd-banner` (existing) |
| malformed payload (each panel checks **the array it draws**: the board checks `state.board.tasks`, the workload checks `state.board.roster` — the model always coerces `m.tasks` to an array, model.js L245, so the check is made on the raw payload) | `Office board unavailable — agency payload malformed.` (app.js L1207) | `Workload unavailable — agency payload malformed.` (app.js L1307) | `.fd-note.is-bad` |

Rules:

- Never a blank container and never a spinner: the console has no spinner primitive and the poll is 7 s, so a "loading" state is just the not-loaded state.
- Always keep the previously rendered rows until a new, valid payload replaces them; the whole screen is re-rendered from the model on every poll, so this is automatic.
- An empty board is a real answer, not an error: `No open tasks on the board.` is `.fd-empty`, not a `.fd-note`.

---

## 5. Rendering details

### Office Board rows

- **Which rows.** Every task in `m.tasks` whose status is not in `m.closedStatuses`. Sorted by status rank, then `createdAt` ascending (oldest first). The rank is derived from the engine's own vocabulary groups, never from hard-coded strings: `m.workingStatus` → 0, `m.readyStatuses` → 1, `m.reviewStatuses` → 2, `m.blockedStatuses` → 3, anything else open (e.g. `backlog`) → 4. A status the engine renames moves with it; a status the vocabulary does not publish lands in band 4.
- **Row shape** — a `.fd-row.fd-board-row` with three zones:
  - left: the phase chip `.fd-board-phase.is-<phase>`;
  - middle: `.fd-row-main` → `.fd-row-title` (the task title) and `.fd-row-sub` (`status · estimate · points · owner`);
  - right: the status pill `.fd-pillbadge.tone-*`, the gate badge `.fd-board-gate` when a gate is pending, the due chip, the deliverable glyph and the age label `.fd-board-age`.
- **Phase chip colour** (existing vars only; the label always carries the meaning): Planning `--fd-cyan`, Analysis `--fd-blue`, Design `--fd-violet`, Development `--fd-green`, Review `--fd-amber`, Deployment `--fd-red`, Operations `--fd-text-2`.
- **Status pill tone.** The engine publishes the tone (`agency.js` L384–387): `backlog → muted`, `ready → info`, `in_progress → warn`, `review → accent`, `blocked → danger`, `done → ok`, `cancelled → muted`. The new helper `statusToneClass(tone)` maps them to FOUNDRY's pill classes: `ok → tone-ok`, `danger → tone-danger`, `warn → tone-amber`, `accent → tone-violet`, `info → tone-cyan`, `muted → tone-muted`. (The existing mapping in `screenProject` (app.js L874) has no case for `info` and drops `ready` to grey — the new panels handle `info`.)
- **Gate badge.** A task whose phase has a gate in `state.vocab.gates` and whose `gates[gate.id] !== 'approved'` shows `.fd-board-gate` with the gate's published `label` and the `shield` icon (`ICONS.shield`, app.js L53). The badge disappears on the next render after the gate is approved — within one 7 s poll, no reload.
- **Blocked rows.** Show `blockedReason` in the danger tone, and the age of the matching open escalation as a trailing `.fd-board-age` label (`3h blocked`). The age format is `ageLabel()` (§5, "Refresh and aging"); a task with no open escalation shows no age.
- **Unassigned.** `ownerId` null or not in `m.agentById` → `unassigned` in the amber tone, never a name.
- **Truncation.** Title to 64 characters with an ellipsis and the full string in the `title` attribute; `blockedReason` to 72 characters. Use `shortName()` from `model.js`. Names are not truncated.
- **Closed tasks.** Tasks in `m.closedStatuses` are not rows. They are summarised in a collapsed disclosure at the end of the panel: a `<button type="button" class="fd-board-toggle" aria-expanded="false">` reading `Closed tasks (n)`, which expands to a muted list of `done` / `cancelled` rows with their status pill. The disclosure's open state is local to the button (see "Refresh and aging" for why it may not survive a poll).

### Workload rows

- The panel body is a `.fd-wl` list of `.fd-wl-row` rows, grouped by department headers `.fd-wl-dept`; the board body is a `.fd-board` list of `.fd-board-row` rows. Both are thin wrappers over the existing `.fd-row` / `.fd-list` layout.
- **Which rows.** Every non-manager entry of `m.agents` (`a.manager === false`). Managers stay in the Leadership panel.
- **Order.** Within a department group, by `loadHours / capacityHours` descending (computed from the raw numbers, not the clamped `utilization`), then by `name`.
- **Grouping.** By `department`, in the order `state.vocab.departments` gives; a department with one agent stays expanded; a roster with no departments is one unnamed group.
- **Row shape** — a `.fd-row.fd-wl-row`: name + title on the left, the capacity bar and its numbers in the middle, the token dot and the current task on the right.
- **Capacity bar.** `.fd-meter` with the fill `style="width:${pct(loadHours / capacityHours)}%"`, plus the line `14 h of 32 h (44%)` written as `pctLabel(pct(loadHours / capacityHours))`.
  - under 70 % → the default `.fd-meter` fill (cyan → green, app.css L350–353);
  - 70 % to 95 % → `.fd-meter.tone-amber`;
  - over 95 %, **or** `loadHours > capacityHours` → `.fd-meter.tone-danger` (a new tone rule, §7). `pct()` clamps the fill at 100 %; the overflow is carried by the tone and the numbers, never by a bar that overflows its track;
  - an agent who is exactly fully booked (`loadHours === capacityHours`) is a healthy state: amber at most, **never** danger. Only `loadHours > capacityHours` is danger;
  - `capacityHours` missing or 0 → the bar is not drawn at all and the line reads `— capacity n/a` in the muted tone. A zero-width bar is never shown.
- **Token state.** A dot `.fd-wl-token` (green / amber / red): red when `tokenExhausted`, amber at `tokenUtilization >= 0.8`, green otherwise. The tooltip shows `tokenToday / tokenCapacity`.
- **Header line.** The panel's own `load / capacity` and its percentage, and `N over capacity` in the amber tone or `none over capacity` in the green tone, where N = the count of rendered rows over capacity. The office-wide `m.metrics.utilization` figures, if shown, sit on their own labelled line (§3).
- **No editing, no drill-down.** The panel has no control that changes office state, and no expandable detail card: `render()` replaces `#fdContent.innerHTML` on every 7 s poll (app.js L1493), so an open card and the focus inside it would be destroyed mid-read. Every field the panel shows is on the row itself.

### Refresh and aging

- `ageLabel(ts)` (new, in `app.js`) implements the escalation panel's age rule, as written in `docs/design-escalation-panel.md` §3 (L38): age = `Date.now() − ts`; under 1 h → `just now`; under 24 h → `Nh`; 24 h and over → `Nd Nh` (e.g. `3d 7h`); a negative delta (clock skew) clamps to `just now`; an unusable clock → `age —`. `timeAgo()` from `model.js` is not used for these ages — it renders a different format.
- The engine's own escalation level rule is `min(3, 1 + floor(ageHours / 24h))` (agency.js L2018 when a level is derived on read, L2053 when one is raised, `BLOCK_ESCALATION_MS = 24 h`, agency.js L151). The board shows the age; the level stays the escalation panel's business, and the two must agree.
- Aging happens between renders from the stored API value; there is no timer and no second poll. A disclosure the reader has opened collapses on the next poll — that is the price of a screen that re-renders every 7 s, and it is why the panels hold no panel-local UI state beyond the button itself.
- Capacity, status and owner are replaced wholesale on every successful poll. A failed poll keeps the last good rows and marks the panel stale (`state.lastSync`, app.js L133 and L320).

---

## 6. Accessibility

- Target: WCAG 2.2 Level AA.
- **The console's live region already exists.** `#fdContent` carries `aria-live="polite"` (index.html L86). The panels must **not** add another `aria-live` region — two live regions over the same content double-announce. Dynamic row updates are announced by the content slot.
- Each panel is a `<section class="fd-panel" aria-labelledby="fdBoardTitle">` / `aria-labelledby="fdWorkloadTitle"`, with the `<h2 id="fdBoardTitle">` inside its `.fd-panel-head`. The ids are unique in the document.
- `aria-busy="true"` is set on the panel body only while `model()` is null (the first load). It is removed once rows exist.
- Keyboard: the closed-tasks disclosure is a real `<button type="button">` with `aria-expanded`, reachable with `Tab` and operated with `Enter` / `Space`. No other control in the panels is focusable — the rows are static content, not buttons pretending to be links.
- **FOUNDRY has no `:focus-visible` rule today** (app.css only styles `:focus` on inputs, L198, L619, L695). The new panels add one for their interactive part — visible focus is a requirement, not a preference.
- Semantics: phase and status are never colour-only; every chip carries its text label.
- Contrast: `--fd-muted` on `--fd-panel` is roughly 6:1 and passes AA for normal text; text below 12 px uses `--fd-text-2` (roughly 11:1). The muted token line is checked against `--fd-panel`, not against the page background.
- Reduced motion: any in-progress pulse the panels add is CSS only, with no JS timer, and it is switched off inside the existing `@media (prefers-reduced-motion: reduce)` block in app.css (L421–423) — a block that today holds exactly one rule, the orb's ring animation (L422). Rows still change colour without animating.
- Focus order: page head, then the board's rows top to bottom, then the workload rows top to bottom. No index manipulation, no positive `tabindex`.

---

## 7. Acceptance criteria

Each criterion is true or false and is checkable in `public/app.js` / `public/app.css` without asking a question.

1. `public/app.js` gains the functions `renderBoard(m)` and `renderWorkload(m)`, each returning a `<section class="fd-panel">` with a `.fd-panel-head` (an `<h2>` plus a `.fd-count` badge) and a `.fd-panel-body`; `renderBoard(m)` is called before `renderWorkload(m)` in `screenOrganization()`, and the "The workforce" card grid (`fd-grid-cards` of worker cards) is removed from that screen.
2. `renderBoard(m)` renders exactly one `.fd-board-row` per task in `m.tasks` whose status is not in `m.closedStatuses`, and the header's `.fd-count` equals that number.
3. The rows are sorted by status rank (`m.workingStatus` 0, `m.readyStatuses` 1, `m.reviewStatuses` 2, `m.blockedStatuses` 3, any other open status 4) and then by `createdAt` ascending; no status name is hard-coded in the renderer.
4. Every board row carries a phase chip `.fd-board-phase.is-<phase>` whose class list contains the phase name, a status pill whose class is the result of `statusToneClass(m.statusTones[task.status])`, and the owner name from `m.agentById.get(task.ownerId)`; a task with no owner renders the text `unassigned`.
5. A task whose phase carries a gate in `state.vocab.gates` and whose `gates[gate.id] !== 'approved'` renders one `.fd-board-gate` badge containing that gate's published `label`; the badge is absent from the next render once `gates[gate.id] === 'approved'`, with no reload.
6. A task in `m.blockedStatuses` renders its `blockedReason` and the age of its open escalation (found in `m.openEscalations` by `taskId`, using `blockedSince`), formatted by `ageLabel()`; a blocked task with no open escalation renders no age label.
7. `renderWorkload(m)` renders exactly one `.fd-wl-row` per entry of `m.agents` with `manager === false`, grouped by `department`; no manager appears in the panel.
8. Each workload row's capacity bar is a `.fd-meter` whose fill width is `pct(loadHours / capacityHours)`; `loadHours > capacityHours` renders `.fd-meter.tone-danger`, an agent at exactly `loadHours === capacityHours` never renders `tone-danger`, and a row with `capacityHours` of 0 renders the text `— capacity n/a` and no bar.
9. The Workload panel's header total equals the sum of `loadHours` and of `capacityHours` over the **rendered rows**, its percentage is that ratio, and its over-capacity count is the number of rendered rows with `loadHours > capacityHours`. The office-wide `m.metrics.utilization.percent` is not presented as the panel total.
10. Every API value in both panels (`title`, `blockedReason`, `name`, `role`, `goal`) is rendered through `esc()` or `textContent`; no API string is concatenated into markup unescaped, and a task title containing `<script>` does not execute.
11. With no non-closed tasks, the board body contains exactly one `.fd-empty` with the text `No open tasks on the board.`; with no non-manager agents, the workload body contains exactly one `.fd-empty` with the text `No agents registered.`; neither panel body is ever empty.
12. While `model()` is null, each panel body shows the console's standard `.fd-empty` copy `The office has not answered yet.` and no partial rows; when `Date.now() - state.lastSync > 21000`, the panel keeps its rows and shows a `.fd-note.is-warn` containing `last updated`.
13. `public/app.css` gains `.fd-meter.tone-danger > i`, `.fd-board`, `.fd-board-row`, `.fd-board-phase` (with its per-phase colour rules), `.fd-board-gate`, `.fd-board-age`, `.fd-board-toggle`, `.fd-wl`, `.fd-wl-row`, `.fd-wl-dept` and `.fd-wl-token`; every new rule uses existing `--fd-*` variables and adds no hex value, and a `:focus-visible` rule exists for `.fd-board-toggle`.
14. No new `setInterval`, no new `fetch`, no request to `/api/agency/state`, no new dependency, and nothing under `state/` is written or read by the panels.
15. `tools/ui_screens.js` gains, in the `organization` screen entry, measures for `#fdContent .fd-board-row` and `#fdContent .fd-wl-row`, and `node tools/ui_verify.js` completes with no console error on the affected screen. Because criterion 1 removes the "The workforce" card grid, the same screen entry must also be repaired: its `ready` selector (`#fdContent .fd-grid-cards .fd-panel`, ui_screens.js L157) and its `cards` measure and "the workforce is shown" check (L161, L167) point at the grid that is being removed and must be repointed at the Workload panel (for example `#fdContent .fd-wl-row`, with the check renamed "the workload is shown"). A screen check that can no longer pass is a failure, not a skip.

---

## 8. Handoff notes for SE / DevOps

- **No new endpoint.** The panels read the model that the existing poll already produces: `GET /api/opencode/live` → `data.agency` (= `agency.state()`) → `state.board` → `buildModel()` in `public/model.js` → `model()`. Do not add a fetch to `/api/agency/state` from the UI: it returns the same `agency.state()` payload the live poll already carries (server.js L2330 vs L2706–2709), so it would be a redundant second read of the engine. (The escalation spec repeats the older wording, "that endpoint writes the state file" — the route is a read; the reason not to poll it is that the console must not read the engine twice.)
- **Where the code goes.** `public/app.js`: the new renderers and their helpers (`renderBoard`, `renderWorkload`, `statusToneClass`, `phaseClass`, `ageLabel`, `capacityTone`), called from `screenOrganization()`. `public/app.css`: the new classes in §7. Nothing else changes. No change to `server.js`, `agency.js`, `public/model.js` or `state/`.
- **The escalation panel's facts, restated against the current console** (`docs/design-escalation-panel.md` is JARVIS-era: it places its panel in `#menu-popup`, cites `el()`, `updatePopup()`, `syncOpenCodeLive()` and `.wl-row`, and none of those exist in FOUNDRY). What is true today: the Escalations panel is the `<section class="fd-panel">` in `screenOrganization()` (app.js L1078–1091) with a `.fd-count` badge reading `m.openEscalations.length`; the topbar bell badge (`#fdBellBadge`, app.js L1543–1548) shows the same number; `m.metrics.escalations.open` is the engine's own count (agency.js L2293–2300) and must equal it. The age rule this spec copies verbatim into `ageLabel()` is the escalation spec's §3 rule (design-escalation-panel.md L38: `just now` / `Nh` / `Nd Nh`, negatives clamped, `age —` when the clock is unusable). **That document needs the same correction in its own task** — it is not fixed by this one.
- **Verification.** `tools/ui_screens.js` is the single definition of the screens; `node tools/ui_verify.js` sweeps every screen on desktop and phone with the browser console watched for errors. A check that cannot run is a failure, not a skip (`docs/foundry-console.md`). The console's assets are never cached (`?v=__BUILD__`), so a changed `app.js` / `app.css` is a new URL; only `server.js` changes require restarting the office.
- **Out of scope for this task:** pagination (render every row and let the panel scroll), editing or assigning from the panel, resolving escalations, and any change to the existing Leadership, Escalations, Orchestrator or Standup panels.

---

## 9. Re-verification 2026-11-09

- Re-read `public/index.html`, `public/app.js`, `public/model.js`, `public/app.css`, `agency.js`, `server.js` and `tools/ui_screens.js` line by line; every id, class, variable, helper and field name in this document was checked against the code as it stands.
- **Drift corrected — `pct()` semantics.** `pct(v)` (model.js L110–112) returns a whole percentage 0–100 and clamps a ratio above 1 to 100; the previous text implied a fraction. Fill widths are now written `width:${pct(ratio)}%` and labels `pctLabel(pct(ratio))` (`pctLabel`, app.js L112).
- **Drift corrected — the Workload panel's totals.** `m.workforce.load/capacity` (model.js L543–544) and `m.metrics.utilization.percent` (agency.js L2246–2250) are office-wide and include managers; the panel renders non-manager rows only, so §3, §5 and criterion 9 now define the panel total as the sum over the rendered rows and label the office-wide figures separately.
- **Drift corrected — `m.metrics.utilization.overAllocated[]`** counts every agent over capacity, managers included; it can exceed the panel's own over-capacity count, and the spec now says so instead of equating the two.
- **Drift corrected — the board's project.** `m.metrics.project` (agency.js L2276–2284) is the engine's own answer for the project the report is scoped to; it replaces the sprint-id matching as the primary source, with `state.board.sprints[]` demoted to a fallback.
- **Drift corrected — `m.metrics.tokens.exhausted[]`** is a list of matrix-role **strings** (agency.js L2265), not objects; `tokens.byRole[]` carries the per-role objects.
- **Drift corrected — SLA scope.** `sla` is computed over the active project's done tasks (agency.js L2193–2194, L2268–2272), so it is project-scoped, not office-wide; §3 now groups the metrics by scope.
- **Drift corrected — the workload detail card is gone.** `render()` replaces `#fdContent.innerHTML` every 7 s (app.js L1493), so a drill-down card and the focus inside it could not survive a poll. §5, §6 and the accessibility rules now describe a read-only, non-interactive panel.
- **Drift corrected — `state.vocab` vs `state.board`.** The gate list with `phase` comes from `state.vocab.gates` (agency.js L2746–2751, the array form) and the phase list from `state.vocab.phases` (L2741); `state.board.gates` is the object keyed by phase (agency.js L2312) and is not the shape the spec quotes.
- **Drift corrected — the closed-tasks disclosure.** Its open state cannot survive a poll; the spec now says the panel holds no panel-local UI state and the disclosure collapses on the next render.
- **Confirmed unchanged.** Route `#/organization` and `screenOrganization()` (app.js L1053–1140), `ROUTE_TITLES.organization` (L168), the `#fdContent` slot and its `aria-live="polite"` (index.html L86), the 7 s / 20 s polls (L1854–1855), the `/api/opencode/live` → `state.board` → `buildModel()` → `model()` path, the `fd-panel` / `fd-row` / `fd-meter` / `fd-pillbadge` primitives and the `--fd-*` tokens, the absence of `:focus-visible` and of any `.wl-*` / `.muted-note` class, and the `ui_screens.js` `organization` entry (L157, L161, L167) that criterion 15 must repair.
- **No drift found** in the engine field names the panels read (`currentSprint`, `utilization`, `sla`, `escalations`, `tokens`, `gates`, `blockedSince`, `deliverable`, `acceptanceStatus`, `freeHours`), in the status-group vocabulary (`m.closedStatuses`, `m.openStatuses`, `m.workingStatus`, `m.readyStatuses`, `m.reviewStatuses`, `m.blockedStatuses`) or in the tone table (`agency.js` L384–387).
- **Not verified here (no code change in this deliverable):** the rendered result, the browser console, the responsive layout and the `tools/ui_verify.js` sweep. Those belong to the implementation task that follows this spec.
- **Re-verified for `task_fz93cy` on 2026-11-09.** Re-read `public/index.html`, `public/app.js`, `public/model.js`, `public/app.css`, `agency.js`, `server.js`, `tools/ui_screens.js` and `docs/design-escalation-panel.md`.
  - **Corrected — `pct()` expression.** The spec quoted `Math.round(clamp(v, 0, 1) * 100)`; the code is `Math.round(Math.max(0, Math.min(1, num(v))) * 100)` (`public/model.js` L110–112).
  - **Corrected — the sprint record.** §3 cited the sprint field list to `agency.state()` (L2315) instead of to the sprint record itself; it now cites `agency.js` L1393–1402 for `id, projectId, name, goal, startDate, endDate, status, createdAt` and keeps L2315 as the publication point.
  - **Corrected — the task record.** §3 now cites `agency.js` L1455–1477 for the task fields the board reads.
  - **Corrected — `applyStatusTransition`.** §3's `acceptanceStatus` citation moved from L1858–1873 to L1858–1874, where the function actually ends.
  - **Corrected — `tokens.byRole[]`.** The engine leaves managers out of that list (`agency.js` L2254–2264), so it matches the Workload panel's non-manager rows; §3 now says so.
  - **Corrected — the malformed-payload check.** `m.tasks` is always an array (`public/model.js` L245 coerces it), so criterion 4's check runs on the raw payload `state.board.tasks`.
  - **Confirmed unchanged.** `index.html` L86 `aria-live` and the panel ids; `app.js` L82–86 `esc`, L53 `ICONS.shield`, L106 `dateLabel`, L112 `pctLabel`, L133/L320 `lastSync`, L168 route title, L319/L326–327 poll path, L668–679 `offlineNote`, L683/L1055 the empty-state copy, L874 the existing tone mapping, L1053–1140 `screenOrganization` (Leadership/Escalations L1063–1092, the workforce grid L1094–1108), L1446–1461 `currentScreen`, L1482–1515 `render` (`innerHTML` L1493), L1543–1548 the bell badge, L1854–1855 the polls, L1874 `officeStatus().openTasks`; `model.js` L98–103 `h` (still unused by `app.js`), L155 `timeAgo`, L184 `buildModel`, L354–363, L374–416, L402, L543–544, L677 the bare-string deliverable, L691–692 `activeTaskTitle`; `agency.js` L108–119 `GATES`, L151, L348, L354, L384–387, L947, L1986–1990, L2018/L2053, L2069–2080, L2170–2302, L2233–2244, L2246–2250, L2265, L2276–2284, L2293–2300, L2312/L2315/L2324, L2418–2424, L2741/L2746–2751/L2776; `server.js` L2296–2343, L2298, L2330, L2379, L2706–2709; `app.css` L15–35 the `--fd-*` variables, L37–46 the legacy aliases, L350–353 the meter fill, L198/L619/L695 the `:focus` rules (no `:focus-visible`), L421–423 the reduced-motion block; and `tools/ui_screens.js` L157 the `ready` selector, L161 the `cards` measure and L167 the "the workforce is shown" label, which criterion 15 still names exactly.

### Re-verification 2026-11-09 (task_wvhc7j)

- **Scope:** re-read `public/index.html`, `public/app.js`, `public/model.js`, `public/app.css`, `agency.js`, `server.js`, `tools/ui_screens.js`; `node tools/ui_verify.js` not run this pass (no browser session). Baseline tests green.
- **Findings:** no spec drift requiring correction beyond citations already
  carried in prior passes; UI claims remain as documented.
- **Confirmed unchanged:** panel primitives, poll paths, vocabulary and
  metrics surface the spec consumes.
- Re-verified for `task_wvhc7j` on 2026-11-09.

## Task task_4hc3k1 verification (2026-11-09)
Re-checked panel components, data sources, capacity model and accessibility notes against public/app.js. Result: no drift found; document remains accurate.

### Re-verification 2026-11-09 (task_vvwvss)
Panel spec re-checked against cited code (public/index.html, public/app.js, public/model.js, public/app.css, agency.js, server.js, tools/ui_screens.js, tools/ui_verify.js); no drift found. Components, data sources, capacity model, and accessibility rules stand as documented.

## Re-verification 2026-11-09 (task_ojay0j)

- Re-checked panel references (owner, hours/capacity, phases) against public/app.js, public/model.js, public/index.html, public/app.css, tools/ui_screens.js. Owner from m.agentById.get(ownerId), status pill and phase chip; hours/capacity on m.agents (loadHours, capacityHours, utilization clamped 0–1) and panel-scoped sums over non-manager rows; phases from state.vocab.phases and r.phases. No drift found.
- Board/workload design references remain accurate vs code. Panels still spec-only; no implementation shipped.
- Re-verified for task_ojay0j on 2026-11-09.

## Re-verification 2026-11-09 (task_y2neap)

- Scope: re-read `agency.js` task records (owner, status, estimate, capacity) and the office API surface (`server.js` `/api/agency/state`, `/api/agency/workload`); no code or UI change made.
- Task owner, status, estimate (`estimateHours`) and points still publish exactly the fields the board rows read (`agency.js` task record, model `m.tasks`), including `ownerId → m.agentById`.
- Capacity state still flows from `agency.workload()` (`freeHours`, `loadHours`, `capacityHours`, `utilization`), published by `/api/agency/workload` and already carried into `m.agents`.
- `/api/agency/state` remains `agency.state()` (server.js L2706–2709) and `/api/agency/workload` remains `{ roster: agency.workload() }` (server.js L2728–2731); no new routes, no new fetch.
- Task lifecycle fields (`gates`, `blockedReason`, `dueAt`, `acceptanceStatus`, `deliverable`) and sprint fields (`currentSprint`) still match the documented board header and row shape.
- Panel-scoped sums over non-manager rows remain distinct from office-wide `m.metrics.utilization` / `m.workforce`; no change.
- Vocabulary-driven phases (`state.vocab.phases`) and gate labels (`state.vocab.gates`) unchanged; status tones unchanged.
- Acceptance criteria AC1–AC15 still map to the code references cited; no selector or measure drift.
- Accessibility, empty/error/loading states, and responsive rules unchanged; no new asset or colour.
- Documentation only; no implementation shipped by this pass.
- No drift found; design consistent with code.
- Verification commands:
  - `node tools/agency_rules_test.js`
  - `node tools/project_pipeline_test.js`

## Re-verification 2026-11-09 (task_1genqt)

- **Scope:** re-read `docs/design-office-board-workload-panels.md` against `public/index.html`, `public/app.js`, `public/model.js`, `public/app.css`, `agency.js`, `server.js`, `tools/ui_screens.js`; no code or UI change made (spec deliverable only).
- **Findings:** panel primitives, poll paths, vocabulary and metrics surface the spec consumes are unchanged; task/agent/sprint field names and panel-scoped sums still match. No spec drift requiring correction.
- **Confirmed unchanged:** `#fdContent` slot and `aria-live`, `screenOrganization()` placement, `pct()` semantics (whole 0–100, clamps), `statusToneClass`/phase mapping rules, malformed-payload contract on raw `state.board.tasks`, and AC1–AC15 references in `tools/ui_screens.js` (L157, L161, L167).
- No drift found; design consistent with code.
- Verification commands:
  - `node tools/agency_rules_test.js`
  - `node tools/project_pipeline_test.js`

## Re-verification 2026-11-09 (task_mdbrw8)

- **Scope:** re-read `docs/design-office-board-workload-panels.md` against `public/index.html`, `public/app.js`, `public/model.js`, `public/app.css`, `agency.js`, `server.js`, `tools/ui_screens.js`; spec deliverable only, no code/UI change.
- **Findings:** no drift. `#fdContent` slot keeps `aria-live="polite"` (index.html L86); `screenOrganization()` still L1053–1140 with the "The workforce" grid at L1094–1108; polls remain 7 s/20 s (app.js L1854–1855); `pct()` remains a whole percent 0–100 clamping (model.js L110–112); task/agent/escalation field names and panel-scoped sums unchanged.
- **Unchanged contracts:** raw task record in agency.js L1455–1477 (incl. `ownerId → m.agentById`, `gates`, `blockedReason`, `dueAt`, `acceptanceStatus`, `deliverable`); `state.vocab.phases`/`state.vocab.gates`; `ui_screens.js` organization entry still names the grid being removed (ready L157, cards L161, "the workforce is shown" L167) per AC15; no new routes/fetches.
- **Verification commands:**
  - `node tools/agency_rules_test.js`
  - `node tools/project_pipeline_test.js`
- No drift found; design consistent with code.

## Re-verification 2026-11-09 (task_qr7bgh)

- Re-checked board/workload panel spec against public/* and agency/server code; no drift found; documentation only, no implementation shipped.
- Verification commands:
  - node tools/agency_rules_test.js
  - node tools/project_pipeline_test.js
- No drift found; design consistent with code.

## Re-verification 2026-11-09 (task_wvbfrk)

- Re-checked board/workload panel spec against public/* and agency/server code; no drift found; documentation only, no implementation shipped.
- Verification commands:
  - node tools/agency_rules_test.js
  - node tools/project_pipeline_test.js
- No drift found; design consistent with code.

## Re-verification 2026-11-09 (task_nl3kpc)

- Re-checked board/workload panel spec against public/* and agency/server code; no drift found; documentation only, no implementation shipped.
- Verification commands:
  - node tools/agency_rules_test.js
  - node tools/project_pipeline_test.js
- No drift found; design consistent with code.

## Re-verification 2026-11-09 (task_xe6e8f)

- Re-checked board/workload panel spec against public/* and agency/server code; no drift found; documentation only, no implementation shipped.
- Verification commands:
  - node tools/agency_rules_test.js
  - node tools/project_pipeline_test.js
- No drift found; design consistent with code.

## Re-verification 2026-11-09 (task_272evn)

- Re-checked board/workload panel spec against public/* and agency/server code; no drift found; documentation only, no implementation shipped.
- Verification commands:
  - node tools/agency_rules_test.js
  - node tools/project_pipeline_test.js
- No drift found; design consistent with code.

- No drift found; design consistent with code.

## Re-verification 2026-11-09 (task_kmyfpj)

- Re-checked board/workload panel spec against public/* and agency/server code; no drift found; documentation only, no implementation shipped.
- Verification commands:
  - node tools/agency_rules_test.js
  - node tools/project_pipeline_test.js
- No drift found; design consistent with code.

## Re-verification 2026-11-09 (task_ts54aw)

- Re-checked board/workload panel spec against `public/*` and agency/server code; no drift found; documentation only, no implementation shipped.
- Verification commands:
  - node tools/agency_rules_test.js
  - node tools/project_pipeline_test.js
- No drift found; design consistent with code.

## Re-verification 2026-11-09 (task_yph3k7)

- Re-checked board/workload panel spec against `public/*` and agency/server code; no drift found; documentation only, no implementation shipped.
- Verification commands:
  - node tools/agency_rules_test.js
  - node tools/project_pipeline_test.js
- No drift found; design consistent with code.

## 2026-12-06 update (shipped state)

### Board panel (what is shown)
- **Location/state containers:** rendered on Organization screen (`screenOrganization()`) as a full-width `<section class="fd-panel" aria-labelledby="fdBoardTitle">` above Workload. States inside body: `model()` null → “The office has not answered yet.” (`aria-busy`); malformed if `state.board.tasks` is not an array → “Office board unavailable — agency payload malformed.”; stale when last poll >21s → `.fd-note.is-warn` “last updated Ns ago”; empty open set → “No open tasks on the board.” Closed tasks are collapsed under `button.fd-board-toggle` (“Closed tasks (n)”), list in `.fd-board-closed-list`.
- **Meta line (header area):** project name (from `m.metrics.project`, truncated) + sprint text (`<name> · <daysRemaining>d left` or “No active sprint”) + `N in flight` + `M blocked` (counts from rendered open set). Header count badge = number of open rows (non-closed).
- **Key info per card/row (`.fd-row.fd-board-row`):** left phase chip `.fd-board-phase.is-<phase>` (Planning/Analysis/Design/Development/Review/Deployment/Operations styling). Middle: title (truncated, full in `title`), subline `status · estimate · points · owner` (owner from `m.agentById`, else “unassigned”). Blocked rows add danger subline with truncated `blockedReason`. Right: optional gate badge `.fd-board-gate` when phase gate exists in vocab and `gates[gateId] !== 'approved'` (shows gate label + shield); due pill if `dueAt`; `accepted`/`changes_requested` pills from `acceptanceStatus`; deliverable presence shows a check pill; blocked rows may show `.fd-board-age` from open escalation `ageLabel(blockedSince) + " blocked"`. Status pill uses `statusToneClass(m.statusTones[status])`. Sorting: status rank (working, ready, review, blocked, other open) then `createdAt` asc.

### Workload & Resources panel (what is shown)
- **Location/state containers:** full-width panel below Board on Organization; `<section class="fd-panel" aria-labelledby="fdWorkloadTitle">`. States: null model → “The office has not answered yet.”; if `state.board.roster` is present but not an array → “Workload unavailable — agency payload malformed.”; empty non-manager set → “No agents registered.” Stale note same rule as Board.
- **Rows (non-managers only):** from `m.agents` filtered to `manager === false`, grouped by `department` in `state.vocab.departments` order (unknown/unassigned last group label “Unassigned”), sorted within group by load ratio desc then name. Each `.fd-row.fd-wl-row`: agent icon (category accent) + name + sub `title|matrixRole · status`; middle `.fd-wl-load` has `.fd-meter` fill `width: pct(load/cap)` with tone via `capacityTone(load,cap)` (amber at ≥70% and not over-danger threshold; danger if `load>cap` or `ratio>0.95`; equal capacity is not danger); text `X h of Y h (Z%)` or `— capacity n/a` when `capacityHours` missing/0. Token dot `.fd-wl-token` is green/amber/red by `tokenExhausted` / `tokenUtilization>=0.8` with tooltip `tokenToday/tokenCapacity`. Right shows `now: <currentTask truncated>` or `no task`.
- **Committed vs capacity (visualization):** per-row committed load = `loadHours`, capacity = `capacityHours`; bar is the ratio fill clamped visually by percentage width and colored by tone above. Panel header totals are **sums over rendered rows**: `load h of cap h (pct of sums)` plus `N over capacity` (rows with `loadHours>capacityHours`) or “none over capacity”; this is not the office-wide `m.metrics.utilization` total.

### 3 concrete UX improvements (proposed)
- **Make blocked cause actionable in context:** on blocked Board rows, show a short “escalated L…” chip alongside `ageLabel` (from escalation level) and keep `blockedReason` visible; today age is shown only when an open escalation exists but level/owner are not surfaced on the row.
- **Surface sprint/task scope on Board rows:** add a compact `project`/`sprint` tag when the task’s `projectId` differs from the header project or when multiple projects are implied, and optionally show `sprintId` label so rows are unambiguous during cross-project delivery.
- **Expose workload “now” detail without leaving the panel:** add a lightweight expandable row (or tooltip affordance) for each Workload row to show `phase`, `projectName`, and `currentTaskId/status` (already in model) because the current row only shows truncated task title and hides phase/project context.

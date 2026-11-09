# Design Spec — Office Board & Workload Panels

**Task:** task_01ajez · Design phase · owner `ui_ux_designer` · deliverable kind `doc` — this specification only. No code, state file or service change is part of this deliverable.

**Re-verified against the code for task_01ajez on 2026-11-09.** Every console claim below (line references, element ids and classes, endpoints, poll intervals, model functions, agency field names) was re-checked against `public/index.html`, `public/app.js`, `public/model.js`, `public/app.css`, `agency.js`, `server.js` and `tools/ui_screens.js` on that date.

**Revision note.** The first draft of this document described the retired JARVIS console (`public/jarvis.js` / `public/jarvis.css` — both confirmed gone from `public/`, see `docs/foundry-console.md`). It named helpers, classes, colour variables and a popup surface that FOUNDRY does not have. This revision replaces every one of those with what the console does today, verified against `public/index.html`, `public/app.js`, `public/model.js`, `public/app.css`, `public/shift-layer.js` (not used here), `agency.js` and `server.js` as they stand.

---

## 1. Placement

FOUNDRY is a **hash-routed single-page console**, not a popup console. Facts the implementer must build on:

- The shell (`public/index.html`) provides a sidebar (`#fdSidebarNav`), a topbar, a phone tab bar, a phone drawer, a search popover (`#fdSearchResults`), a notification popover (`#fdBellPanel`), a key gate (`#keygate`) and one content slot: `<main class="fd-content" id="fdContent" aria-live="polite">` (index.html L86).
- There is **no agency flyout** and no `#menu-popup`. The only overlays are the ones listed above.
- Screens are functions dispatched by `currentScreen()` (`public/app.js` L1446–1461): `home`, `projects`, `project`, `agents`, `offices`, `organization`, `analytics`, `execution`, `activity`, `settings`, `integrations`, `more`. `render()` (L1482–1515) writes the page head and then `currentScreen()` into `#fdContent`.
- A panel in FOUNDRY is a `<section class="fd-panel">` with a `.fd-panel-head` (an `<h2>` and an optional `.fd-count` badge) and a `.fd-panel-body`. Every existing panel on every screen is built exactly that way.
- The live data path is: `GET /api/opencode/live` (server.js L2379 → `fetchLiveData()` L2296–2343, `agency: agency.state()` at L2330) → `state.board = data.agency` (app.js L319) → `buildModel()` in `public/model.js` (L184) → `model()`. Polling is `setInterval(syncLive, 7000)` (app.js L1854); `syncCapacity` runs every 20 s (L1855). `syncLive()` calls `rebuild()` then `render()` (L326–327), so **every panel in every screen already re-renders on the 7 s cadence**. The server caches that payload for 4 s (server.js L2298); the 7 s console poll is longer than the cache, so the console always sees a freshly built payload.

**Where the two panels go.** Both are added to the **Organization screen** (`screenOrganization()`, app.js L1053–1140, route `#/organization`; `ROUTE_TITLES.organization = ['Organization', 'The people, the roles and the work']`). The screen already carries the office-state panels: Leadership, Escalations, the worker cards, the Orchestrator composer and the Standup. The board is "the work" and the workload is "the people" — the screen's own title says so.

Order on the screen, top to bottom:

1. **Office Board** — new panel, full width, first.
2. `fd-grid-two` → **Leadership** | **Escalations** — unchanged (`app.js` L1063–1092).
3. **Workload & Resources** — new panel, full width. It **replaces** the existing "The workforce" card grid (`.fd-section-title` + `.fd-grid-cards` of worker cards, app.js L1094–1108): that grid shows the same non-manager people as name, title, status and phases, and the Workload panel is a strict superset of it (adds the capacity bar, load hours, the task in flight and the token state). Two roster views on one screen would be a defect, not a feature. **This replacement is a deliberate part of this spec** — the implementer removes the "The workforce" block and adds the Workload panel in its place. The **Leadership** panel keeps the managers (`m.agents.filter(a => a.manager)`); the Workload panel therefore lists **non-manager agents only**, and a manager never appears in it.
4. Orchestrator composer and Standup — unchanged.

This order also satisfies `docs/design-escalation-panel.md`, which requires the escalation panel to sit between the board and the workload panel (that document's own placement section is JARVIS-era and points at `#menu-popup` / `popup-*` divs that no longer exist — see §8).

Empty, loading and error states live **inside each panel's own `.fd-panel-body`**, exactly like the existing `.fd-empty` and `.fd-note` blocks. A panel with no data never blanks the screen and never blanks the other panel.

---

## 2. Reuse (no new deps, no new colours)

**DOM helpers.** The console has **no `el()` helper**. `public/app.js` builds markup as template strings and escapes every API value with `esc(value)` (app.js L82–86); `public/model.js` exports `h(tag, cls, text)` (model.js L98–103) but **`app.js` does not import or use it** — the new panels must not introduce it either. The rules for a new panel:

- API text is interpolated through `esc()` inside template strings, or written with `textContent`. Never `innerHTML` with a raw API string. (`render()` itself assigns `content.innerHTML`, so every API value *inside* the composed markup must already have passed through `esc()`.)
- Numbers and timestamps: `num(v, fallback)` and `pct(v)` are imported from `./model.js` (app.js L17–21); `dateLabel(ts)` (app.js L106) for calendar dates; `titleCase()`, `shortName()`, `initials()` from `./model.js`. `timeAgo(ts)` (model.js L155) renders `2h ago` — it is **not** the escalation age format; use the new `ageLabel()` (§5) for ages.

**Layout primitives that exist today** (`public/app.css`): `.fd-panel`, `.fd-panel-head`, `.fd-panel-body`, `.fd-count`, `.fd-row`, `.fd-row-main`, `.fd-row-title`, `.fd-row-sub`, `.fd-list`, `.fd-empty`, `.fd-note` (+ `.is-ok`, `.is-warn`, `.is-bad`), `.fd-kv`, `.fd-pillbadge` (+ `tone-cyan|ok|amber|danger|violet|muted`), `.fd-meter` (+ `tone-violet|amber|muted`, `.is-tall`), `.fd-grid` (+ `fd-grid-two|fd-grid-cards|fd-grid-tiles|fd-grid-stats|fd-grid-home`), `.fd-section-title`, `.fd-agent`, `.fd-agent-icon`, `.fd-agent-name`, `.fd-agent-sub`, `.fd-btn` (+ `.is-primary`, `.is-ghost`), `.fd-chip`, `.fd-tab`.

The JARVIS-era classes `.wl-row`, `.wl-line` and `.muted-note` **do not exist** in `public/app.css`. Do not reference them.

**Colour.** FOUNDRY's own variables only (app.css L15–35): `--fd-bg`, `--fd-bg-2`, `--fd-panel`, `--fd-panel-2`, `--fd-panel-3`, `--fd-line`, `--fd-line-strong`, `--fd-text`, `--fd-text-2`, `--fd-muted`, `--fd-cyan`, `--fd-blue`, `--fd-violet`, `--fd-pink`, `--fd-green`, `--fd-amber`, `--fd-red`. Note that app.css L37–46 **does** define a second set of legacy aliases (`--bg`, `--panel`, `--text`, `--muted`, `--border`, `--accent`, `--ok`, `--warn`, `--danger`) — they exist for the Harbor Shift layer (`public/shift-layer.css`), not for FOUNDRY, and they point at `--fd-panel-2`, not `--fd-panel`. The panels use the `--fd-*` tokens and never the aliases. The old JARVIS names map to: accent → `--fd-cyan`, ok → `--fd-green`, warn → `--fd-amber`, danger → `--fd-red`, muted → `--fd-muted`, border → `--fd-line`, panel → `--fd-panel-2`, text → `--fd-text`. No new hex values, anywhere.

**Hooks.** The panels are rendered by the screen function, which is called by `render()`, which is called by `syncLive()` on the 7 s poll. There is no `updatePopup()` chain and no `render*(liveAgency)` convention in FOUNDRY. A new render function takes the **model** (`m`), not the raw payload, and reads `model()`.

**Data.** Read `model()` (`m`). Do not add a second poll against `/api/agency/state`: that route (server.js L2706–2709) returns the very same `agency.state()` payload that `/api/opencode/live` already carries (server.js L2330), so polling it would be a redundant second read of the engine, and the console's UI must never be a writer of office state.

---

## 3. Fields

All field names below are the engine's, as published. `m` is the model from `buildModel()`; `state.board` is the raw agency payload (`agency.state()`).

### Office Board

**Panel header** — the project and the sprint:

| source | field | render |
|---|---|---|
| `m.projects[]` | `id`, `name` | project name, ellipsised (`shortName(name, 48)`) |
| `m.projects[]` | `status` | stage pill (`titleCase`), stage name from `m.stages` |
| `m.projects[]` | `budgetHours` | `budget 480h` |
| `m.projects[]` | `goal` | `title` attribute only; never the headline |
| `m.projects[]` | `tasksWorking`, `tasksBlocked`, `tasksReview` | the three counts in the header line |
| `m.metrics.currentSprint` | `name`, `endDate`, `daysRemaining` | `Sprint 3 · 4d left` |
| `m.metrics.currentSprint` | `totalTasks`, `doneTasks`, `openTasks`, `blockedTasks`, `inProgressTasks` | `12 tasks · 5 done · 4 in flight` |

`m.metrics.currentSprint` is already normalised by the engine (`agency.js` L2233–2244) and is what the Analytics screen reads (app.js L1180, L1212–1213) — use it; the raw sprint list (`state.board.sprints[]`: `id`, `projectId`, `name`, `goal`, `startDate`, `endDate`, `status`, `createdAt`, published by `agency.state()` at agency.js L2315) is only needed for a collapsed history and is not required by this task. Two caveats the header must respect: `currentSprint` is **`null`** when the engine has no sprint for the active project (agency.js L2244) — then the header reads `No active sprint`, never `undefined`; and `currentSprint` carries **no** `projectId`, so the project it belongs to is resolved by matching `currentSprint.id` against `state.board.sprints[]`.

**Scope of `m.metrics`.** `m.metrics` is `agency.state().metrics` → `agency.metrics()` with no project id (agency.js L2324, L2170–2302). The engine scopes that report to the **active project**: `currentSprint`, `velocity`, `leadTime` and `sla` describe that project only, while `utilization`, `tokens` and `escalations` are office-wide. The Workload panel's numbers are therefore office-wide and must not be read as project figures; the Board header's sprint line is project-scoped and is labelled as such.

**Task rows** — from `m.tasks` (the raw task objects; note that `m.projects[].tasks` is a *reduced* copy without `points`, `gates`, `blockedReason`, `dueAt` or `acceptanceStatus`, so the board must read `m.tasks`):

| field | render |
|---|---|
| `id` | DOM key |
| `title` | headline, ellipsised, `esc()`ed |
| `status` | status pill; tone from `m.statusTones[status]` via `statusToneClass()` (§5) |
| `phase` | phase chip `.fd-board-phase.is-<phase>`; phases come from `state.vocab.phases` |
| `ownerId` | owner name from `m.agentById.get(ownerId)`; `unassigned` when null or unknown |
| `role` | matrix role, shown under the title when there is no owner |
| `estimateHours`, `points` | `8h · 2pt` |
| `projectId` | the project the task belongs to; joined to `m.projects[]` for the name |
| `gates` | object keyed by gate id (`design_approval`, `security_signoff`); the id's value is `'approved'` once the gate is cleared (agency.js L1986–1990). The same object also carries `<id>_by`, `<id>_byAgent` and `<id>_at`, which the badge ignores |
| `blockedReason` | second line, in the danger tone |
| `dueAt` | date (`dateLabel`) + on-time / overdue chip |
| `acceptanceStatus` | `pending` / `accepted` / `changes_requested` chip (written by `applyStatusTransition()`, agency.js L1858–1873) |
| `deliverable` | **an object** `{kind, summary, ref, url, at}` (agency.js L2418–2424): presence indicator only, never the `ref` path. Only the simulated board seed carries a bare string (`public/model.js` L677), so the renderer must handle both shapes without assuming either |
| `createdAt` | sort key and age |
| `startedAt`, `completedAt` | age and on-time calculation |
| `sprintId` | the sprint the task sits in (a "Sprint 2" tag on the row) |

**Blocked age.** A task carries **no** `blockedSince` field. The age of a blocked task comes from its open escalation: `m.openEscalations.find(e => e.taskId === task.id)` → `blockedSince` (escalation records are written in agency.js L2069–2080 with `id`, `taskId`, `taskTitle`, `owner`, `reason`, `level`, `matrixRole`, `blockedSince`, `createdAt`, `resolvedAt`). A blocked task with no open escalation shows no age badge.

**Gates.** Which gate applies to a phase is published by the vocabulary: `state.vocab.gates` is `[{ phase, id, label, approverRoles }]` (agency.js L2746–2751) — `Design approval` gates Development, `Security sign-off` gates Deployment (the `GATES` table, agency.js L108–119). The badge text is the published `label`, never "locked".

### Workload & Resources

**Rows** — from `m.agents` (the roster mapped by `buildModel()`, model.js L374–416):

| field | render |
|---|---|
| `id`, `name` | row label |
| `init` | initial-letter avatar (`initials()` is applied by the model) |
| `title`, `matrixRole` | subtitle under the name |
| `manager` | **false for every row in this panel**; managers live in the Leadership panel |
| `department` | group header; the department order is `state.vocab.departments` (agency.js L2776) |
| `phases[]` | detail card only |
| `status` | `working` / `idle` / the current task's blocked or review status (model.js L381–390) |
| `loadHours`, `capacityHours` | `14 h of 32 h` |
| `utilization` | bar width — but see the note below |
| `tokenToday`, `tokenCapacity`, `tokenUtilization`, `tokenExhausted` | token dot + tooltip |
| `sessionStatus` | detail card only |
| `currentTask`, `currentTaskId`, `currentTaskStatus` | `now: <title>` (the model already carries the task **title**, not `activeTaskTitle`) |
| `phase`, `projectName` | `now: … · Development · Project name` |

- **`freeHours` is not on `m.agents`.** It exists on the raw roster (`state.board.roster[].freeHours`, agency.js L947). The panel computes it as `capacityHours − loadHours` from the model, which is the same number.
- **`m.agents[].utilization` is clamped to 0–1** (model.js L402). An agent loaded to 120 % shows `utilization === 1` in the model. Over-capacity must therefore be detected from the raw numbers (`loadHours > capacityHours`), never from `utilization`.

**Aggregate** — from `m.workforce` (model.js L537–545): `total`, `working`, `available`, `busy`, `managers`, `load`, `capacity`. This is the same aggregate the Analytics screen prints (`m.workforce.load / m.workforce.capacity`, app.js L1214).

**Metrics** — from `m.metrics` (`agency.metrics()`, agency.js L2170–2302):

| field | render |
|---|---|
| `utilization.percent` | the global % on the panel header (0–1) |
| `utilization.overAllocated[]` | the ids of the agents over capacity |
| `sla.compliance`, `sla.completedOnTime`, `sla.completedTotal` | `100% on time (8/8)` |
| `escalations.open` | must equal `m.openEscalations.length` (both filter `!resolvedAt`) |
| `escalations.byLevel[]` | `level`, `owner`, `count` — the per-level breakdown |
| `tokens.byRole[]`, `tokens.exhausted[]` | token state, optional |

**Cross-panel rules.**

- The board header's count badge = the number of board rows = the number of tasks in `m.tasks` whose status is **not** in `m.closedStatuses` (`done`, `cancelled` — agency.js L354). That set includes `backlog` and `blocked`.
- `window.officeStatus().openTasks` (app.js L1874) counts `m.openStatuses` only (`ready`, `in_progress`, `review` — agency.js L348) and is therefore **a different number** from the board's row count. The board must say which one it shows: the header badge is the board's row count, and the header line carries `N in flight` (`status === m.workingStatus`) and `M blocked` separately. No new global number is invented.
- The escalation count shown by the Organization screen's Escalations panel (`m.openEscalations.length`, app.js L1079) and by the topbar bell badge (`#fdBellBadge`, app.js L1545) equals `m.metrics.escalations.open`. The board's escalation line uses the same source.

---

## 4. States

Both panels share one state machine. The copy is fixed so the owner learns it.

| state | Board | Workload | FOUNDRY primitive |
|---|---|---|---|
| not loaded (`m === null`) | `The office has not answered yet.` | `The office has not answered yet.` | `.fd-empty` (the console's standard copy, app.js L683/L1055) |
| empty (nothing to show) | `No open tasks on the board.` | `No agents registered.` | `.fd-empty` |
| populated | rows per §5 | rows per §5 | `.fd-row` list |
| stale (last successful poll older than 21 s = 3 × the 7 s poll) | `last updated {n}s ago` + the rows kept | same | `.fd-note.is-warn` |
| offline (`state.connected === false`) | the console's own `.fd-banner` OFFLINE notice (`offlineNote()`, app.js L668–679) is already on the page; the panel adds nothing and keeps the last rows | same | `.fd-banner` (existing) |
| malformed payload (`m.tasks` not an array) | `Office board unavailable — agency payload malformed.` | `Workload unavailable — agency payload malformed.` | `.fd-note.is-bad` |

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
- **Gate badge.** A task whose phase has a gate in `state.vocab.gates` and whose `gates[gate.id] !== 'approved'` shows `.fd-board-gate` with the gate's published `label` and the `shield` icon. The badge disappears on the next render after the gate is approved — within one 7 s poll, no reload.
- **Blocked rows.** Show `blockedReason` in the danger tone, and the age of the matching open escalation as a trailing `.fd-board-age` label (`3h blocked`). The age format is `ageLabel()` (§5, "Refresh and aging"); a task with no open escalation shows no age.
- **Unassigned.** `ownerId` null or not in `m.agentById` → `unassigned` in the amber tone, never a name.
- **Truncation.** Title to 64 characters with an ellipsis and the full string in the `title` attribute; `blockedReason` to 72 characters. Use `shortName()` from `model.js`. Names are not truncated.
- **Closed tasks.** Tasks in `m.closedStatuses` are not rows. They are summarised in a collapsed disclosure at the end of the panel: a `<button type="button" class="fd-board-toggle" aria-expanded="false">` reading `Closed tasks (n)`, which expands to a muted list of `done` / `cancelled` rows with their status pill.

### Workload rows

- The panel body is a `.fd-wl` list of `.fd-wl-row` rows, grouped by department headers `.fd-wl-dept`; the board body is a `.fd-board` list of `.fd-board-row` rows. Both are thin wrappers over the existing `.fd-row` / `.fd-list` layout.
- **Which rows.** Every non-manager entry of `m.agents` (`a.manager === false`). Managers stay in the Leadership panel.
- **Order.** By `loadHours / capacityHours` descending (computed from the raw numbers, not the clamped `utilization`), then by `name`.
- **Grouping.** By `department`, in the order `state.vocab.departments` gives; a department with one agent stays expanded; a roster with no departments is one unnamed group.
- **Row shape** — a `.fd-row.fd-wl-row`: name + title on the left, the capacity bar and its numbers in the middle, the token dot and the current task on the right.
- **Capacity bar.** `.fd-meter` with the fill width `pct(loadHours / capacityHours)`, plus the line `14 h of 32 h (44%)`.
  - under 70 % → the default `.fd-meter` fill (cyan → green);
  - 70 % to 95 % → `.fd-meter.tone-amber`;
  - over 95 %, **or** `loadHours > capacityHours` → `.fd-meter.tone-danger` (a new tone rule, §7);
  - an agent who is exactly fully booked (`loadHours === capacityHours`) is a healthy state: amber at most, **never** danger. Only `loadHours > capacityHours` is danger.
  - `capacityHours` missing or 0 → the bar is not drawn at all and the line reads `— capacity n/a` in the muted tone. A zero-width bar is never shown.
- **Token state.** A dot `.fd-wl-token` (green / amber / red): red when `tokenExhausted`, amber at `tokenUtilization >= 0.8`, green otherwise. The tooltip shows `tokenToday / tokenCapacity`.
- **Header line.** The aggregate `load / capacity` with its percentage (which equals `m.metrics.utilization.percent`), and `N over capacity` in the amber tone or `none over capacity` in the green tone, where N = `m.metrics.utilization.overAllocated.length`.
- **No editing.** The panel has no control that changes office state. A row may open a read-only detail card (phases, manager flag, session status, token values), dismissed by outside click and `Escape`; focus returns to the row that opened it.

### Refresh and aging

- `ageLabel(ts)` (new, in `app.js`) implements the escalation panel's age rule, as written in `docs/design-escalation-panel.md` §3: age = `Date.now() − ts`; under 1 h → `just now`; under 24 h → `Nh`; 24 h and over → `Nd Nh` (e.g. `3d 7h`); a negative delta (clock skew) clamps to `just now`; an unusable clock → `age —`. `timeAgo()` from `model.js` is not used for these ages — it renders a different format.
- The engine's own escalation level rule is `min(3, 1 + floor(ageHours / 24h))` (agency.js L2018 when a level is derived on read, L2053 when one is raised, `BLOCK_ESCALATION_MS = 24 h`, agency.js L151). The board shows the age; the level stays the escalation panel's business, and the two must agree.
- Aging happens between renders from the stored API value; there is no timer and no second poll.
- Capacity, status and owner are replaced wholesale on every successful poll. A failed poll keeps the last good rows and marks the panel stale (`state.lastSync`, app.js L133 and L320).

---

## 6. Accessibility

- Target: WCAG 2.2 Level AA.
- **The console's live region already exists.** `#fdContent` carries `aria-live="polite"` (index.html L86). The panels must **not** add another `aria-live` region — two live regions over the same content double-announce. Dynamic row updates are announced by the content slot.
- Each panel is a `<section class="fd-panel" aria-labelledby="fdBoardTitle">` / `aria-labelledby="fdWorkloadTitle"`, with the `<h2 id="fdBoardTitle">` inside its `.fd-panel-head`. The ids are unique in the document.
- `aria-busy="true"` is set on the panel body only while `model()` is null (the first load). It is removed once rows exist.
- Keyboard: the closed-tasks disclosure is a real `<button type="button">` with `aria-expanded`, reachable with `Tab` and operated with `Enter` / `Space`. Any row that opens a detail card is focusable and closes with `Escape`, returning focus to the row.
- **FOUNDRY has no `:focus-visible` rule today** (app.css only styles `:focus` on inputs, L198, L619, L695). The new panels add one for their interactive parts — visible focus is a requirement, not a preference.
- Semantics: phase and status are never colour-only; every chip carries its text label. Rows are not `<button>`s that pretend to be links.
- Contrast: `--fd-muted` on `--fd-panel` measures roughly 6:1 and passes AA for normal text; text below 12 px uses `--fd-text-2` (roughly 11:1). The muted token line is checked against `--fd-panel`, not against the page background.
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
9. The Workload panel's header total equals the sum of `loadHours` and `capacityHours` over the rendered rows, its percentage equals `m.metrics.utilization.percent`, and its over-capacity count equals `m.metrics.utilization.overAllocated.length`.
10. Every API value in both panels (`title`, `blockedReason`, `name`, `role`, `reason`, `deliverable`, `goal`) is rendered through `esc()` or `textContent`; no API string is concatenated into markup unescaped, and a task title containing `<script>` does not execute.
11. With no non-closed tasks, the board body contains exactly one `.fd-empty` with the text `No open tasks on the board.`; with no non-manager agents, the workload body contains exactly one `.fd-empty` with the text `No agents registered.`; neither panel body is ever empty.
12. While `model()` is null, each panel body shows the console's standard `.fd-empty` copy `The office has not answered yet.` and no partial rows; when `Date.now() - state.lastSync > 21000`, the panel keeps its rows and shows a `.fd-note.is-warn` containing `last updated`.
13. `public/app.css` gains `.fd-meter.tone-danger > i`, `.fd-board`, `.fd-board-row`, `.fd-board-phase` (with its per-phase colour rules), `.fd-board-gate`, `.fd-board-age`, `.fd-board-toggle`, `.fd-wl`, `.fd-wl-row`, `.fd-wl-dept` and `.fd-wl-token`; every new rule uses existing `--fd-*` variables and adds no hex value, and a `:focus-visible` rule exists for `.fd-board-toggle` and `.fd-wl-row`.
14. No new `setInterval`, no new `fetch`, no request to `/api/agency/state`, no new dependency, and nothing under `state/` is written or read by the panels.
15. `tools/ui_screens.js` gains, in the `organization` screen entry, measures for `#fdContent .fd-board-row` and `#fdContent .fd-wl-row`, and `node tools/ui_verify.js` completes with no console error on the affected screen. Because criterion 1 removes the "The workforce" card grid, the same screen entry must also be repaired: its `ready` selector (`#fdContent .fd-grid-cards .fd-panel`, ui_screens.js L157) and its `cards` measure and "the workforce is shown" check (L161, L167) point at the grid that is being removed and must be repointed at the Workload panel (for example `#fdContent .fd-wl-row`, with the check renamed "the workload is shown"). A screen check that can no longer pass is a failure, not a skip.

---

## 8. Handoff notes for SE / DevOps

- **No new endpoint.** The panels read the model that the existing poll already produces: `GET /api/opencode/live` → `data.agency` (= `agency.state()`) → `state.board` → `buildModel()` in `public/model.js` → `model()`. Do not add a fetch to `/api/agency/state` from the UI: it returns the same `agency.state()` payload the live poll already carries (server.js L2330 vs L2706–2709), so it would be a redundant second read of the engine. (The escalation spec repeats the older wording, "that endpoint writes the state file" — the route is a read; the reason not to poll it is that the console must not read the engine twice.)
- **Where the code goes.** `public/app.js`: the new renderers and their helpers (`renderBoard`, `renderWorkload`, `statusToneClass`, `phaseClass`, `ageLabel`, `capacityTone`), called from `screenOrganization()`. `public/app.css`: the new classes in §7. Nothing else changes. No change to `server.js`, `agency.js`, `public/model.js` or `state/`.
- **The escalation panel's facts, restated against the current console** (`docs/design-escalation-panel.md` is JARVIS-era: it places its panel in `#menu-popup`, cites `el()`, `updatePopup()`, `syncOpenCodeLive()` and `.wl-row`, and none of those exist in FOUNDRY). What is true today: the Escalations panel is the `<section class="fd-panel">` in `screenOrganization()` (app.js L1078–1091) with a `.fd-count` badge reading `m.openEscalations.length`; the topbar bell badge (`#fdBellBadge`, app.js L1543–1548) shows the same number; `m.metrics.escalations.open` is the engine's own count (agency.js L2293–2300) and must equal it. The age rule this spec copies verbatim into `ageLabel()` is the escalation spec's §3 rule (design-escalation-panel.md L38: `just now` / `Nh` / `Nd Nh`, negatives clamped, `age —` when the clock is unusable). **That document needs the same correction in its own task** — it is not fixed by this one.
- **Verification.** `tools/ui_screens.js` is the single definition of the screens; `node tools/ui_verify.js` sweeps every screen on desktop and phone with the browser console watched for errors. A check that cannot run is a failure, not a skip (`docs/foundry-console.md`). The console's assets are never cached (`?v=__BUILD__`), so a changed `app.js` / `app.css` is a new URL; only `server.js` changes require restarting the office.
- **Out of scope for this task:** pagination (render every row and let the panel scroll), editing or assigning from the panel, resolving escalations, and any change to the existing Leadership, Escalations, Orchestrator or Standup panels.

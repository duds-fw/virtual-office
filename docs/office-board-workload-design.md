# Office Board & Workload Panels — Design (as shipped)

**Task:** "Design office board & workload panels" · project `proj_office_build` · phase Design · owner `ux` (`ui_ux_designer`) · deliverable: doc.
**Scope:** the two console panels on the Organization screen (`#/organization`) as they exist in the shipped console — Office Board and Workload & Resources. Client-only rendering from the live poll; no new fetch, dependency, route or change under `state/`. No UI feature is invented here; every claim is read from the code.
**Verified against:** the tree at commit `7e7d4ad` (2026-12-12). Citations are `file:line`.

---

## 1. Placement and data flow

- **Route / screen:** `#/organization` → `screenOrganization()` (`public/app.js:1429`), rendered at `public/app.js:1438-1489`. Panels sit in the single content slot `<main id="fdContent" aria-live="polite">` (`public/index.html:86`), replaced wholesale on every poll (`public/app.js:1843`).
- **Order on screen (top to bottom):** Office Board → Workload & Resources → `fd-grid-two` (Leadership | Escalations) → Orchestrator composer → Standup (`public/app.js:1438-1489`). Both panels are full width (`<section class="fd-panel">`).
- **Data:** one live poll. `GET /api/opencode/live` → `data.agency = agency.state(localDate())` (`server.js:2987-2993`) → `state.board` (`public/app.js:349-351`) → `buildModel()` (`public/model.js:184`) → `model()`. The console does **not** call `/api/agency/state` or `/api/agency/workload`; the routes it does call are `/api/opencode/live`, `/api/agency/vocabulary` (`public/app.js:293`), `/api/agency/activity` (`public/app.js:312`) and `/api/agency/capacity` (`public/app.js:380`).
- **Read-only:** the panels write nothing, open no mutating route and hold no control that changes office state (the only control is the closed-tasks disclosure).
- **Primitives only:** `.fd-panel*` (`public/app.css:268-287`), `.fd-row*` (`public/app.css:530-539`), `.fd-pillbadge` (`public/app.css:330-343`), `.fd-meter` (`public/app.css:345-357`, `859`), `.fd-empty` (`public/app.css:634`), `.fd-note` (`public/app.css:545-553`). No new primitive, no new hex, no legacy colour alias.

---

## 2. Office Board panel — `renderBoard(m)` (`public/app.js:1195-1288`)

### 2.1 Anatomy

- `<section class="fd-panel" aria-labelledby="fdBoardTitle">` (`public/app.js:1279`), head `<h2 id="fdBoardTitle">` with the `list` icon (`public/app.js:34`, `:1196`) and a `.fd-count` badge holding **the number of board rows** (`public/app.js:1280`).
- Body order: stale note (`public/app.js:1282`) → meta line (`.fd-row-sub`, `public/app.js:1270-1277`) → row list `.fd-board` (`public/app.js:1284`) → closed-tasks disclosure (`public/app.js:1266-1268`).

### 2.2 Meta line (joined with ` · `)

- Project name, ellipsised to 48 chars (`shortName`, `public/model.js:135-139`), with `project.goal` in the `title` attribute (`public/app.js:1272`) — only when `m.metrics.project` exists.
- Sprint: `{name} · {daysRemaining}d left` (`public/app.js:1273`) or `No active sprint` (`public/app.js:1274`); both live inside the project branch, so no project means no sprint line.
- `{inFlight} in flight` — tasks whose status is `m.workingStatus` (`public/app.js:1225`, `:1276`).
- `{blocked} blocked` — tasks whose status is in `m.blockedStatuses` (`public/app.js:1226`, `:1277`).

### 2.3 Row set, sort and fields

- **Row set:** every task in `m.tasks` whose status is **not** in `m.closedStatuses` (`public/app.js:1216-1217`). Closed (`done`/`cancelled`) tasks go into the disclosure (`public/app.js:1224`). The engine's closed set is `done`, `cancelled` (`agency.js:381`, published as `taskStatusGroups.closed`, `agency.js:3276`).
- **Sort:** `boardStatusRank(m, status)` (`public/app.js:1169-1175`) — working `0`, ready `1`, review `2`, blocked `3`, anything else open `4` — then `createdAt` ascending (`public/app.js:1222`). No status name is written in the renderer.
- **Board is a flat list**, not lanes. There are no columns; "the phase column" is the left-hand zone of every row, the `.fd-board-phase` chip.

Row fields (left → right), `public/app.js:1232-1258`:

| field | source (API path) | render rule |
|---|---|---|
| phase chip | `task.phase` | `.fd-board-phase.is-<slug>`; slug derived by `phaseClass()` (`public/app.js:1123-1125`); per-phase colours `public/app.css:785-791` |
| title | `task.title` | `.fd-row-title`, `trimText(t.title, 64)` (`public/app.js:1178-1181`), full text in `title` attr (`public/app.js:1252`) |
| facts line | `task.status`, `task.estimateHours`, `task.points`, owner | joined with ` · `: status word, `Nh` when estimate truthy, `Npt` when points truthy, owner name (`public/app.js:1243-1248`) |
| owner | `task.ownerId` → `m.agentById.get(...)` (`public/model.js:417`) | agent name, or literal `unassigned` when ownerId falsy or unknown (`public/app.js:1229-1230`); rendered in the muted facts line, not amber |
| gate badge | `state.vocab.gates` (`GET /api/agency/vocabulary`, `public/app.js:293`, `agency.js:3259-3264`) and `task.gates[gate.id]` | shown iff phase has a gate (`gateForPhase`, `public/app.js:1163-1166`) and `t.gates[gate.id] !== 'approved'`; carries published `label` + shield icon (`ICONS.shield`, `public/app.js:53`) (`public/app.js:1233-1235`) |
| due chip | `task.dueAt` | `dateLabel(t.dueAt)` (`public/app.js:106-110`, `:1236`) — a plain date, no on-time/overdue state |
| acceptance chip | `task.acceptanceStatus` | `accepted` → `tone-ok`, `changes requested` → `tone-danger` (`public/app.js:1237-1238`); `pending` not rendered |
| deliverable glyph | `task.deliverable` | `check` glyph pill when set, presence only, never the `ref` path (`public/app.js:1239`) |
| blocked age | `m.openEscalations` (`public/model.js:460`) matched by `taskId` | only for a task whose status is in `m.blockedStatuses`: `ageLabel(escalation.blockedSince)` + ` blocked` (`public/app.js:1240-1242`); no open escalation → no age chip |
| blocked reason line | `task.blockedReason` | second `.fd-row-sub` under the facts line, `trimText(..., 72)`, class `fd-row-sub is-danger` (`public/app.js:1254`); `.fd-row-sub.is-danger` has no CSS rule today (gap G5) |
| status pill | `m.statusTones[task.status]` (`public/model.js:189` ← `vocabulary.taskStatusTones`, `agency.js:3251`) | `statusToneClass(tone)` (`public/app.js:1110-1120`): `ok→tone-ok`, `danger→tone-danger`, `warn→tone-amber`, `accent→tone-violet`, `info→tone-cyan`, `muted→tone-muted`, unknown → `tone-muted`. Label is the engine's status word (`public/app.js:1257`) |

### 2.4 Closed tasks disclosure

- Rows: `.fd-row.fd-board-closed` with phase chip, trimmed title and status pill (`public/app.js:1261-1265`), dimmed `opacity: .6` (`public/app.css:813`).
- Disclosure: a real `<button type="button" class="fd-board-toggle" data-board-toggle aria-expanded="false">` reading `Closed tasks (n)`, followed by `<div class="fd-board-closed-list" data-board-closed hidden>` (`public/app.js:1266-1268`).
- Interaction: delegated click handler on `[data-board-toggle]` flips `aria-expanded` and the list's `hidden` attribute (`public/app.js:2116-2124`). Nothing else in either panel is focusable. No closed tasks → no button.

### 2.5 Status colour/label mapping

The engine publishes one tone per status (`STATUS_TONES`, `agency.js:411-414`; published as `vocabulary.taskStatusTones`, `agency.js:3251`): `backlog→muted`, `ready→info`, `in_progress→warn`, `review→accent`, `blocked→danger`, `done→ok`, `cancelled→muted`. `statusToneClass` turns a tone into a class (`public/app.js:1110-1120`). The pill's text is the engine's status word, so colour is never the only signal. A task in review is rank 2 (after ready, before blocked) with the same zones as any other row; what marks it is the status pill (`accent` → `tone-violet`) plus, when the engine has written a verdict, the `accepted` or `changes requested` chip (`public/app.js:1237-1238`). `pending` is not shown; there is no separate review column.

### 2.6 States

| state | trigger | what the panel shows |
|---|---|---|
| not loaded | `m === null` | `.fd-panel-body[aria-busy="true"]` with `.fd-empty` — `The office has not answered yet.` (`public/app.js:1197-1202`) |
| malformed payload | `state.board.tasks` not an array | `.fd-note.is-bad` — `Office board unavailable — agency payload malformed.` (`public/app.js:1203-1209`) |
| empty | no open tasks | `.fd-empty` — `No open tasks on the board.` (`public/app.js:1284`) |
| populated | rows present | the rows above (`public/app.js:1284`) |
| stale poll | last successful poll older than 21 s | `.fd-note.is-warn` — `last updated {n}s ago`, rows kept (`public/app.js:1184-1189`, `:1282`) |
| offline | poll failed | nothing extra; page-level `.fd-banner` OFFLINE notice already on the page (`offlineNote()`, `public/app.js:716-727`, rendered at `public/app.js:1856`) |
| locked | office refused this browser | key gate + page banner; panel shows not-loaded copy, never an empty board (`public/app.js:717-718`) |

The stale note measures the console's reachability, not the board's freshness: `state.lastSync` is stamped on every successful poll, changed board or not (`public/app.js:357`).

---

## 3. Workload & Resources panel — `renderWorkload(m)` (`public/app.js:1295-1375`)

### 3.1 Anatomy

- `<section class="fd-panel" aria-labelledby="fdWorkloadTitle">` (`public/app.js:1367`), head `<h2 id="fdWorkloadTitle">` with the `users` icon (`public/app.js:31`, `:1296`) and a `.fd-count` badge holding **the number of rendered rows** (`public/app.js:1368`).
- Body order: stale note (`public/app.js:1370`) → totals line (`.fd-row-sub`, `public/app.js:1371`) → grouped list `.fd-wl` (`public/app.js:1357-1364`).

### 3.2 Totals line

`{load} h of {cap} h ({percent})` then `{n} over capacity` in `.fd-wl-over` (red) or `none over capacity` in `.fd-wl-ok` (green) (`public/app.js:1371`).

- `load` = Σ `loadHours` over the rendered rows only (`public/app.js:1328`).
- `cap` = Σ `capacityHours` over the rendered rows only (`public/app.js:1329`).
- `percent` = `pct(load / cap)` (`public/app.js:1331`; `pct()` returns a whole 0-100 percentage and clamps — `public/model.js:110-112`).
- `over` = count of rendered rows with `loadHours > capacityHours` (`public/app.js:1330`).
- The office-wide `m.metrics.utilization` is **not** rendered anywhere in this panel.

### 3.3 Rows and grouping

- **Which rows:** every entry of `m.agents` with `manager === false` (`public/app.js:1311`). Managers stay in the Leadership panel (`public/app.js:1436`).
- **Grouping:** by `department`, each group headed by `.fd-wl-dept` carrying the department name or `Unassigned` (`public/app.js:1358`). Group order follows `state.vocab.departments`; a department the vocabulary does not list sorts last, and two unknown departments sort alphabetically (`public/app.js:1319-1326`).
- **Within a group:** rows sort by `loadHours / capacityHours` descending, then `name` ascending (`public/app.js:1359-1363`).
- **Row fields** (`public/app.js:1345-1353`):
  - `.fd-agent-icon` span — `icon(categoryIcon(a.category), 16)` (`public/app.js:469`, `:479`), `--agent-accent` from `agentAccent(a)` (`public/app.js:1346`). The class is styled only inside `.fd-agent` (`public/app.css:377-384`), so here it draws no circle and the accent is unused (gap G6).
  - identity block — name; `title · status` underneath (`public/app.js:1348-1349`). `a.status` is the engine's word — `working`/`idle`, or the current task's blocked/review status (`public/model.js:381-389`).
  - `.fd-wl-load` — `.fd-meter` with fill `width:${pct(aLoad / aCap)}%` (`public/app.js:1337`) and the line `L h of C h (P%)` (`public/app.js:1339-1341`); `— capacity n/a` and no bar when `capacityHours` is 0 or missing (`public/app.js:1336-1341`).
  - `.fd-wl-token` — `is-red` when exhausted, `is-amber` at `tokenUtilization >= 0.8`, else `is-green` (`public/app.js:1342`); tooltip `tokenToday / tokenCapacity`, `—` for a null capacity (`public/app.js:1343`).
  - `.fd-wl-now` — `now: <task title>` trimmed to 40 characters, or `no task` (`public/app.js:1344`). The model's `projectName` and `phase` are not rendered.

### 3.4 Capacity tone rule

`capacityTone(load, cap)` (`public/app.js:1151-1160`): `cap === 0` → no tone and no bar; `load > cap` → `tone-danger`; `ratio > 0.95` → `tone-danger`; `ratio >= 0.7` → `tone-amber`; below → the default cyan→green fill (`public/app.css:350-353`). Because `ratio > 0.95` includes `1.0`, a row loaded to exactly its capacity renders danger, not amber — the comment inside the function (`public/app.js:1148-1149`) says the opposite (gap noted in `docs/office-board-workload-design-2026-12-05.md` §4.2). `m.agents[].utilization` is clamped to 0-1 (`public/model.js:402`), so over-capacity is detected from the raw numbers (`loadHours > capacityHours`), never from `utilization`.

### 3.5 Units and "fully booked" on screen

- Hours as whole numbers (`num(v, 0)`), the percentage as a whole number (`pctLabel` = `Math.round`, `public/app.js:112`), tokens as whole numbers. No decimal point on any of them.
- There is **no** textual marker for "fully booked". The only signals are the numbers (`32 h of 32 h (100 %)`) and the bar tone; the words *over capacity* appear only in the header line.
- "Over capacity" on screen: the row's bar turns `tone-danger` (`public/app.css:859`) and the header line reads `N over capacity` in `.fd-wl-over` (red, `public/app.css:835`), or `none over capacity` in `.fd-wl-ok` (green, `public/app.css:836`). `N` counts the rendered rows with `loadHours > capacityHours` (`public/app.js:1330`).
- The bar saturates, and so does the number: `pct()` clamps to 0-100 (`public/model.js:110-112`), so the fill never overflows its track; the printed percentage is the clamped value too (`pctLabel(pct(aLoad / aCap))`, `public/app.js:1340`), so a row at 120 % prints `100 %` while its tone and the header count say it is over capacity.

### 3.6 States

| state | trigger | what the panel shows |
|---|---|---|
| not loaded | `m === null` | `.fd-panel-body[aria-busy="true"]` with `.fd-empty` — `The office has not answered yet.` (`public/app.js:1297-1302`) |
| malformed payload | `state.board.roster` present and not an array | `.fd-note.is-bad` — `Workload unavailable — agency payload malformed.` (`public/app.js:1303-1309`) |
| empty roster | no non-manager agents | `.fd-empty` — `No agents registered.` (`public/app.js:1365`) |
| populated | rows present | the rows above (`public/app.js:1365`) |
| stale poll | last successful poll older than 21 s | the same `.fd-note.is-warn` as the board (`public/app.js:1184-1189`, `:1370`) |
| offline / locked | poll failed or office refused the browser | last rows stay; page-level banner says so (`public/app.js:716-727`) |
| no capacity | `capacityHours` is 0 or missing | no meter; committed cell reads `— capacity n/a` (`public/app.js:1336-1341`) |

---

## 4. Interactions

- **Sorting / filtering:** none exposed. The console's filters (`state.filters`, `public/app.js:120`) belong to the Projects and Agents screens and are never consulted by `renderBoard` / `renderWorkload`. Department grouping is a grouping, not a filter.
- **Refresh cadence:** `setInterval(syncLive, 7000)` (`public/app.js:2225`) → `syncLive()` (`public/app.js:334-376`) → `rebuild()` → `render()`, which replaces `#fdContent.innerHTML` wholesale (`public/app.js:1843`). Both panels re-render every 7 s, and no panel-local state survives a poll: the closed-tasks disclosure is the only state, it lives in the DOM, and it collapses on the next poll.
- **Board revision:** the console names the revision it holds (`state.boardRev`, `public/app.js:139`) and asks `GET /api/opencode/live?board=<rev>` (`public/app.js:341-343`). The server compares it with `agency.revision()` (`server.js:2913`) and sends the whole board only when the two differ (`wantsBoard`, `server.js:2820-2824`, called at `server.js:2925`).
  - Held revision stale (office moved): resolved server-side — the console receives `data.agency`, replaces `state.board`, stores the new revision (`public/app.js:349-351`), and the panels draw the new board on the next render, within one 7 s poll, no reload.
  - Held revision current: no board sent; the console keeps the board it holds and the panels keep drawing it. No "the board moved" notice, because the board does not change under them.
  - No board arrives at all (poll fails): `syncLive` logs the failure and sets `state.connected = false` (`public/app.js:370-373`); `state.lastSync` is left alone, so after 21 s each panel shows `last updated {n}s ago` (`public/app.js:1184-1189`) and keeps its rows. The page-level OFFLINE banner (`offlineNote()`, `public/app.js:716`) is separate; the panels add nothing to it.
- **No editing, no drill-down, no row click.** Every field is on the row itself, because the 7 s re-render would destroy an open card or the focus inside it.
- **Constraints on any change here:** no poll of the panel's own, no second read of the engine, no dependency and no build step, nothing written under `state/`, no mutating route, no new hex, and every API string printed through `esc()` (`public/app.js:82-86`) — a task title containing `<script>` must render as text, since `render()` assigns `content.innerHTML` (`public/app.js:1843`).

---

## 5. Accessibility and responsive rules

- **Landmarks and names:** each panel is `<section class="fd-panel" aria-labelledby="fdBoardTitle">` / `fdWorkloadTitle`, with the `<h2 id="…">` inside `.fd-panel-head` (`public/app.js:1196`, `:1296`); the ids are unique.
- **Live region:** `#fdContent` already carries `aria-live="polite"` (`public/index.html:86`). The panels add no second live region; row updates are announced by the content slot.
- **Busy state:** `aria-busy="true"` on the panel body only while `model()` is null (`public/app.js:1200`, `:1300`); no other branch carries it.
- **Keyboard path:** the panels hold exactly one focusable control — the closed-tasks `<button type="button">` (`public/app.js:1267`), Tab-reachable and operated with Enter/Space as a native button. The delegated handler at `public/app.js:2116-2124` flips `aria-expanded` and the `hidden` attribute of `[data-board-closed]`. No `tabindex`, no focus trapping, no focus management: the 7 s re-render replaces the focused node whenever the disclosure is open.
- **Focus visibility:** `.fd-board-toggle:focus-visible { outline: 2px solid var(--fd-cyan); outline-offset: 2px; }` (`public/app.css:812`) — the console's only `:focus-visible` rule.
- **Semantics:** every chip carries its text — the phase name, the engine's status word, `unassigned`, the published gate label. The one exception is the token dot, which is colour-only and keeps its state in the `title` attribute (gap G4).
- **Contrast:** every colour is an `--fd-*` token (`public/app.css:13-36`) and the panel surface is translucent (`--fd-panel: rgba(12, 24, 48, 0.72)`, `public/app.css:17`), so a ratio depends on what lies behind it. The existing designs quote ~6:1 for `--fd-muted` on `--fd-panel` and ~11:1 for `--fd-text-2`; this document does not re-measure them. What the code guarantees structurally is that muted text sits on the panel surface (`.fd-row` background `--fd-panel-2`, `public/app.css:535`) and not on the page field.
- **Reduced motion:** the panels add no animation; the console's only reduced-motion block is `public/app.css:421-423`.
- **Narrow viewport:** neither panel has a dedicated media query. `.fd-board-row` and `.fd-wl-row` are flex rows (`public/app.css:774`, `:824`) over `.fd-row` (`public/app.css:530-536`); `.fd-row-main` is `flex: 1 1 auto; min-width: 0` (`public/app.css:537`), so the text column shrinks first, while `.fd-wl-load` is a fixed 150 px column (`public/app.css:825`) and `.fd-wl-now` is capped at 170 px, right-aligned (`public/app.css:834`). The page-level rules at 900 px (`public/app.css:736-761`) and 560 px (`public/app.css:763-769`) collapse the grids, the sidebar and the search, but nothing in them changes these two panels, which are already full width; the narrow-width constraint is the fixed 150 px capacity column beside the 170 px task column. The rendered result at 360 px and 900 px was not checked in this pass — this task changes no UI, so no browser check was run; the narrow behaviour is unverified.

---

## 6. Named gaps (code-read, not API gaps unless marked)

- **G1 — per-owner open-work count not published.** The engine's roster record publishes no task count; the console counts `tasks[]` by `ownerId` and `m.openStatuses`. Optional engine change: add `openTasks` to the roster record in `agency.workload()` (`agency.js:1353-1380`); no new route or fetch needed.
- **G2 — `metrics.currentSprint.openTasks` is not the board's count.** It is scoped to one sprint of the active project and counts `cancelled` as open. The board's `.fd-count` must show the board's own count (tasks not in `m.closedStatuses`), never `currentSprint.openTasks`.
- **G3 — free hours and raw utilisation exist in the payload but not in the model's agents.** `roster[].freeHours` and the unclamped `roster[].utilization` exist, but `buildModel()` drops `freeHours` and clamps `utilization` to 0-1 (`public/model.js:390-415`). Carry them into `buildModel()` or join `state.board.roster[]` by `id` in the renderer. No route change needed.
- **G4 — the token dot carries no accessible name.** Give it `role="img"` with an `aria-label` carrying `tokenToday / tokenCapacity` (or `tokens exhausted`), keeping `title` for the pointer path (`public/app.js:1352`; `public/app.css:826-833`).
- **G5 — `.fd-row-sub.is-danger` has no rule.** The blocked reason renders muted. Add `.fd-row-sub.is-danger { color: var(--fd-red); }` (a token, no new hex).
- **G6 — `.fd-agent-icon` is scoped to the agent card, not the workload row.** Widen the rule or give the workload row's icon its own class (`public/app.css:377-384`).

---

## 7. Verification note

- **Files read:** `public/index.html` (shell, `#fdContent` live region, key gate), `public/app.js` (both renderers, helpers, live poll, delegated click handler, boot intervals), `public/model.js` (`buildModel`, status groups, agent mapping, `pct`), `public/app.css` (panel, pill, meter, row, board/workload rules, responsive blocks), `server.js` (`/api/opencode/live`, `fetchLiveData`, `wantsBoard`, `/api/agency/state`, `/api/agency/workload`, `/api/agency/vocabulary`), `agency.js` (`state()`, status/tone tables, gate table, vocabulary), `tools/ui_screens.js` (organization screen entry), `docs/office-board-workload-panels-design.md`, `docs/design-office-board-workload-panels.md`, `docs/office-board-workload-panels-spec-2026-12-05.md`, `docs/proj-office-build-board-workload-design.md`.
- **Commit:** verified against `7e7d4ad`.
- **Not exercised in this pass:** no browser check — this task changes no UI, so there is no rendered output to verify; the loading, empty, error, stale and populated states were read from the code, not rendered; no measured contrast ratios; no narrow-viewport rendering at 360 px or 900 px.
- **Acceptance:** the organization entry in `tools/ui_screens.js` measures `#fdContent .fd-wl-row` (`public/app.js` L157, L161) and `#fdContent .fd-board-row` (L162), and checks that the board's `.fd-count` equals the rendered row count (L173).
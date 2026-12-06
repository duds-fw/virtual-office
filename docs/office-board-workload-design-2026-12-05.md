# Design Spec — Office Board & Workload Panels (final)

**Task:** "Design office board & workload panels" · Design phase · role `ux` (`ui_ux_designer`).
**Deliverable:** this document only — no console, CSS, state or service change ships here.
**Date:** 2026-12-05; **re-read and corrected 2026-12-06 against the tree at commit `cf72096`**. **Bar:** WCAG 2.2 Level AA (`docs/role-guidelines.md:741`).
**Supersedes:** `docs/design-office-board-workload-panels.md` (2026-11-09). Read alongside `docs/office-board-workload-panels-spec-2026-12-05.md` (as-built record) and `docs/proj-office-build-board-workload-design.md` (build spec); neither is rewritten here.

Every claim below was re-read against the code in `/home/opencode/virtual-office`. Citations are `file:line` in that tree. The design was first read against the code on 2026-12-05; on **2026-12-06** every citation was re-read against the tree at commit **`cf72096`**, and the ones that had drifted were corrected — §7 closes with what that pass re-read and what it could not. Where a number the panels want does not exist in the API, §6 names the gap and the route change it needs. **No browser check was possible for this pass:** the playwright MCP server is not exposed to this session, so every claim below is verified **from source only**; §7 states which claims that leaves to the implementation, and the sweep `node tools/ui_verify.js` is what proves them.

---

## 1. Purpose and scope

**Office Board** answers "what is the office doing, and what is stuck?" for the owner reading between ticks. It is a **read model**, not a control surface: its job is to make the *shape* of the work legible at a glance — queued, moving, waiting for a verdict, blocked, landed.

**Workload & Resources** answers "who can take work, and who is already full?" for the owner and the Orchestrator deciding whether new work can be dispatched. Every number on it is a number the engine can be asked for.

**Where they live.** Both are full-width `<section class="fd-panel">` on the Organization screen (`#/organization`, `public/app.js:155`, `:173`; `screenOrganization()` at `public/app.js:1429`), rendered at `public/app.js:1439` and `:1440`. The console is a hash-routed single page with one content slot, `<main class="fd-content" id="fdContent" aria-live="polite">` (`public/index.html:86`), replaced wholesale on every poll (`public/app.js:1843-1858`). No bundler, no framework, no `package.json`: plain HTML, CSS and ES modules served as static files (`public/index.html:119`).

**Out of scope.** Any write from the console (status changes, assignment, escalation resolution); the Leadership, Escalations, Orchestrator and Standup surfaces, untouched (`public/app.js:1442-1489`); pagination (both panels render every row they own); a new dependency, build step, HTTP route or colour token; the 3D command-centre scene.

---

## 2. What exists today

The console **already renders both panels**. This is a redesign of shipped surfaces.

| what | where | what it already shows |
|---|---|---|
| Office Board | `renderBoard(m)` — `public/app.js:1195-1288` | One flat list of every task whose status is not in `m.closedStatuses` (`public/app.js:1216-1217`), sorted by status rank then `createdAt` (`public/app.js:1169-1175`, `:1218-1223`). Per row: phase chip (`:1250`), title trimmed to 64 (`:1252`), facts line `status · estimate · points · owner` (`:1243-1248`), gate badge (`:1233-1234`), due chip (`:1236`), acceptance chip (`:1237-1238`), deliverable glyph (`:1239`), blocked-age chip (`:1241-1242`), blocked reason (`:1254`), status pill (`:1257`). Closed tasks behind a disclosure (`:1266-1268`). Head meta line with project, sprint, `N in flight`, `N blocked` (`:1270-1277`). |
| Workload | `renderWorkload(m)` — `public/app.js:1295-1375` | One row per non-manager agent (`:1311`), grouped by the engine's departments (`:1312-1326`), sorted by utilisation descending then name (`:1359-1363`). Per row: agent icon, name, `title · status` (`:1346-1350`), capacity meter and `L h of C h (P%)` (`:1337-1341`), token dot (`:1342-1343`), current task (`:1344`). Head total `L h of C h (P%)` plus `N over capacity` (`:1371`). |
| Screen definition | `tools/ui_screens.js:154-187` | The `organization` screen is judged on `#fdContent .fd-wl-row` (`:157`, `:161`), `#fdContent .fd-board-row` (`:162`), `section[aria-labelledby="fdBoardTitle"]` (`:163`) and a JS invariant that the board's `.fd-count` badge equals the number of `.fd-board-row` elements (`:173`, asserted at `:180`). |

Three facts the panels depend on, each easy to get wrong:

- **The board's row set is "not closed", not "open".** The engine's open group is `['ready','in_progress','review']` (`agency.js:406`), so a filter on "open" silently drops every backlog and blocked task (`public/app.js:1216-1217`).
- **The console owns no status name.** Lane membership, tones and groups come from the engine's vocabulary (`agency.js:3571-3629`; carried at `public/model.js:200-209`); the console maps a tone to a class and nothing else (`public/app.js:1110-1120`).
- **The engine publishes the status *groups*, including a one-member `cancelled` group** (`agency.js:3601-3612`: `done: [done]`, `cancelled: [cancelled]`, `blocked: [blocked]`, `review: [review]`, `ready: [ready]`, `closed: [done, cancelled]`, `open`, `working`). The console exposes them as `m.doneStatuses`, `m.cancelledStatuses`, `m.blockedStatuses`, `m.reviewStatuses`, `m.readyStatuses`, `m.closedStatuses`, `m.openStatuses`, `m.workingStatus` (`public/model.js:202-209`, `:582-589`). **No lane may name a status the console invented.**

---

## 3. Board panel design

### 3.1 Information architecture — six lanes

The board becomes a **lane track**: six lanes side by side, in the order the office works, each a labelled column of task cards.

| lane | membership (engine vocabulary) | heading text source |
|---|---|---|
| `backlog` | every status in `m.statuses` (`public/model.js:188`) in none of `m.openStatuses`, `m.workingStatus`, `m.readyStatuses`, `m.reviewStatuses`, `m.blockedStatuses`, `m.doneStatuses`, `m.cancelledStatuses` — today exactly `backlog` (`agency.js:433`) | those status names, joined |
| `ready` | `m.readyStatuses` (`public/model.js:209`) | `m.readyStatuses`, joined |
| `in_progress` | `m.workingStatus` (`public/model.js:203`) | `m.workingStatus` |
| `review` | `m.reviewStatuses` (`public/model.js:208`) | `m.reviewStatuses`, joined |
| `blocked` | `m.blockedStatuses` (`public/model.js:207`) | `m.blockedStatuses`, joined |
| `done` | `m.doneStatuses` (`public/model.js:205`) | `m.doneStatuses`, joined |

A group that ever holds more than one status lists them joined by `, ` in the heading and holds the cards of all of them. The `backlog` lane is derived, not read: it is whatever is left over, so an engine that publishes a `backlog` group later moves that status out of this lane with no console change.

`cancelled` is **not** a lane. The engine publishes it as its own single-status group (`agency.js:3608`), so the board renders it as a separate collapsed disclosure, `Cancelled (N)`, below the lane track, each card carrying its own status pill. Nothing is ever shown under the heading of a status it does not hold.

Each lane is a `<section class="fd-board-lane">` whose `<h3>` carries the **engine's status name verbatim** and its count: `<h3><span class="fd-lane-name">backlog</span> <span class="fd-count">4</span></h3>`. The console renames nothing (D9); the visual capitalisation is CSS `text-transform`, so the accessible name stays the engine's word.

**Order inside a lane.** One rule, `createdAt` ascending (`public/app.js:1222`), except the `done` lane, which sorts by `completedAt` descending (falling back to `createdAt`) because the newest delivery is the one the reader wants first. `completedAt` is on the task record (`agency.js:2037`, written at `agency.js:2230`).

**The lane track scrolls horizontally** on desktop and tablet: `overflow-x: auto` with `scroll-snap-type: x proximity`. The console already scrolls a row of pills this way (`.fd-pills`, `public/app.css:746`); `scroll-snap-type` is **new** — no rule in `public/app.css` sets it today. At ≤ 560 px (`public/app.css:763`) the track becomes a vertical stack of lane sections in lane order, so no lane is hidden behind a scroll on a phone.

### 3.2 The task card — fields and where each comes from

Every field is read from the board payload the live poll already delivers: `GET /api/opencode/live` → `data.agency` = `agency.state(localDate())` (`server.js:3050-3056`, `server.js:2988`, `agency.js:3094-3115`), held by the console as `state.board` (`public/app.js:350`). `GET /api/agency/state` (`server.js:3404-3407`) returns the identical payload for a direct read; **the panel does not make that second request.**

| card field | source — API path | rendering |
|---|---|---|
| title | `state.board.tasks[].title` | `.fd-row-title`, `esc()`d, `trimText(t.title, 64)` with the full text in the `title` attribute (`public/app.js:1178-1181`, `:1252`) |
| phase | `state.board.tasks[].phase` | `.fd-board-phase.is-<slug>`; the slug is derived, never authored (`public/app.js:1123-1125`) |
| status | `state.board.tasks[].status` | `.fd-pillbadge` whose tone comes from `state.vocab.taskStatusTones[status]` (`agency.js:3579`) via `m.statusTones` (`public/model.js:189`) |
| project | `state.board.tasks[].projectId` → `m.projects[].name` (`public/model.js:325`) | a `.fd-row-sub` line — the office runs several projects at once and today's flat list names only the active project in its head (`public/app.js:1271-1272`) |
| owner | `state.board.tasks[].ownerId` → `state.board.roster[].name` via `m.agentById` (`public/model.js:417`), else the literal `unassigned` | facts line (`public/app.js:1229-1230`) |
| estimate / points | `state.board.tasks[].estimateHours`, `state.board.tasks[].points` | facts line, `Nh` / `Npt` (`public/app.js:1243-1248`) |
| due | `state.board.tasks[].dueAt` | chip, `dateLabel()` (`public/app.js:106-110`, `:1236`) |
| acceptance | `state.board.tasks[].acceptanceStatus` (`accepted` / `changes_requested`) | chip (`public/app.js:1237-1238`) |
| deliverable | `state.board.tasks[].deliverable` | tick glyph; presence only, never the `ref` path (`public/app.js:1239`) |
| gate | `state.vocab.gates[]` matched on `gate.phase === t.phase` (`agency.js:3587-3592`) plus `state.board.tasks[].gates[gate.id]`, shown while that value is not `approved` | badge with the published `label` and the shield glyph (`public/app.js:1163-1166`, `:1233-1234`) |
| blocked reason | `state.board.tasks[].blockedReason` | a danger line under the facts, trimmed to 72 (`public/app.js:1254`) |
| blocked age | the open escalation (`state.board.escalations[]` with no `resolvedAt`) whose `taskId` matches, and its `blockedSince` | `.fd-board-age` chip via `ageLabel()` (`public/app.js:1134-1143`, `:1241-1242`) |

Two fields are **new** to the card: the project name and the lane the card sits in. Both exist in the payload the console already holds.

**Card DOM order** (this is the reading order): `.fd-board-phase` chip → `.fd-row-main` (title, facts line, blocked reason) → the status pill → `.fd-board-chips` (gate, due, acceptance, deliverable, blocked age). The chip run is wrapped in `.fd-board-chips` (`display:flex; gap:6px; flex-wrap:wrap;`) so it can move onto its own line inside a 260 px lane without the card breaking. This moves the status pill **before** the chip run — today it is the row's last element (`public/app.js:1257`).

### 3.3 The states the panel must have

| state | trigger | what the panel shows |
|---|---|---|
| **Loading / not loaded** | `m === null` | the shipped copy `The office has not answered yet.` in `.fd-empty`, with `aria-busy="true"` on the panel body (`public/app.js:1197-1202`) |
| **Empty board** | the payload holds no tasks at all | `.fd-empty` reading **`No tasks on the board.`** — a **copy change** from the shipped `No open tasks on the board.` (`public/app.js:1284`), because the redesigned board's row set is "not closed", not "open". The lane track is replaced by that one line; six empty lanes are noise, not information |
| **Empty lanes** | the payload holds tasks but a lane has none | the lane renders its heading with the count `0` and no cards. A lane is never hidden for being empty — a reader must be able to see that `blocked` is empty, not infer it |
| **Error — malformed payload** | `state.board.tasks` is not an array | the shipped copy `Office board unavailable — agency payload malformed.` in `.fd-note.is-bad` (`public/app.js:1203-1209`) |
| **Error — office unreachable** | the poll failed | the last board stays on screen; the page-level OFFLINE banner says the office is not answering (`public/app.js:723-725`). The panel adds no second error of its own |
| **Stale poll** | the last successful poll is older than 21 s (three 7 s ticks) | `.fd-note.is-warn` reading `last updated Ns ago`, above the lanes (`public/app.js:1184-1189`, `:1282`) |
| **Stale revision** | the console holds a revision the office has moved past | the poll returns the board again and the panel re-renders once. No "out of date" badge: the board the reader sees is the office's board |
| **Locked** | the office refused this browser | the key gate and the page-level banner (`public/app.js:717-718`); the panel shows the not-loaded copy and never an empty board, so a locked console cannot be misread as an idle office |

The stale note measures the **console's reachability**, not the board's freshness: `state.lastSync` is stamped on every successful poll, changed board or not (`public/app.js:357`). An unchanged revision with a healthy poll therefore shows no note at all.

### 3.4 The refresh rule — what the panel does when the revision is unchanged

The board is served by revision. The console names the revision it holds (`public/app.js:341-343`, `state.boardRev` at `public/app.js:139`); the office sends the board only when the revision has moved (`wantsBoard`, `server.js:2883-2887`, called at `server.js:2988`). The console then keeps the board it has (`public/app.js:349-356`). `render()` replaces `#fdContent.innerHTML` wholesale on every poll (`public/app.js:1843-1858`), which destroys the lane track's scroll offset, the disclosure state and the keyboard focus. The rules that follow:

1. **An unchanged revision must not blank the panel.** The board stays exactly as it was.
2. **An unchanged revision must not lose the reader's place.** Three values move out of the DOM and into `state`, and are written back on every render: `state.boardCancelledOpen` (whether the `Cancelled (N)` disclosure is open); `state.boardTrackScroll` (the lane track's `scrollLeft`, read before the re-render and restored after it — restored explicitly, not assumed to survive the move); `state.boardFocusKey` (which control inside the board held focus, restored after the re-render). The panel holds no other state. Today the disclosure's state lives in a DOM attribute and collapses every seven seconds (`public/app.js:2116-2124`).
3. **A changed revision re-renders once.** The re-render is announced by nothing: see §5.4.
4. **The panel shows no revision badge and no "updated at" line.** Freshness is the stale note alone, and it is about the console's reachability.
5. **The office cannot vouch for its board** when there is no board file, so the revision is empty and the board is always sent (`server.js:2884`); the panel receives it like any other board.

### 3.5 Layout and the visual language

```
+--------------------------------------------------------------------------+
| Office Board                                              [fd-count] 12   |
| active project · Sprint 3 · 4d left · 5 in flight · 2 blocked            |
| [stale note, when the console has stopped reaching the office]           |
| +----------+ +--------+ +----------+ +--------+ +--------+ +-----+      |
| | BACKLOG 4| | READY 2| | IN_PROG 5| |REVIEW 1| |BLOCKED2| |DONE |      |
| | [card]   | | [card] | | [card]   | | [card] | | [card] | |(3) |      |
| | [card]   | |        | | [card]   | |        | | [card] | |     |      |
| +----------+ +--------+ +----------+ +--------+ +--------+ +-----+      |
| [ Cancelled (1) ]  (collapsed disclosure)                                |
+--------------------------------------------------------------------------+
```

Lane width is fixed at 260 px; the track scrolls. **The classes and tokens this panel relies on, all of which exist today:**

| thing | class / token | where |
|---|---|---|
| the panel | `.fd-panel`, `.fd-panel-head`, `.fd-panel-body` | `public/app.css:268-287` |
| a card | `.fd-row` + `.fd-board-row` | `public/app.css:530-536`, `:774` |
| the phase chip | `.fd-board-phase` + `.is-<phase>` | `public/app.css:775-791` |
| the gate badge, the age chip | `.fd-board-gate`, `.fd-board-age` | `public/app.css:793-799` |
| a count badge | `.fd-count` | `public/app.css:281-286` — **the selector is `.fd-panel-head .fd-count`; it must be generalised to `.fd-count`** so a lane heading can carry one |
| the group-heading look (a lane `<h3>`) | the declarations of `.fd-wl-dept` — 11 px, 700, uppercase, `.08em`, `--fd-muted` | `public/app.css:818-823` |
| the tone words | `statusToneClass()` → `.fd-pillbadge.tone-*` | `public/app.js:1110-1120`, `public/app.css:330-343` |
| the muted sub-line | `.fd-row-sub` | `public/app.css:539` |
| the empty and error lines | `.fd-empty`, `.fd-note.is-warn`, `.fd-note.is-bad` | `public/app.css:634`, `:545-553` |

New CSS this design needs — all thin wrappers over the tokens above, **no new hex value**: `.fd-board-lanes` (the scroll track), `.fd-board-lane` (a 260 px column), `.fd-board-lane h3` (the lane heading), `.fd-board-chips` (the chip run), `.fd-board-lane-toggle` (the `done` lane's collapse button, cloned from `.fd-board-toggle`, `public/app.css:800-812`), and the generalisation of `.fd-count`.

**The count invariant must survive the redesign.** `tools/ui_screens.js:173` compares the board panel's `.fd-count` with the number of `#fdContent .fd-board-row` elements. Under the lane design:

- `.fd-board-row` is carried by the cards of the **five open lanes** only — backlog, ready, in_progress, review, blocked. That set is exactly the tasks whose status is not in `m.closedStatuses`, which is what the shipped `.fd-count` counts (`public/app.js:1280`). The invariant therefore still holds.
- The `done` lane's cards and the `Cancelled (N)` disclosure's cards are `.fd-board-closed` (muted, `public/app.css:813`), not `.fd-board-row` — the class the shipped markup already distinguishes (`public/app.js:1249`, `:1262`).

---

## 4. Workload panel design

### 4.1 The row and its columns

One row per owner. Owners are the roster's non-manager agents (`public/app.js:1311`); managers belong to the Leadership panel (`public/app.js:1444-1454`) and are not repeated here.

**The panel keeps the console's row language.** It is not a `<table>`. The console owns one row layout — `.fd-row` (a bordered, rounded flex row) — and the panel's columns are that row's existing zones. A table would be a second layout to own, would need its own cell styling to reproduce the `.fd-row` look, and six named columns do not fit the 390 px viewport the office's sweep uses (`tools/ui_browser.js:39`). Instead **every numeric cell carries its own unit in words**, so each cell is self-describing to a screen reader and to a sighted reader with no header row:

| cell | value | source — API path |
|---|---|---|
| **owner** | name; `title · matrixRole · status` beneath; the token dot; the current task | `state.board.roster[].name`, `.title`, `.matrixRole` (`agency.js:336-346`); the console's model adds the category icon (`public/model.js:392-395`) and the status word (`public/model.js:381-389`) — the icon carries no rule of its own today, which is gap **G6** |
| **committed** | `14 h of 32 h (44 %)` — committed hours, ceiling and utilisation in one phrase | `state.board.roster[].loadHours` (the engine's sum of `estimateHours` over the open group, `agency.js:1358`, `:1364`; the open group is `agency.js:406`) and `.capacityHours` (`agency.js:342`, spread into the roster record at `agency.js:1363`; capacity is per sprint, two weeks, `agency.js:393`) |
| **free** | `18 h free` | `state.board.roster[].freeHours` — `max(0, ceiling − committed)`, `agency.js:1365` |
| **open work** | `3 open` | **not published by the engine** — see gap **G1** in §6. The console counts `state.board.tasks[]` by `ownerId` and `m.openStatuses` (`public/model.js:202`, `:245`) |
| **token state** | the dot, with its tooltip `tokenToday / tokenCapacity` | `state.board.roster[].tokenToday`, `.tokenCapacity`, `.tokenUtilization`, `.tokenExhausted` (`agency.js:1367-1370`) |
| **current task** | `now: <title>` | `state.board.roster[].activeTaskTitle` (`agency.js:1375`), carried as `m.agents[].currentTask` (`public/model.js:408`) |

**One number, one source.** Committed hours, ceiling, free hours and the raw utilisation come from the engine's roster record (`state.board.roster[]`); the console's model supplies only what the engine does not: the status word the model computes (`public/model.js:381-389`) and the current task's project (`public/model.js:408-413`). The engine's own status word (`agency.js:1373`) counts token spend as work and would say `working` for an idle agent that spent tokens; the panel shows the model's word, which also reports `blocked` and `review` verbatim — and the two are never shown in the same row.

**The utilisation percentage is printed from the raw ratio, not from the clamped one.** `state.board.roster[].utilization` is unclamped (`agency.js:1366`), so an over-capacity row reads `120 %`. The console's model clamps its copy to 0–1 (`public/model.js:402`), so the panel must not use `m.agents[].utilization` to detect over-capacity, and must not print `pctLabel(pct(load / cap))` — `pct()` clamps to 0–100 (`public/model.js:110-112`), which is right for the **bar fill** and wrong for the **printed number**. The fill stays clamped; the number does not.

**The free-hours figure is read from the roster, not derived.** `state.board.roster[].freeHours` exists (`agency.js:1365`); the console's model drops it (`public/model.js:390-415` carries a clamped `utilization` and no `freeHours`). See gap **G3** in §6.

The token dot and its tooltip (`public/app.js:1342-1343`) stay in the owner cell. The head total stays `L h of C h (P%)` over the rendered rows plus `N over capacity` (`public/app.js:1371`); the office-wide `m.metrics.utilization.percent` (`agency.js:2994`) is a different population — it counts every role, managers included — and is never the panel's total.

### 4.2 Capacity states

Four states, computed from the raw numbers, not from a clamped ratio. Each state is written in **words** in the committed cell, so colour is never the only carrier.

| state | rule | meter | text added to the committed cell |
|---|---|---|---|
| **free** | `committed < 0.7 × ceiling` | default fill (`public/app.css:350-353`) | — |
| **tight** | `0.7 × ceiling ≤ committed ≤ 0.95 × ceiling` | `.fd-meter.tone-amber` | — |
| **fully booked** | `0.95 × ceiling < committed ≤ ceiling` | `.fd-meter.tone-amber` | `fully booked`; free reads `0 h` |
| **over capacity** | `committed > ceiling` | `.fd-meter.tone-danger` (`public/app.css:859`) | `over by N h`; free reads `0 h` (the engine clamps free hours at zero, `agency.js:1365`) |

This **changes the shipped `capacityTone()`** (`public/app.js:1151-1160`), whose `ratio > 0.95` test paints an exactly-full row red — while its own comment says "An agent booked to exactly their capacity is fully booked, not over: the tone stays amber" (`public/app.js:1147-1149`). The code contradicts its comment; this design settles it in favour of the comment, because the engine's own definition of over-capacity is `committed > ceiling` (`agency.js:1365-1366`, and `agency.js:2995` where the engine counts the over-allocated agents).

`capacityHours` of 0 or missing is not a state: there is no meter and the committed cell reads `— capacity n/a` (`public/app.js:1336-1341`).

### 4.3 Grouping and sort order

Unchanged from the shipped panel: groups are the engine's departments, in the engine's order (`agency.js:3617`; `public/app.js:1312-1326`); inside a group, rows sort by utilisation descending, then name ascending (`public/app.js:1359-1363`). An over-capacity row has the highest ratio in its group, so it is already first — no extra rule is needed, and none is added.

### 4.4 The states the panel must have

| state | trigger | what the panel shows |
|---|---|---|
| **Loading / not loaded** | `m === null` | `The office has not answered yet.` in `.fd-empty`, `aria-busy="true"` (`public/app.js:1297-1302`) |
| **Empty roster** | no non-manager agents | `No agents registered.` in `.fd-empty` (`public/app.js:1365`) |
| **Error — malformed payload** | `state.board.roster` is present and not an array | `Workload unavailable — agency payload malformed.` in `.fd-note.is-bad` (`public/app.js:1303-1309`) |
| **Stale poll** | last successful poll older than 21 s | the same `.fd-note.is-warn` as the board (`public/app.js:1184-1189`, `:1370`) |
| **Offline / locked** | the poll failed or the office refused the browser | the last rows stay; the page-level banner says so (`public/app.js:716-727`) |
| **No capacity for an owner** | `capacityHours` is 0 or missing | no meter; the committed cell reads `— capacity n/a` (`public/app.js:1336-1341`) |

### 4.5 Narrow width

The shipped workload row carries about 364 px of fixed columns — `.fd-wl-load` is `flex: 0 0 150px`, `.fd-wl-now` is capped at 170 px, plus the 8 px token dot (`public/app.css:825-834`) — against roughly 330 px of usable width at the 390 px phone viewport the office's sweep uses (`tools/ui_browser.js:39`). This design fixes it in the console's own idiom:

- the three numeric cells (committed, free, open work) move into one wrapper, `.fd-wl-nums` (`display:flex; gap:14px; align-items:center;`);
- at ≤ 560 px (`public/app.css:763`), `.fd-wl-row` gets `flex-wrap: wrap` and `.fd-wl-nums` takes `flex: 1 1 100%`, so the numbers occupy their own line under the identity; `.fd-wl-now` drops to `max-width: 120px`;
- the board's card gets the same treatment: `.fd-board-row` wraps and `.fd-board-chips` takes `flex: 1 1 100%`, so the chip run sits under the title instead of overflowing.

---

## 5. Interaction and accessibility

### 5.1 Keyboard paths and focus order

- The lane track is **not** a tab stop per lane: it scrolls with the pointer, the trackpad, or the arrow keys once it has focus. The track is a focusable, labelled scroll region — `role="region"`, `aria-label="Office board lanes"`, `tabindex="0"` — because a scrollable region that cannot be reached by keyboard cannot be scrolled by keyboard (WCAG 2.1.1).
- The **only** controls in the board panel are the `done` lane's collapse toggle and the `Cancelled (N)` disclosure: real `<button type="button">` elements with `aria-expanded` and `aria-controls` pointing at the list each shows (`public/app.js:1266-1268` for the shipped disclosure; `:2116-2124` for the delegated handler). Enter and Space operate them. Task cards are content, not links, and take no `tabindex`.
- Focus order is the DOM order: page head → board panel (lane track region → `done` toggle → `Cancelled (N)` disclosure) → workload panel (no controls) → Leadership → Escalations → the Orchestrator composer → Standup (`public/app.js:1438-1489`).
- **Focus survives the poll.** The three values in §3.4 are held in `state`, so the focused control is restored after the re-render. Today the wholesale `#fdContent` replacement (`public/app.js:1843`) destroys it, and the disclosure collapses every seven seconds.

### 5.2 Accessible names of every control

| control | accessible name | source of the name |
|---|---|---|
| lane track scroll region | `Office board lanes` | `aria-label` |
| `done` lane collapse toggle | `done, N tasks, collapsed` / `…, expanded` | the button's text is the engine's status name plus the count; `aria-expanded` carries the state |
| `Cancelled (N)` disclosure | `cancelled, N tasks, collapsed` / `…, expanded` | as above, with the engine's status name (`m.cancelledStatuses`) |
| the token dot | `tokens 412 of 800` / `tokens exhausted` | `role="img"` + `aria-label`, because a `title` on an empty `<span>` is not an accessible name (`public/app.js:1352`; the gap is recorded in `docs/office-board-workload-panels-spec-2026-12-05.md` §8) |

No control in either panel is named by an icon alone, and no control communicates state by colour alone. Every numeric cell in the workload panel is a phrase (`14 h of 32 h (44 %)`, `18 h free`, `3 open`), so no column header is needed and none is invented.

### 5.3 Contrast, hit size and motion

- Every colour on both panels is an existing `--fd-*` token (`public/app.css:13-53`). **No new hex value is introduced anywhere.** Text tokens are `--fd-text`, `--fd-text-2` and `--fd-muted`; accents are `--fd-cyan`, `--fd-blue`, `--fd-violet`, `--fd-green`, `--fd-amber`, `--fd-red`.
- **The rule, not a hand-computed table.** Body text on a panel surface must measure ≥ 4.5:1 and the meter fill ≥ 3:1 against its track (WCAG 1.4.11). The panel surface is translucent (`--fd-panel: rgba(12,24,48,.72)`, `public/app.css:17`), so a ratio depends on what lies behind it; the check is therefore made in the browser against the rendered panel, not computed by hand from the token hexes. Acceptance criterion 27 says exactly how.
- Hit size: the disclosure buttons are `padding: 8px 12px` at 12 px — about 32 px tall, over the 24 × 24 px minimum of WCAG 2.2 AA 2.5.8 (`public/app.css:800-812`). No hit target in either panel is smaller than 24 px.
- Focus is visible: the shipped `.fd-board-toggle:focus-visible` rule draws a 2 px cyan outline at 2 px offset (`public/app.css:812`). The lane track and the lane toggle need the same rule; no focusable element is added without a matching `:focus-visible` outline.
- Reduced motion: the lane track's scrolling and any card transition are CSS-only and are disabled inside the existing `@media (prefers-reduced-motion: reduce)` block (`public/app.css:421-423`). No JavaScript timer animates anything.

### 5.4 Screen-reader reading order

`#fdContent` is already `aria-live="polite"` (`public/index.html:86`). The design **narrows** it and adds no second live region:

- Each panel body carries `aria-live="off"`. Under ARIA the nearest ancestor with a live-region setting governs, so the panel's contents stop being announced on the seven-second wholesale re-render, while `#fdContent` remains the console's single live region.
- **No `role="status"` line is added.** A status line inside a polite ancestor is a second live region and double-announces. The board's numbers are visible in the lanes and in the head meta line (`N in flight · N blocked`, `public/app.js:1276-1277`); they are not announced. This is a deliberate trade, recorded in §8.
- A **task card** is read in DOM order, and the DOM order is the visual order (§3.2): phase chip, title, facts line, blocked reason, status word, then the chips (gate, due, acceptance, deliverable, blocked age).
- A status is always spoken as a word (`in_progress` as the engine wrote it), never as a colour or a pill shape.

---

## 6. Named gaps between the API and what the panels want

**G1 — the per-owner open-work count is not published by the office.** *(an API gap)* The panel wants "how many open items does this owner hold". The engine's roster record (`agency.workload()`, `agency.js:1353-1380`) publishes `loadHours`, `freeHours`, `utilization`, the token state, `status`, `activeTaskId`, `activeTaskTitle` and `sessionStatus` — and **no task count**. The console's model publishes none either. *Route change needed:* add `openTasks` to the roster record in `agency.workload()` (`agency.js:1362-1378`). **No new route and no new fetch are needed** — that record is already served by `GET /api/agency/workload` (`server.js:3459-3462`) and already carried in `agency.state().roster` (`agency.js:3105`, delivered by `server.js:2988`). *This design does not require it:* the console counts `state.board.tasks[]` by `ownerId` and `m.openStatuses` (`public/model.js:202`, `:245`). The count is therefore a console-side derivation, and the implementation must not claim it came from the engine.

**G2 — `metrics.currentSprint.openTasks` is not the board's count.** *(a wrong number to avoid)* `state.board.metrics.currentSprint.openTasks` (`agency.js:2984`) counts the active sprint's tasks whose status is not `done`. It is scoped to **one sprint of the active project** and it counts `cancelled` tasks as open. The board's own count is the number of tasks whose status is not in `m.closedStatuses`. The board's `.fd-count` badge must show the board's count (`public/app.js:1280`) and never `currentSprint.openTasks`.

**G3 — free hours and the raw utilisation are in the payload but not in the model's agents.** *(a console-side join, not an API gap)* `state.board.roster[].freeHours` (`agency.js:1365`) and the unclamped `state.board.roster[].utilization` (`agency.js:1366`) exist in the payload the console already holds, but `buildModel()` drops `freeHours` and clamps `utilization` to 0–1 (`public/model.js:390-415`). *Change needed:* either carry `freeHours` and the raw ratio into `buildModel()`, or join `state.board.roster[]` by `id` in the renderer. No route change is needed either way. This design fixes the **rule** (the engine's roster record is the source for every hour figure) and leaves the join to the implementer.

**G4 — the token dot carries no accessible name.** *(a console-side fix, not an API gap)* The token dot is an empty `<span class="fd-wl-token">` whose only name is a `title` attribute (`public/app.js:1352`), and a `title` on an empty element is not an accessible name — §5.2 already names the gap against the as-built record. *Change needed:* give the dot `role="img"` with an `aria-label` that carries `tokenToday / tokenCapacity` (or `tokens exhausted`), and keep the `title` for the pointer path. The dot's own rule (size, shape, tones) is `public/app.css:826-833`; nothing in the stylesheet needs to change for the name.

**G5 — `.fd-row-sub.is-danger` has no rule.** *(a console-side fix, not an API gap)* The blocked task card prints its blocked reason in `<div class="fd-row-sub is-danger">` (`public/app.js:1254`), but the stylesheet has a rule for `.fd-row .fd-row-sub` (`public/app.css:539`) and **no** rule for `.is-danger` anywhere, so the reason is painted in the muted colour and the danger tone never applies. *Change needed:* add the `.fd-row-sub.is-danger` rule to the console's own tokens. No API change is implied.

**G6 — `.fd-agent-icon` is scoped to the agent card, not to the workload row.** *(a console-side fix, not an API gap)* The workload row renders `<span class="fd-agent-icon">` (`public/app.js:1346`), but the only rule for that class is `.fd-agent .fd-agent-icon` (`public/app.css:377-384`), so the workload row's icon falls outside the rule and does not pick up the agent accent or the 30 px box. *Change needed:* either widen the rule or give the workload row's icon its own class. No API change is implied.

---

## 7. Acceptance criteria

Each criterion is one falsifiable claim naming the panel and an observable fact, and names how it is proved. **Two proof mechanisms, both real-browser:**

- **(S)** — a measure in the `organization` entry of `tools/ui_screens.js:154-187`, evaluated in the browser by `tools/ui_verify.js` on desktop (1440 × 900) and phone (390 × 844) (`tools/ui_browser.js:38-39`). A screen fails on any browser-console error (`tools/ui_browser.js:416`). This is the repeatable sweep, and the same definitions are what the **playwright MCP server** runs through `.playwright-mcp/owner-console.js` (`docs/ui-verification.md:16`, `:78-96`).
- **(P)** — a browser check through the **playwright MCP server** against the probe the implementation must expose: `window.__fdPanels = { state, renderBoard, renderWorkload };` — one line in `public/app.js`, read-only. The empty, malformed and stale states cannot be produced by a live office, so they are rendered in the browser with a stubbed payload and read back from the real DOM. **A hand-rolled HTTP assertion against `/api/agency/*` satisfies nothing here.**

**Board panel**

1. The Office Board panel renders six `.fd-board-lane` sections, each with an `<h3>` carrying a status name published by the engine's vocabulary and the number of cards in that lane. *(S: `lanes`, `laneCounts`)*
2. Every card appears in exactly one lane, and the lane's status name equals the status written on that card's status pill. *(S: `laneExclusive`)*
3. A task whose status is `backlog` is in the `backlog` lane, one whose status is `blocked` is in the `blocked` lane, and one whose status is `ready` is in the `ready` lane, on the same rendered screen. *(S: `laneExclusive`)*
4. A task whose status is `cancelled` is under the `Cancelled (N)` disclosure and under no lane heading. *(S: `cancelledSeparate`)*
5. The board panel head's `.fd-count` equals the number of `.fd-board-row` elements — the invariant `tools/ui_screens.js:173` already asserts — and the `done` lane's cards and the cancelled cards are **not** `.fd-board-row`. *(S: the existing `boardCount` measure, plus `closedNotRows`)*
6. Each card carries a phase chip, a title, a facts line naming the owner, the project name, and a status pill whose text is the card's own status string. *(S: `cardFields`)*
7. A blocked card shows the age of its open escalation, formatted as `ageLabel()` writes it, and a card that is not blocked shows no age chip. *(S: `blockedAge`)*
8. A card whose phase carries a gate and whose own `gates[gate.id]` is not `approved` shows the gate's published label; the same card shows no gate badge once `gates[gate.id]` is `approved`. *(S: `gateBadge`)*
9. The `done` lane's cards are sorted by `completedAt` descending. *(S: `doneOrder`)*
10. With the payload malformed, the panel shows exactly one `.fd-note.is-bad` reading `Office board unavailable — agency payload malformed.` and no lane. *(P: render with `state.board = { tasks: 'not-an-array' }`)*
11. With no tasks in the payload, the panel shows exactly one `.fd-empty` reading `No tasks on the board.` and no lane track. *(P: render with `state.board = { tasks: [] }`)*
12. A lane with no cards renders its heading with the count `0`. *(P: render with a payload holding one task in one lane)*
13. The `done` lane toggle and the `Cancelled (N)` disclosure are `<button type="button">` elements with `aria-expanded` and `aria-controls`, reachable by Tab and operated by Enter and Space. *(S: `controls`)*
14. With the board revision unchanged across two consecutive polls, the `Cancelled (N)` disclosure that was open is still open, the lane track's horizontal scroll offset is unchanged, and the focused control inside the board panel is still focused. *(P: drive two polls in the browser with the same revision, then read `state.boardCancelledOpen`, the track's `scrollLeft` and `document.activeElement`)*
15. With a stale poll (last successful poll older than 21 s), the panel keeps its cards and shows a `.fd-note.is-warn` containing `last updated`. *(P: render with `state.lastSync` set 30 s in the past)*

**Workload panel**

16. The panel renders one row per non-manager agent of the roster and no row for a manager — the Leadership panel owns managers (`public/app.js:1444-1454`). *(S: `workload`, `noManagers`)*
17. Each row shows the owner's committed hours, ceiling, free hours and open-work count, and the committed figure equals the engine's `loadHours` for that owner (`agency.js:1364`). *(S: `wlNumbers`)*
18. The utilisation printed in a row equals the **raw** `loadHours / capacityHours`, so a row at 120 % reads `120 %` and not `100 %`. *(S: `wlPercent`)*
19. The free-hours cell of a row whose committed hours exceed its ceiling reads `0 h`, and the row carries the over-capacity treatment (`over by N h` and a danger meter). *(S: `wlOver`)*
20. A row whose committed hours equal its ceiling exactly is labelled `fully booked` and is not given the over-capacity treatment — the state the engine means by over-capacity is `committed > ceiling` (`agency.js:1365`, `:2995`). *(S: `wlFull`)*
21. Rows are grouped by the engine's departments in the engine's order, and inside a group they are ordered by utilisation descending then name ascending. *(S: `wlOrder`)*
22. The head total equals the sum of the committed hours of the rows it renders, and the `N over capacity` figure equals the number of rendered rows above their ceiling. *(S: `wlTotal`)*
23. Every numeric cell in a workload row is a phrase that carries its own unit — hours, a percentage, a count — and no cell relies on a column heading. *(S: `wlSelfDescribing`)*
24. The token dot carries a non-empty accessible name (it is not colour-only). *(S: `tokenNamed`)*

**Both panels, accessibility and hygiene**

25. Neither panel introduces a second live region: both panel bodies carry `aria-live="off"`, and the Organization screen contains exactly one element with an explicit `aria-live` or `role="status"` — the pre-existing `#fdContent`. *(S: `liveRegions`)*
26. The lane headings are `<h3>` elements in DOM order, and the lane track is a labelled `role="region"` with `tabindex="0"`. *(S: `laneLandmarks`)*
27. The rendered contrast of the lane heading text and of `.fd-row-sub` against their panel background is at least 4.5:1, measured in the browser from the computed colours. *(S: `contrast` — a `kind: 'js'` measure, the same mechanism as `tools/ui_screens.js:173`)*
28. The console's browser log contains no error while the Organization screen is open and the board polls — the sweep fails a screen on any console error (`tools/ui_browser.js:416`; `docs/ui-verification.md:64-68`). *(S: the sweep result)*
29. The sweep `node tools/ui_verify.js` passes on desktop and on phone with the `organization` screen judged by `tools/ui_screens.js:154-187`, and on the phone layout every lane is visible without the page itself scrolling horizontally. *(S: the sweep result)*
30. Neither panel issues a request to `/api/agency/state`, `/api/agency/workload` or `/api/agency/metrics`: the browser's resource log for the Organization screen names none of them, and every figure comes from the payload the live poll already holds. *(S: `noExtraReads` — a `kind: 'js'` measure over `performance.getEntriesByType('resource')`)*

**Verification pass (2026-12-06).** Every citation in §§1–8 and in the header was re-read against the tree at commit `0079b9c`: 215 citations (170 naming a file and 45 continuing the line of the citation before them), of which 43 had drifted and were corrected — the console's own panel code did not move, so every drifted citation was into `agency.js` or `server.js`, both of which grew since this spec was first written. Gaps **G4**, **G5** and **G6** were opened by this pass: three console-side defects the spec did not name before, each with the code that proves it. **No browser was run for this pass**, so this document makes no rendered, console-error, live-state or responsive claim; criteria 27–30 are the browser evidence, and the sweep `node tools/ui_verify.js` (with `tools/ui_screens.js`) is what proves them.

---

## 8. What this design does not decide

- **How the console joins `state.board.roster[]` to `m.agents[]`.** The rule is fixed (the engine's roster record is the source for every hour figure, §4.1); whether `freeHours` and the raw ratio are carried into `buildModel()` or joined in the renderer is the implementer's call. `public/model.js:390-415` and `agency.js:3105` are the two places that decide it (gap **G3**).
- **Whether the engine should publish the per-owner open-task count.** This design computes it in the console and names the engine change that would make it official (gap **G1**). It is an engine task with its own gate and is not assumed here.
- **Announcing board changes to a screen reader.** The panels do not announce them (§5.4). A single announcement per revision would need a second live region, or `#fdContent` taken over — and `#fdContent` is the whole console, not these two panels. The trade is deliberate and reversible.
- **The exact contrast ratios.** §5.3 states the rule; criterion 27 measures it in the browser. No ratio was computed by hand for this document, and no browser was run for it.
- **The other Organization surfaces.** Leadership, Escalations, the Orchestrator composer and Standup are untouched (`public/app.js:1442-1489`).
- **The card's visual language beyond the fields listed.** Type, spacing, radius and colour stay the console's tokens (`public/app.css:13-53`); a card is a `.fd-row` with the board's chips.
- **Whether the office should publish a backlog count, a per-lane count or a revision badge.** Not needed, and the console is not the place to invent them.
- **Any write path.** Both panels stay read-only (§1).

---

## 9. Sources read for this design

`public/index.html:86`, `:104-117`, `:119` · `public/app.js:63-67`, `:82-86`, `:106-112`, `:116-140`, `:150-174`, `:220-243`, `:291-299`, `:334-376`, `:388-402`, `:469`, `:479`, `:716-727`, `:1103-1375`, `:1429-1490`, `:1796-1865`, `:2048`, `:2116-2124`, `:2225-2226` · `public/model.js:98-139`, `:180-209`, `:244-252`, `:261-371`, `:374-417`, `:460-461`, `:556-596`, `:647-680` · `public/app.css:13-53`, `:229`, `:268-297`, `:330-357`, `:377-384`, `:415-423`, `:525-564`, `:634`, `:725-769`, `:771-836`, `:859` · `server.js:1202-1209`, `:2883-2887`, `:2971-3000`, `:3056`, `:3237`, `:3346`, `:3403-3468` · `agency.js:236-269`, `:276-318`, `:362-364`, `:375-434`, `:1155`, `:1353-1380`, `:1455-1497`, `:1878-1901`, `:1944-1957`, `:2068-2082`, `:2311-2324`, `:2569-2570`, `:2624-2763`, `:2790`, `:3094-3115`, `:3243-3302` · `tools/ui_screens.js:154-187` · `tools/ui_browser.js:1-80`, `:337-344`, `:360-429` · `docs/role-guidelines.md:741` · `docs/design-escalation-panel.md:20-56` · `docs/ui-verification.md:15-16`, `:49-96` · `docs/office-board-workload-panels-spec-2026-12-05.md` (as-built record) · `docs/proj-office-build-board-workload-design.md` (build spec) · `docs/design-office-board-workload-panels.md` (2026-11-09; superseded by this document).

<!-- office:board-history-record -->
# Office Board & Workload Panels — Design

**Task:** `task_an7ckq` · "Design office board & workload panels" · phase Design · owner `ux` (`ui_ux_designer`) · deliverable: doc
**Scope:** Console UI, Organization screen (`#/organization`): Office Board + Workload & Resources. Client-only rendering from the live poll; no new fetch, dependency, or `state/` write.
**Bar:** WCAG 2.2 Level AA.
**Canonical spec:** `docs/design-office-board-workload-panels.md` (do not edit). Companion data: `docs/project-sprint-task-data-model.md`, `docs/agency-workflow-requirements-map.md`.

---

## 1. Panels, fields and states

Both panels live in `screenOrganization()` in `public/app.js` (`:1429`), in order: `renderBoard(m)` (`:1195`), then `renderWorkload(m)` (`:1295`), then the Leadership + Escalations grid and the Orchestrator section (untouched). Both read one view model `m = model()` rebuilt from the single live poll.

### 1.1 Office Board — six lanes

Horizontally scrolling lane track (`overflow-x: auto`, `scroll-snap-type: x proximity`), 260 px per lane; stacks vertically at ≤ 560 px. Lanes and membership (engine vocabulary):

| lane | membership |
|---|---|
| `backlog` | statuses not in open/working/ready/review/blocked/done/cancelled |
| `ready` | `m.readyStatuses` |
| `in_progress` | `m.workingStatus` |
| `review` | `m.reviewStatuses` |
| `blocked` | `m.blockedStatuses` |
| `done` | `m.doneStatuses` |

`cancelled` is **not** a lane — a separate collapsed disclosure `Cancelled (N)` below the track, each card keeping its own status pill. A lane with no cards still renders its heading with count `0`. Status names are the engine's verbatim; capitalisation is CSS `text-transform` so the accessible name stays the engine's word. Order inside a lane: `createdAt` asc, except `done` sorts by `completedAt` desc (fallback `createdAt`). Each lane is `<section class="fd-board-lane">` with `<h3><span class="fd-lane-name">{status}</span> <span class="fd-count">{n}</span></h3>`.

Task card DOM order (reading order): `.fd-board-phase` chip → `.fd-row-main` (title trimmed to 64, facts line, blocked reason trimmed to 72) → status pill → `.fd-board-chips` (gate, due via `dateLabel()`, acceptance, deliverable tick, blocked age via `ageLabel()`). Chips wrap onto their own line inside a 260 px lane. Header meta: project name, sprint + days remaining (or "No active sprint"), `{inFlight} in flight`, `{blocked} blocked`, plus open-count badge. Stale note "last updated Ns ago" above the lanes when last sync > 21 s.

Card fields and sources:

| card field | source | rendering |
|---|---|---|
| title | `tasks[].title` | `.fd-row-title`, `esc()`d, trimmed to 64, full text in `title` |
| phase | `tasks[].phase` | `.fd-board-phase.is-<slug>` (slug derived) |
| status | `tasks[].status` | `.fd-pillbadge` tone from `vocab.taskStatusTones[status]` via `m.statusTones` |
| project | `tasks[].projectId` → `m.projects[].name` | `.fd-row-sub` line |
| owner | `tasks[].ownerId` → roster name via `m.agentById`, else `unassigned` | facts line |
| estimate / points | `tasks[].estimateHours`, `tasks[].points` | facts line, `Nh` / `Npt` |
| due | `tasks[].dueAt` | chip via `dateLabel()` |
| acceptance | `tasks[].acceptanceStatus` | chip: `accepted` → ok, `changes requested` → danger, `pending` → none |
| deliverable | `tasks[].deliverable` | tick glyph, presence only, never the `ref` path |
| gate | `vocab.gates[]` matched on `gate.phase === task.phase`, plus `task.gates[gate.id]`, shown while not `approved` | badge with published `label` + shield icon |
| blocked reason | `tasks[].blockedReason` | danger line under facts, trimmed to 72 |
| blocked age | open escalation whose `taskId` matches, and its `blockedSince` | `.fd-board-age` chip via `ageLabel()`; no open escalation ⇒ no age chip |

Board states:

| state | trigger | what the panel shows |
|---|---|---|
| Loading / not loaded | `m === null` | "The office has not answered yet." in `.fd-empty`, `aria-busy="true"` on body |
| Empty board | payload holds no tasks at all | `.fd-empty` "No tasks on the board." (copy change from shipped "No open tasks on the board.") |
| Empty lanes | payload holds tasks but a lane has none | lane heading with count `0`, no cards; lane never hidden |
| Malformed payload | `state.board.tasks` not an array | `.fd-note.is-bad` "Office board unavailable — agency payload malformed." |
| Office unreachable | poll failed | last board stays; page-level OFFLINE banner; panel adds nothing |
| Stale poll | last successful poll older than 21 s | `.fd-note.is-warn` "last updated Ns ago", above the lanes |
| Locked | office refused this browser | key gate + page banner; panel shows not-loaded copy (never an empty board) |

Refresh rule: board served by revision; `render()` replaces `#fdContent.innerHTML` wholesale every poll, destroying scroll offset, disclosure state and focus. Three values move into `state` and are written back on every render: `state.boardCancelledOpen` (whether the `Cancelled (N)` disclosure is open), `state.boardTrackScroll` (lane track `scrollLeft`, read before re-render, restored after), `state.boardFocusKey` (which control inside the board held focus, restored after). An unchanged revision must not blank the panel, lose the reader's place, or re-render nothing. No revision badge and no "updated at" line: freshness is the stale note alone, measuring the console's reachability.

### 1.2 Workload & Resources — rows

One row per non-manager agent (`manager === false`); managers live in the Leadership panel and are not repeated. Grouped by the engine's departments in engine order (`vocab.departments`); unknown departments sort last, then alphabetically; inside a group, rows sort by utilisation desc then name asc. Row language is `.fd-row` (not a `<table>`) — six columns do not fit a 390 px phone. Every numeric cell carries its own unit in words, so each cell is self-describing with no header row.

| cell | value | source |
|---|---|---|
| owner | name; `title · matrixRole · status` beneath; token dot; current task | `roster[].name, .title, .matrixRole` (engine); model adds category icon and status word |
| committed | `X h of Y h (Z %)` — committed, ceiling, utilisation | `roster[].loadHours` (engine sum of `estimateHours` over the open group) and `.capacityHours` (per sprint, 2 weeks) |
| free | `N h free` | `roster[].freeHours` = `max(0, ceiling − committed)` |
| open work | `N open` | not published by the engine (gap G1) — console counts `tasks[]` by `ownerId` and `m.openStatuses` |
| token state | the dot, tooltip `tokenToday / tokenCapacity` | `roster[].tokenToday, .tokenCapacity, .tokenUtilization, .tokenExhausted` |
| current task | `now: <title>` | `roster[].activeTaskTitle`, carried as `m.agents[].currentTask` |

One number, one source: committed, ceiling, free and raw utilisation come from the engine's roster record; the model supplies only the status word it computes and the current task's project. The engine's own status word counts token spend as work and would say `working` for an idle agent that spent tokens; the panel shows the model's word, which also reports `blocked` and `review` verbatim. The two are never shown in the same row.

The utilisation percentage is printed from the **raw** ratio, not the clamped one: `roster[].utilization` is unclamped, so an over-capacity row reads `120 %`. The console's model clamps its copy to 0–1, so the panel must not use `m.agents[].utilization` to detect over-capacity and must not print `pctLabel(pct(load/cap))` (which clamps to 100 %). The bar fill stays clamped; the printed number does not.

Free hours is read from the roster, not derived (`roster[].freeHours` exists; the model drops it — gap G3).

The token dot and tooltip stay in the owner cell. The head total stays `L h of C h (P%)` over the rendered rows plus `N over capacity` (or `none over capacity`); the office-wide `m.metrics.utilization.percent` is a different population (every role, managers included) and is never the panel's total.

Capacity states (computed from raw numbers; each state written in words so colour is never the only carrier):

| state | rule | meter | text added to committed cell |
|---|---|---|---|
| free | `committed < 0.7 × ceiling` | default fill | — |
| tight | `0.7 × ceiling ≤ committed ≤ 0.95 × ceiling` | `.fd-meter.tone-amber` | — |
| fully booked | `0.95 × ceiling < committed ≤ ceiling` | `.fd-meter.tone-amber` | `fully booked`; free reads `0 h` |
| over capacity | `committed > ceiling` | `.fd-meter.tone-danger` | `over by N h`; free reads `0 h` (engine clamps free at zero) |

This changes the shipped `capacityTone()`, whose `ratio > 0.95` test paints an exactly-full row red while its own comment says exactly-full is fully booked, not over. Settle in favour of the comment: the engine defines over-capacity as `committed > ceiling`. `capacityHours` of 0 or missing is not a state — no meter, committed cell reads `— capacity n/a`.

Workload states:

| state | trigger | what the panel shows |
|---|---|---|
| Loading / not loaded | `m === null` | "The office has not answered yet." in `.fd-empty`, `aria-busy="true"` |
| Empty roster | no non-manager agents | "No agents registered." in `.fd-empty` |
| Malformed payload | `state.board.roster` present and not an array | `.fd-note.is-bad` "Workload unavailable — agency payload malformed." |
| Stale poll | last successful poll older than 21 s | same `.fd-note.is-warn` as the board |
| Offline / locked | poll failed or office refused the browser | last rows stay; page-level banner says so |
| No capacity | `capacityHours` is 0 or missing | no meter; committed cell reads `— capacity n/a` |

---

## 2. Data contract

One live poll: `GET /api/opencode/live` → `data.agency` (= `agency.state(localDate())`), held as `state.board`; plus `GET /api/agency/vocabulary` → `state.vocab`. No direct `/api/agency/state`, `/api/agency/workload` or `/api/agency/metrics` call from the browser. Panels read `m = model()`, rebuilt from that payload.

Underlying routes (server.js), for reference — the panels consume these shapes only through the live poll:

| route | returns (server.js) |
|---|---|
| `GET /api/agency/state` (`:3834`) | `agency.state(localDate())` — the board payload the live poll carries as `data.agency` |
| `GET /api/agency/workload` (`:3889`) | `{ roster: agency.workload(localDate()) }` |
| `GET /api/agency/metrics` (`:3857`) | `agency.metrics(projectId?, localDate())` (project-scoped, P6) |
| `GET /api/agency/vocabulary` (`:3827`) | `agency.vocabulary()` |
| `GET /api/opencode/live` (`:3345`) | `fetchLiveData(boardRev)` — board served by revision |

Shapes consumed:

| source | shape consumed |
|---|---|
| `state.board.tasks[]` | `id, title, projectId, phase, role, estimateHours, points, ownerId, status, gates, blockedReason, createdAt, startedAt, completedAt, dueAt, deliverable, acceptanceStatus, sprintId` |
| `state.board.roster[]` | `id, name, title, matrixRole, manager, department, phases, capacityHours, loadHours, freeHours, utilization, tokenToday, tokenCapacity, tokenUtilization, tokenExhausted, tokenDay, tokenStale, status, activeTaskId, activeTaskTitle, sessionStatus, sessionId` |
| `state.board.projects[]` | `id, name, status, goal` (board header) |
| `state.board.sprints[]` | `id, name, status, endDate` (days remaining) |
| `state.board.escalations[]` | `id, taskId, level, owner, matrixRole, blockedSince, resolvedAt, resolution` (open = no `resolvedAt`) |
| `state.board.metrics` | `project, currentSprint, utilization, tokens, escalations` |
| `state.vocab` | `phases, gates[] {phase,id,label,approverRoles}, departments, taskStatusTones, taskStatusGroups {open,working,closed,blocked,review,ready,done,cancelled}` |
| `m` (model) | `tasks, agents, projects, agentById, statusTones, closedStatuses, openStatuses, workingStatus, readyStatuses, reviewStatuses, blockedStatuses, doneStatuses, cancelledStatuses, metrics, lastSync, connected` |

Rules: the engine names every status and group; the console maps a tone to a class and nothing else. The board renders every task **not** in `m.closedStatuses` (not `m.openStatuses`, which would silently drop `backlog` and `blocked` rows).

---

## 3. Accessibility bar (WCAG 2.2 AA)

- Lane track is not a tab stop per lane: it scrolls with pointer, trackpad or arrow keys once focused. It is a focusable labelled scroll region — `role="region"`, `aria-label="Office board lanes"`, `tabindex="0"` — because a scrollable region that cannot be reached by keyboard cannot be scrolled by keyboard (WCAG 2.1.1).
- The only controls in the board panel are the `done` lane collapse toggle and the `Cancelled (N)` disclosure: real `<button type="button">` with `aria-expanded` and `aria-controls` pointing at the list each shows. Enter and Space operate them. Task cards are content, not links, and take no `tabindex`.
- Focus order is DOM order: page head → board panel (lane track region → `done` toggle → `Cancelled (N)` disclosure) → workload panel (no controls) → Leadership → Escalations → Orchestrator composer → Standup.
- Focus survives the poll via the three `state` values in §1.1. Today the wholesale `#fdContent` replacement destroys it and the disclosure collapses every seven seconds.
- Accessible names: lane track scroll region `Office board lanes` (`aria-label`); `done` lane collapse toggle `done, N tasks, collapsed` / `…, expanded` (button text = engine status name + count; `aria-expanded` carries state); `Cancelled (N)` disclosure `cancelled, N tasks, collapsed` / `…, expanded`; token dot `tokens 412 of 800` / `tokens exhausted` (`role="img"` + `aria-label`; a `title` on an empty `<span>` is not an accessible name).
- No control is named by an icon alone and no control communicates state by colour alone. Every numeric cell in the workload panel is a phrase, so no column header is needed and none is invented.
- Every colour is an existing `--fd-*` token; no new hex value anywhere. Text tokens `--fd-text`, `--fd-text-2`, `--fd-muted`; accents `--fd-cyan`, `--fd-blue`, `--fd-violet`, `--fd-green`, `--fd-amber`, `--fd-red`.
- Body text on a panel surface must measure ≥ 4.5:1 and the meter fill ≥ 3:1 against its track (WCAG 1.4.11). Because the panel surface is translucent, the check is made in the browser against the rendered panel, not computed by hand.
- Hit size: disclosure buttons are `padding: 8px 12px` at 12 px ≈ 32 px tall, over the 24 × 24 px minimum of WCAG 2.2 AA 2.5.8. No hit target smaller than 24 px.
- Focus visible: the shipped `.fd-board-toggle:focus-visible` draws a 2 px cyan outline at 2 px offset. The lane track and lane toggle need the same rule; no focusable element is added without a matching `:focus-visible` outline.
- Reduced motion: scrolling and card transitions are CSS-only and disabled inside the existing `@media (prefers-reduced-motion: reduce)` block. No JavaScript timer animates anything.
- Screen-reader reading order: `#fdContent` is already `aria-live="polite"` (`public/index.html:86`). Each panel body carries `aria-live="off"`; under ARIA the nearest ancestor with a live-region setting governs, so panel contents stop being announced on the seven-second wholesale re-render, while `#fdContent` remains the console's single live region. No `role="status"` line is added — a status line inside a polite ancestor is a second live region and double-announces. Board numbers stay visible in lanes and the head meta line; they are not announced. Deliberate trade, recorded here.
- A task card is read in DOM order, which is the visual order (§1.1): phase chip, title, facts line, blocked reason, status word, then the chips. A status is always spoken as a word, never as a colour or pill shape.

---

## 4. Responsive rules

- Board: lane track scrolls horizontally on desktop/tablet (`overflow-x: auto`, `scroll-snap-type: x proximity`); at ≤ 560 px it stacks vertically in lane order so no lane is hidden behind a scroll on a phone.
- Board card: `.fd-board-row` wraps and `.fd-board-chips` takes `flex: 1 1 100%`, so the chip run sits under the title instead of overflowing.
- Workload: three numeric cells move into one wrapper `.fd-wl-nums` (`display:flex; gap:14px`); at ≤ 560 px `.fd-wl-row` gets `flex-wrap: wrap` and `.fd-wl-nums` takes `flex: 1 1 100%`, so the numbers occupy their own line under the identity; `.fd-wl-now` drops to `max-width: 120px`.
- On phone every lane is visible without horizontal page scroll.

---

## 5. As-built check 2026-12-13

Checked against the console as it stands; read in the file, not from memory. No browser was driven for this check, so it says what the code does, not what a screen shows.

### What the code does hold

- Panel order of §1 holds: `renderBoard` (`public/app.js:1195`), then `renderWorkload` (`:1295`), then the Leadership and Escalations grid — all inside `screenOrganization` (`:1429`).
- One view model, one poll: the console reads `/api/opencode/live` (`public/app.js:343`) and `/api/agency/vocabulary` (`:293`). No panel fetches `/api/agency/state`, `/api/agency/workload` or `/api/agency/metrics`, and no panel writes `state/`.
- The board's freshness note is there: `staleNote()` (`public/app.js:1184`) prints "last updated Ns ago" past 21 s.
- The board's order is the engine's: `boardStatusRank` (`public/app.js:1168`) ranks working, then ready, then review, then blocked, then the rest.
- The task card of §1 is built: the phase chip, the title trimmed to 64 characters, the facts line (status · estimate · points · owner), the blocked reason trimmed to 72, then the chips — gate, due date, acceptance, changes requested, deliverable tick, blocked age — and the status pill (`public/app.js:1228-1258`).
- The live region is there: `#fdContent` carries `aria-live="polite"` (`public/index.html:86`).
- The workload panel groups by `vocab.departments` in engine order, sorts by utilisation desc then name asc, and keeps one row per non-manager — managers are left to the Leadership panel (`public/app.js:1316-1367`).
- The head total reads `L h of C h (P%)` over the rendered rows and names how many are over capacity (`public/app.js:1371`).

### What the code does not do yet

| § | The design | The as-built | Where |
|---|---|---|---|
| 1.1 | Six lanes in a scrolling track | One flat list ranked by status. `public/app.css` holds no `.fd-board-lane`, no `.fd-lane-name` and no scroll-snap rule | `public/app.js:1195`, `:1222-1284` |
| 1.1 | A `done` lane **and** a separate `Cancelled (N)` disclosure | One `Closed tasks (N)` toggle holds both | `public/app.js:1267` |
| 1.1 | Empty copy naming the lanes | "No open tasks on the board." | `public/app.js:1284` |
| 1.2 | Over capacity is `committed > ceiling`; exactly full is amber | `capacityTone()` still paints `ratio > 0.95` red, so an exactly-full row is red against its own comment | `public/app.js:1151` |
| 1.2 | The printed percentage is the raw ratio (120 % reads 120 %) | The committed cell prints `pctLabel(pct(load/cap))` — the ratio clamped twice, so 120 % reads 100 % | `public/app.js:1340-1341` |
| 1.2 | Free hours and open work cells | Neither cell is rendered | `public/app.js:1344-1355` |
| 1.2 | Identity line `title · matrixRole · status` | `title || matrixRole · status` — the matrix role is dropped whenever a title exists | `public/app.js:1349` |
| 3 | Token dot `role="img"` + `aria-label` | A `title=` attribute only | `public/app.js:1352` |

### Named gaps, re-read

- **G1 closed on the model side.** The model publishes `tasksOpen` per agent (`public/model.js:342`), so the console no longer counts `tasks[]` itself.
- **G3 still open.** `freeHours` is not among the agent fields the model publishes (`public/model.js:396-409` carries `loadHours`, `capacityHours`, `tokenUtilization`), so a free-hours cell has nothing to read but the roster.
- **G4 still open** — the token dot is `title=`-only.
- **G2 still holds** — `metrics.currentSprint.openTasks` is not the board's count; the board uses the tasks that are not in `m.closedStatuses`.
- **G5 and G6 unchanged**: `.fd-row-sub.is-danger` still has no rule (`public/app.css`), and `.fd-agent-icon` is still scoped to `.fd-agent` (`public/app.css:377`) rather than the workload row.
- `boardStatusRank` definition is at `public/app.js:1168` (a prior citation of `:1170` pointed inside the function).

---

## 6. Follow-ups

Ordered by what a reader of the console is misled about first. Every row is a code change the console still needs; none is made by this document.

1. **The percentage a row prints** (`public/app.js:1340-1341`, `:1371`). A row 20 % over its ceiling reads `100 %`. Print the raw ratio and keep the clamp on the bar alone (§1.2).
2. **`capacityTone`** (`public/app.js:1151`). An exactly-full row is painted red while the comment says exactly-full is fully booked. One comparison decides it: over is `load > capacity`.
3. **The free-hours and open-work cells** (`public/app.js:1344-1355`). Two cells the design asks for are absent, and the free-hours cell needs `freeHours` from the roster (G3) — a model change as well as a view change (`public/model.js:396-409`).
4. **The token dot** (`public/app.js:1352`). `role="img"` and `aria-label` close G4; a `title` alone is not a name a screen reader reads.
5. **The identity line** (`public/app.js:1349`) — put the matrix role next to the title.
6. **The lanes** (`public/app.js:1195`, `public/app.css`). The six-lane track is the design's centrepiece and it is not built. It is also the largest piece of work in this document: a scroll region with its own focus handling, a `done` collapse and a `Cancelled` disclosure. The status rank the flat list already uses is the order the lanes would take.
7. **CSS gaps** (`public/app.css`): add `.fd-row-sub.is-danger` (G5) and widen `.fd-agent-icon` (or give the workload row's icon its own class) (G6); add `.fd-board-lane`, `.fd-lane-name` and the scroll-snap rule for the lanes.

No browser was driven for this check, so none of it is a visual finding. UI changes are verified through the Playwright MCP server against `tools/ui_screens.js` + `tools/ui_verify.js` (desktop 1440 × 900, phone 390 × 844). Empty/malformed/stale states are rendered with a stubbed payload and read from the real DOM.

---

## 7. As-built re-check 2026-12-13 (second pass)

The board was re-seeded and this design was re-checked against the console as it stands at `d88a915`. The public surface is unchanged since the as-built check above: `public/app.js`, `public/app.css`, `public/model.js` and `public/index.html` are byte-identical, so every pointer in §5 resolves to the same line and none of the findings moved. No correction to a line number was needed this pass — the citations in §5 were re-opened and each one lands on the code it names.

What was re-read and re-confirmed, with the pointer opened this pass:

- Panel order and single poll: `screenOrganization` (`public/app.js:1429`), `renderBoard` (`:1195`), `renderWorkload` (`:1295`); `/api/opencode/live` (`:343`) and `/api/agency/vocabulary` (`:293`); no fetch of `/api/agency/state`, `/api/agency/workload` or `/api/agency/metrics` and no write to `state/`.
- Board freshness and order: `staleNote()` and its 21 s threshold (`:1184`); `boardStatusRank` (`:1168`) ranking working, ready, review, blocked, then the rest.
- Task card and closed toggle: the card (`:1228`-`:1258`); the single `Closed tasks (N)` toggle holding both done and cancelled (`:1267`); the "No open tasks on the board." copy (`:1284`).
- Workload rows and total: grouping and sorting (`:1316`-`:1367`); head total `L h of C h (P%)` (`:1371`); the committed cell printing `pctLabel(pct(load / cap))` — the ratio clamped, so 120 % reads 100 % (`:1340`-`:1341`); the identity line `title || matrixRole · status` (`:1349`); the token dot `title=`-only (`:1352`); `capacityTone()` painting `ratio > 0.95` red (`:1151`).
- Live region and model: `#fdContent` carrying `aria-live="polite"` (`public/index.html:86`); the model publishing `tasksOpen` per agent (`public/model.js:342`) and not publishing `freeHours` (`public/model.js:396`-`:409`).
- CSS: no `.fd-board-lane`, `.fd-lane-name` or scroll-snap rule; no `.fd-row-sub.is-danger` rule; `.fd-agent-icon` still scoped to `.fd-agent` (`public/app.css:377`).

What is unchanged: the six-lane track is still not built (one flat list ranked by status); the printed percentage is still clamped; the free-hours and open-work cells are still absent; the token dot is still `title=`-only; and G1–G6 stand exactly as §5 and the table above record them. The console still does not render a `done` lane plus a separate `Cancelled (N)` disclosure — one `Closed tasks (N)` toggle still holds both.

One additional observation, not new drift: the card's actual DOM order in `public/app.js:1249`-`:1258` is phase chip → `.fd-row-main` → chips → status pill, whereas §1.1 writes the status pill before the chips. Cosmetic only; no accessible-name or focus consequence. Recorded here rather than silently corrected, so the implementer is not surprised.

No browser was driven for this pass — no playwright MCP server is reachable, so the as-built check is code-level only. A UI change is verified through the Playwright MCP server, and there is no UI change to verify in this pass.
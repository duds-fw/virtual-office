# Design: Office Board & Workload Panels

**Status:** finished design (implementable)
**Task:** "Design office board & workload panels" · phase Design · owner `ux` (`ui_ux_designer`) · deliverable: doc.
**Scope:** Console UI for the Organization screen (`#/organization`) — Office Board + Workload & Resources. Client-only rendering from the live poll; no new fetch, no new dependency, no change under `state/`.
**Bar:** WCAG 2.2 Level AA.

Supersedes the 2026-11-09 version of this document. Companion records: `docs/office-board-workload-panels-spec-2026-12-05.md` (as-built) and `docs/office-board-workload-design-2026-12-05.md` (final). This document is the implementable spec at the canonical path.

---

## 1. Purpose & scope

- **Office Board** (`renderBoard(m)`): every task that is not closed, grouped into six engine-status lanes, with phase, owner, estimate, gate, due date, acceptance, deliverable and blocked age visible. Closed (`done`/`cancelled`) tasks live in a collapsed disclosure.
- **Workload & Resources** (`renderWorkload(m)`): one row per non-manager roster agent with committed vs capacity hours, free hours, open-work count, token health and current assignment.
- Both are read-only panels. The engine stays authoritative for status, gates and transitions; the console never flips a state locally.

Out of scope: writes from the console, Leadership/Escalations/Orchestrator/Standup surfaces, pagination, new HTTP routes, new dependencies, the 3D scene.

---

## 2. Information architecture & data sources

One live poll: `GET /api/opencode/live` → `data.agency` (= `agency.state(localDate())`), held as `state.board`; plus `GET /api/agency/vocabulary` → `state.vocab`. No direct `/api/agency/state` or `/api/agency/workload` call from the browser. Panels read `m = model()`, rebuilt from that payload.

| source | shape consumed |
|---|---|
| `state.board.tasks[]` | `id, title, projectId, phase, role, estimateHours, points, ownerId, status, gates, blockedReason, createdAt, startedAt, completedAt, dueAt, deliverable, acceptanceStatus, sprintId` |
| `state.board.roster[]` | `id, name, title, matrixRole, manager, department, phases, capacityHours, loadHours, freeHours, utilization, tokenToday, tokenCapacity, tokenUtilization, tokenExhausted, tokenDay, tokenStale, status, activeTaskId, activeTaskTitle, sessionStatus, sessionId` |
| `state.board.projects[]` | `id, name, status, goal` (for the board header) |
| `state.board.sprints[]` | `id, name, status, endDate` (for days remaining) |
| `state.board.escalations[]` | `id, taskId, level, owner, matrixRole, blockedSince, resolvedAt, resolution` (open = no `resolvedAt`) |
| `state.board.metrics` | `project, currentSprint, utilization, tokens, escalations` |
| `state.vocab` | `phases, gates[] {phase,id,label,approverRoles}, departments, taskStatusTones, taskStatusGroups {open,working,closed,blocked,review,ready,done,cancelled}` |
| `m` (model) | `tasks, agents, projects, agentById, statusTones, closedStatuses, openStatuses, workingStatus, readyStatuses, reviewStatuses, blockedStatuses, doneStatuses, cancelledStatuses, metrics, lastSync, connected` |

Rules: the engine names every status and group; the console maps a tone to a class and nothing else. The board renders every task **not** in `m.closedStatuses` (not `m.openStatuses`, which would silently drop `backlog` and `blocked` rows).

---

## 3. Board panel design

### 3.1 Layout — six lanes

A lane track: six labelled columns in the order the office works.

| lane | membership (engine vocabulary) |
|---|---|
| `backlog` | statuses in `m.statuses` not in open/working/ready/review/blocked/done/cancelled — today exactly `backlog` |
| `ready` | `m.readyStatuses` |
| `in_progress` | `m.workingStatus` |
| `review` | `m.reviewStatuses` |
| `blocked` | `m.blockedStatuses` |
| `done` | `m.doneStatuses` |

`cancelled` is **not** a lane: it renders as a separate collapsed disclosure, `Cancelled (N)`, below the track, each card carrying its own status pill. A lane with no cards still renders its heading with count `0` — an empty `blocked` lane must be visible, not inferred.

Each lane is `<section class="fd-board-lane">` with `<h3><span class="fd-lane-name">{status}</span> <span class="fd-count">{n}</span></h3>`. Status names are the engine's verbatim; visual capitalisation is CSS `text-transform`, so the accessible name stays the engine's word.

Order inside a lane: `createdAt` ascending, except the `done` lane sorts by `completedAt` descending (falling back to `createdAt`).

The track scrolls horizontally on desktop/tablet (`overflow-x: auto`, `scroll-snap-type: x proximity`); at ≤ 560 px it stacks vertically in lane order so no lane is hidden behind a scroll on a phone.

### 3.2 Task card — fields and sources

| card field | source (API path) | rendering |
|---|---|---|
| title | `tasks[].title` | `.fd-row-title`, `esc()`d, trimmed to 64, full text in `title` |
| phase | `tasks[].phase` | `.fd-board-phase.is-<slug>` (slug derived, never authored) |
| status | `tasks[].status` | `.fd-pillbadge` tone from `vocab.taskStatusTones[status]` via `m.statusTones` |
| project | `tasks[].projectId` → `m.projects[].name` | `.fd-row-sub` line (multi-project office) |
| owner | `tasks[].ownerId` → `roster[].name` via `m.agentById`, else `unassigned` | facts line |
| estimate / points | `tasks[].estimateHours`, `tasks[].points` | facts line, `Nh` / `Npt` |
| due | `tasks[].dueAt` | chip via `dateLabel()` |
| acceptance | `tasks[].acceptanceStatus` | chip: `accepted` → ok tone, `changes requested` → danger, `pending` → none |
| deliverable | `tasks[].deliverable` | tick glyph, presence only, never the `ref` path |
| gate | `vocab.gates[]` matched on `gate.phase === task.phase`, plus `task.gates[gate.id]`, shown while not `approved` | badge with published `label` + shield icon |
| blocked reason | `tasks[].blockedReason` | danger line under facts, trimmed to 72 |
| blocked age | open escalation whose `taskId` matches, and its `blockedSince` | `.fd-board-age` chip via `ageLabel()`; no open escalation ⇒ no age chip |

Card DOM order (reading order): `.fd-board-phase` chip → `.fd-row-main` (title, facts line, blocked reason) → status pill → `.fd-board-chips` (gate, due, acceptance, deliverable, blocked age). The chip run is wrapped in `.fd-board-chips` (`display:flex; gap:6px; flex-wrap:wrap`) so it moves onto its own line inside a 260 px lane without the card breaking. This moves the status pill **before** the chip run (today it is the row's last element).

### 3.3 States

| state | trigger | what the panel shows |
|---|---|---|
| Loading / not loaded | `m === null` | `The office has not answered yet.` in `.fd-empty`, `aria-busy="true"` on body |
| Empty board | payload holds no tasks at all | `.fd-empty` reading `No tasks on the board.` (copy change from the shipped `No open tasks on the board.`) |
| Empty lanes | payload holds tasks but a lane has none | lane heading with count `0`, no cards; lane never hidden |
| Malformed payload | `state.board.tasks` not an array | `.fd-note.is-bad` reading `Office board unavailable — agency payload malformed.` |
| Office unreachable | poll failed | last board stays; page-level OFFLINE banner; panel adds nothing |
| Stale poll | last successful poll older than 21 s | `.fd-note.is-warn` reading `last updated Ns ago`, above the lanes |
| Locked | office refused this browser | key gate + page banner; panel shows not-loaded copy (never an empty board) |

### 3.4 Refresh rule (unchanged revision)

The board is served by revision; the office sends it only when the revision moved. `render()` replaces `#fdContent.innerHTML` wholesale every poll, which destroys scroll offset, disclosure state and focus. Therefore three values move into `state` and are written back on every render:

- `state.boardCancelledOpen` — whether the `Cancelled (N)` disclosure is open.
- `state.boardTrackScroll` — the lane track's `scrollLeft`, read before the re-render and restored after.
- `state.boardFocusKey` — which control inside the board held focus, restored after.

An unchanged revision must not blank the panel, must not lose the reader's place, and re-renders nothing. No revision badge and no "updated at" line: freshness is the stale note alone, and it measures the console's reachability, not the board's freshness.

### 3.5 Wireframe

```
+--------------------------------------------------------------------------+
| Office Board                                              [count] 12      |
| active project · Sprint 3 · 4d left · 5 in flight · 2 blocked             |
| [stale note, when the console has stopped reaching the office]           |
| +----------+ +--------+ +----------+ +--------+ +--------+ +-----+        |
| | BACKLOG 4| | READY 2| | IN_PROG 5| |REVIEW 1| |BLOCKED2| |DONE |        |
| | [card]   | | [card] | | [card]   | | [card] | | [card] | |(3) |        |
| | [card]   | |        | | [card]   | |        | | [card] | |     |        |
| +----------+ +--------+ +----------+ +--------+ +--------+ +-----+        |
| [ Cancelled (1) ]  (collapsed disclosure)                                |
+--------------------------------------------------------------------------+
```

Lane width 260 px, track scrolls. New CSS (thin wrappers over existing tokens, no new hex): `.fd-board-lanes`, `.fd-board-lane`, `.fd-board-lane h3`, `.fd-board-chips`, `.fd-board-lane-toggle` (cloned from `.fd-board-toggle`), and generalising `.fd-count` from `.fd-panel-head .fd-count` to `.fd-count` so a lane heading can carry one. The count invariant must survive: `tools/ui_screens.js:173` compares the board panel's `.fd-count` with the number of `#fdContent .fd-board-row`; under the lane design `.fd-board-row` belongs to the five open lanes only, and the `done` lane / cancelled cards are `.fd-board-closed` — exactly the set the shipped `.fd-count` counts.

---

## 4. Workload panel design

### 4.1 Rows and columns

One row per owner = non-manager roster agents (`manager === false`); managers belong to the Leadership panel and are not repeated. Grouped by the engine's departments in the engine's order (`vocab.departments`); unknown departments sort last, then alphabetically; inside a group, rows sort by utilisation descending then name ascending.

The panel keeps the console's row language (`.fd-row`), not a `<table>` — six named columns do not fit the 390 px phone viewport the sweep uses. Every numeric cell carries its own unit in words, so each cell is self-describing with no header row.

| cell | value | source (API path) |
|---|---|---|
| owner | name; `title · matrixRole · status` beneath; token dot; current task | `roster[].name, .title, .matrixRole` (engine); model adds category icon and status word |
| committed | `14 h of 32 h (44 %)` — committed, ceiling, utilisation | `roster[].loadHours` (engine sum of `estimateHours` over the open group) and `.capacityHours` (per sprint, 2 weeks) |
| free | `18 h free` | `roster[].freeHours` = `max(0, ceiling − committed)` |
| open work | `3 open` | not published by the engine (gap G1) — console counts `tasks[]` by `ownerId` and `m.openStatuses` |
| token state | the dot, tooltip `tokenToday / tokenCapacity` | `roster[].tokenToday, .tokenCapacity, .tokenUtilization, .tokenExhausted` |
| current task | `now: <title>` | `roster[].activeTaskTitle`, carried as `m.agents[].currentTask` |

One number, one source: committed, ceiling, free and raw utilisation come from the engine's roster record; the model supplies only the status word it computes and the current task's project. The engine's own status word counts token spend as work and would say `working` for an idle agent that spent tokens; the panel shows the model's word, which also reports `blocked` and `review` verbatim. The two are never shown in the same row.

The utilisation percentage is printed from the **raw** ratio, not the clamped one: `roster[].utilization` is unclamped, so an over-capacity row reads `120 %`. The console's model clamps its copy to 0–1, so the panel must not use `m.agents[].utilization` to detect over-capacity and must not print `pctLabel(pct(load/cap))` (which clamps to 100 %). The bar fill stays clamped; the printed number does not.

Free hours is read from the roster, not derived (`roster[].freeHours` exists; the model drops it — gap G3).

The token dot and tooltip stay in the owner cell. The head total stays `L h of C h (P%)` over the rendered rows plus `N over capacity` (or `none over capacity`); the office-wide `m.metrics.utilization.percent` is a different population (every role, managers included) and is never the panel's total.

### 4.2 Capacity states

Computed from raw numbers; each state is written in words in the committed cell, so colour is never the only carrier.

| state | rule | meter | text added to committed cell |
|---|---|---|---|
| free | `committed < 0.7 × ceiling` | default fill | — |
| tight | `0.7 × ceiling ≤ committed ≤ 0.95 × ceiling` | `.fd-meter.tone-amber` | — |
| fully booked | `0.95 × ceiling < committed ≤ ceiling` | `.fd-meter.tone-amber` | `fully booked`; free reads `0 h` |
| over capacity | `committed > ceiling` | `.fd-meter.tone-danger` | `over by N h`; free reads `0 h` (engine clamps free at zero) |

This changes the shipped `capacityTone()`, whose `ratio > 0.95` test paints an exactly-full row red while its own comment says exactly-full is fully booked, not over. Settle in favour of the comment: the engine defines over-capacity as `committed > ceiling`. `capacityHours` of 0 or missing is not a state — no meter, committed cell reads `— capacity n/a`.

### 4.3 States

| state | trigger | what the panel shows |
|---|---|---|
| Loading / not loaded | `m === null` | `The office has not answered yet.` in `.fd-empty`, `aria-busy="true"` |
| Empty roster | no non-manager agents | `No agents registered.` in `.fd-empty` |
| Malformed payload | `state.board.roster` present and not an array | `.fd-note.is-bad` reading `Workload unavailable — agency payload malformed.` |
| Stale poll | last successful poll older than 21 s | same `.fd-note.is-warn` as the board |
| Offline / locked | poll failed or office refused the browser | last rows stay; page-level banner says so |
| No capacity | `capacityHours` is 0 or missing | no meter; committed cell reads `— capacity n/a` |

### 4.4 Narrow width

The shipped workload row carries ~364 px of fixed columns (`.fd-wl-load` 150 px, `.fd-wl-now` capped at 170 px, plus the 8 px token dot) against ~330 px usable at the 390 px phone viewport. Fix in the console's own idiom: the three numeric cells move into one wrapper `.fd-wl-nums` (`display:flex; gap:14px`); at ≤ 560 px `.fd-wl-row` gets `flex-wrap: wrap` and `.fd-wl-nums` takes `flex: 1 1 100%`, so the numbers occupy their own line under the identity; `.fd-wl-now` drops to `max-width: 120px`. The board card gets the same treatment: `.fd-board-row` wraps and `.fd-board-chips` takes `flex: 1 1 100%`, so the chip run sits under the title instead of overflowing.

---

## 5. Interactions & accessibility

### 5.1 Keyboard paths and focus order

- The lane track is not a tab stop per lane: it scrolls with pointer, trackpad or arrow keys once focused. It is a focusable labelled scroll region — `role="region"`, `aria-label="Office board lanes"`, `tabindex="0"` — because a scrollable region that cannot be reached by keyboard cannot be scrolled by keyboard (WCAG 2.1.1).
- The only controls in the board panel are the `done` lane collapse toggle and the `Cancelled (N)` disclosure: real `<button type="button">` with `aria-expanded` and `aria-controls` pointing at the list each shows. Enter and Space operate them. Task cards are content, not links, and take no `tabindex`.
- Focus order is DOM order: page head → board panel (lane track region → `done` toggle → `Cancelled (N)` disclosure) → workload panel (no controls) → Leadership → Escalations → Orchestrator composer → Standup.
- Focus survives the poll via the three `state` values in §3.4. Today the wholesale `#fdContent` replacement destroys it and the disclosure collapses every seven seconds.

### 5.2 Accessible names

| control | accessible name | source |
|---|---|---|
| lane track scroll region | `Office board lanes` | `aria-label` |
| `done` lane collapse toggle | `done, N tasks, collapsed` / `…, expanded` | button text = engine status name + count; `aria-expanded` carries state |
| `Cancelled (N)` disclosure | `cancelled, N tasks, collapsed` / `…, expanded` | as above, with the engine's status name |
| token dot | `tokens 412 of 800` / `tokens exhausted` | `role="img"` + `aria-label` (a `title` on an empty `<span>` is not an accessible name) |

No control is named by an icon alone and no control communicates state by colour alone. Every numeric cell in the workload panel is a phrase, so no column header is needed and none is invented.

### 5.3 Contrast, hit size, motion

- Every colour is an existing `--fd-*` token; no new hex value anywhere. Text tokens `--fd-text`, `--fd-text-2`, `--fd-muted`; accents `--fd-cyan`, `--fd-blue`, `--fd-violet`, `--fd-green`, `--fd-amber`, `--fd-red`.
- Body text on a panel surface must measure ≥ 4.5:1 and the meter fill ≥ 3:1 against its track (WCAG 1.4.11). Because the panel surface is translucent, the check is made in the browser against the rendered panel, not computed by hand.
- Hit size: disclosure buttons are `padding: 8px 12px` at 12 px ≈ 32 px tall, over the 24 × 24 px minimum of WCAG 2.2 AA 2.5.8. No hit target smaller than 24 px.
- Focus visible: the shipped `.fd-board-toggle:focus-visible` draws a 2 px cyan outline at 2 px offset. The lane track and lane toggle need the same rule; no focusable element is added without a matching `:focus-visible` outline.
- Reduced motion: scrolling and card transitions are CSS-only and disabled inside the existing `@media (prefers-reduced-motion: reduce)` block. No JavaScript timer animates anything.

### 5.4 Screen-reader reading order

`#fdContent` is already `aria-live="polite"`. The design narrows it and adds no second live region:

- Each panel body carries `aria-live="off"`. Under ARIA the nearest ancestor with a live-region setting governs, so panel contents stop being announced on the seven-second wholesale re-render, while `#fdContent` remains the console's single live region.
- No `role="status"` line is added — a status line inside a polite ancestor is a second live region and double-announces. Board numbers stay visible in lanes and the head meta line; they are not announced. Deliberate trade, recorded here.
- A task card is read in DOM order, which is the visual order (§3.2): phase chip, title, facts line, blocked reason, status word, then the chips.
- A status is always spoken as a word, never as a colour or pill shape.

---

## 6. Named gaps between the API and what the panels want

- **G1 — per-owner open-work count not published.** The engine's roster record publishes no task count. Console counts `tasks[]` by `ownerId` and `m.openStatuses`. Optional engine change: add `openTasks` to the roster record in `agency.workload()`; no new route or fetch needed (already served by `GET /api/agency/workload` and carried in `agency.state().roster`).
- **G2 — `metrics.currentSprint.openTasks` is not the board's count.** It is scoped to one sprint of the active project and counts `cancelled` as open. The board's `.fd-count` must show the board's own count (tasks not in `m.closedStatuses`), never `currentSprint.openTasks`.
- **G3 — free hours and raw utilisation exist in the payload but not in the model's agents.** `roster[].freeHours` and the unclamped `roster[].utilization` exist, but `buildModel()` drops `freeHours` and clamps `utilization` to 0–1. Either carry them into `buildModel()` or join `state.board.roster[]` by `id` in the renderer. No route change needed.
- **G4 — the token dot carries no accessible name.** Give it `role="img"` with an `aria-label` carrying `tokenToday / tokenCapacity` (or `tokens exhausted`), keeping `title` for the pointer path.
- **G5 — `.fd-row-sub.is-danger` has no rule.** The blocked reason renders muted. Add the rule to the console's own tokens.
- **G6 — `.fd-agent-icon` is scoped to the agent card, not the workload row.** Widen the rule or give the workload row's icon its own class.

---

## 7. Acceptance criteria

Proof mechanisms: **(S)** a measure in the `organization` entry of `tools/ui_screens.js`, evaluated in the browser by `tools/ui_verify.js` on desktop (1440 × 900) and phone (390 × 844); **(P)** a browser check through the playwright MCP server against the probe `window.__fdPanels = { state, renderBoard, renderWorkload }` (one read-only line in `public/app.js`). Empty, malformed and stale states cannot be produced by a live office, so they are rendered with a stubbed payload and read back from the real DOM. A hand-rolled HTTP assertion satisfies nothing here.

**Board panel**
1. Six `.fd-board-lane` sections, each `<h3>` carrying an engine-published status name and the lane's card count. (S: `lanes`, `laneCounts`)
2. Every card appears in exactly one lane; the lane's status name equals the status on that card's pill. (S: `laneExclusive`)
3. `backlog` → `backlog` lane, `blocked` → `blocked` lane, `ready` → `ready` lane, on the same screen. (S: `laneExclusive`)
4. `cancelled` tasks sit under the `Cancelled (N)` disclosure and under no lane heading. (S: `cancelledSeparate`)
5. Board panel head `.fd-count` equals the number of `.fd-board-row`; `done` lane and cancelled cards are not `.fd-board-row`. (S: existing `boardCount` + `closedNotRows`)
6. Each card carries phase chip, title, facts line naming owner, project name, and a status pill whose text is the card's own status. (S: `cardFields`)
7. A blocked card shows the escalation age formatted as `ageLabel()` writes it; a non-blocked card shows no age chip. (S: `blockedAge`)
8. A card whose phase carries a gate and whose `gates[gate.id]` is not `approved` shows the gate's published label; no gate badge once `approved`. (S: `gateBadge`)
9. `done` lane cards sorted by `completedAt` descending. (S: `doneOrder`)
10. Malformed payload → exactly one `.fd-note.is-bad` reading `Office board unavailable — agency payload malformed.` and no lane. (P)
11. No tasks → exactly one `.fd-empty` reading `No tasks on the board.` and no lane track. (P)
12. A lane with no cards renders its heading with count `0`. (P)
13. `done` lane toggle and `Cancelled (N)` disclosure are `<button type="button">` with `aria-expanded` and `aria-controls`, Tab-reachable, operated by Enter/Space. (S: `controls`)
14. Unchanged revision across two polls: an open `Cancelled (N)` disclosure stays open, lane track `scrollLeft` unchanged, focused control stays focused. (P)
15. Stale poll (> 21 s) → cards kept + `.fd-note.is-warn` containing `last updated`. (P)

**Workload panel**
16. One row per non-manager agent, no row for a manager. (S: `workload`, `noManagers`)
17. Each row shows committed, ceiling, free hours and open-work count; committed equals the engine's `loadHours`. (S: `wlNumbers`)
18. Utilisation printed equals the raw `loadHours / capacityHours` (120 % reads `120 %`). (S: `wlPercent`)
19. Free-hours cell of a row whose committed exceeds ceiling reads `0 h`, with over-capacity treatment (`over by N h` + danger meter). (S: `wlOver`)
20. A row whose committed equals its ceiling exactly is labelled `fully booked` and is not over-capacity. (S: `wlFull`)
21. Rows grouped by the engine's departments in engine order; inside a group ordered by utilisation desc then name asc. (S: `wlOrder`)
22. Head total equals the sum of committed hours of rendered rows; `N over capacity` equals rendered rows above ceiling. (S: `wlTotal`)
23. Every numeric cell is a self-describing phrase carrying its own unit; no column heading relied on. (S: `wlSelfDescribing`)
24. Token dot carries a non-empty accessible name (not colour-only). (S: `tokenNamed`)

**Both panels, accessibility & hygiene**
25. No second live region: both panel bodies carry `aria-live="off"`; exactly one element with explicit `aria-live`/`role="status"` on the Organization screen — the pre-existing `#fdContent`. (S: `liveRegions`)
26. Lane headings are `<h3>` in DOM order; lane track is a labelled `role="region"` with `tabindex="0"`. (S: `laneLandmarks`)
27. Rendered contrast of lane heading text and `.fd-row-sub` against panel background ≥ 4.5:1, measured in browser from computed colours. (S: `contrast`)
28. Browser console contains no error while the Organization screen is open and the board polls. (S: sweep result)
29. `node tools/ui_verify.js` passes on desktop and phone with the `organization` screen judged by `tools/ui_screens.js:154-187`; on phone every lane is visible without horizontal page scroll. (S: sweep result)
30. Neither panel issues a request to `/api/agency/state`, `/api/agency/workload` or `/api/agency/metrics`; every figure comes from the payload the live poll already holds. (S: `noExtraReads`)

---

## 8. What this design does not decide

- How the console joins `state.board.roster[]` to `m.agents[]` (rule fixed in §4.1; join is the implementer's call).
- Whether the engine should publish the per-owner open-task count (computed in the console; engine change optional, gap G1).
- Announcing board changes to a screen reader (panels do not announce; §5.4).
- Exact contrast ratios (rule in §5.3; criterion 27 measures in browser).
- The other Organization surfaces (Leadership, Escalations, Orchestrator composer, Standup) — untouched.
- Any write path: both panels stay read-only.

---

## 9. Verification notes

No browser was driven for this document: it is a design spec, not a UI change, so there is no rendered output to verify and the `tools/ui_verify.js` sweep was not run. Empty/error/stale/offline/malformed states were re-checked by code review only. The rendered, console-error, live-state and responsive claims are the browser evidence and are satisfied only by the Playwright MCP sweep against the criteria above. The office's standing rule applies: a client-visible change is not accepted until it has been looked at in a real browser, and the acceptance path is the Playwright MCP server running `.playwright-mcp/owner-console.js`.

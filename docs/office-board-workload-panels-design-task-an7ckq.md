# Office Board & Workload Panels — Design

**Task:** *Design office board & workload panels* · owner `ux` (`ui_ux_designer`) · deliverable: doc
**Scope:** Console UI, Organization screen (`#/organization`): Office Board + Workload & Resources.
**Bar:** WCAG 2.2 AA. Client-only rendering from the live poll; no new fetch, dependency, or `state/` write.

---

## 1. Panel layout and key views

Both panels live in `screenOrganization()` in `public/app.js`, in order:

1. `renderBoard(m)` — "Office Board"
2. `renderWorkload(m)` — "Workload & Resources"
3. Leadership + Escalations grid, Orchestrator section (untouched)

Both read one view model `m = model()` rebuilt from the single live poll
(`GET /api/opencode/live` → `data.agency`), held as `state.board`, plus
`GET /api/agency/vocabulary` → `state.vocab`. No per-panel fetch.

### Office Board — six lanes

A horizontally scrolling lane track (`overflow-x: auto`, `scroll-snap-type: x
proximity`), 260 px per lane. At ≤ 560 px it stacks vertically so no lane hides
behind scroll.

| lane | membership (engine vocabulary) |
|---|---|
| backlog | statuses not in open/working/ready/review/blocked/done/cancelled |
| ready | `m.readyStatuses` |
| in_progress | `m.workingStatus` |
| review | `m.reviewStatuses` |
| blocked | `m.blockedStatuses` |
| done | `m.doneStatuses` |

`cancelled` is **not** a lane — it is a separate collapsed disclosure
`Cancelled (N)` below the track, each card keeping its own status pill. A lane
with no cards still renders its heading with count `0` (empty `blocked` must be
visible, not inferred). Status names are the engine's verbatim; capitalisation
is CSS `text-transform` so the accessible name stays the engine's word.

Order inside a lane: `createdAt` asc, except `done` sorts by `completedAt`
desc (fallback `createdAt`). Each lane is `<section class="fd-board-lane">`
with `<h3><span class="fd-lane-name">{status}</span> <span class="fd-count">{n}</span></h3>`.

Task card DOM order: `.fd-board-phase` chip → `.fd-row-main` (title ≤ 64,
facts line, blocked reason ≤ 72) → status pill → `.fd-board-chips` (gate,
due via `dateLabel()`, acceptance, deliverable tick, blocked age via `ageLabel()`).
Chips wrap onto their own line inside a 260 px lane.

Header meta: project name, sprint + days remaining (or "No active sprint"),
`{inFlight} in flight`, `{blocked} blocked`, plus open count badge. Stale note
"last updated Ns ago" above the lanes when last sync > 21 s.

### Workload & Resources — rows

One row per non-manager agent (`manager === false`); managers live in the
Leadership panel and are not repeated. Grouped by `vocab.departments` in engine
order; unknown departments sort last, then alphabetically; within a group by
utilisation desc then name asc. Row language is `.fd-row` (not a table) — six
columns do not fit a 390 px phone.

Cells: owner (name; `title · matrixRole · status`; token dot; current task),
committed (`X h of Y h (Z %)`), free (`N h free`), open work (`N open`), token
state (dot + tooltip), current task (`now: <title>`).

Committed/ceiling/free/raw utilisation come from the engine roster record;
the model supplies only the status word and current task's project. The printed
percentage uses the **raw** ratio (120 % reads `120 %`); the model clamps its
copy to 0–1, so the panel must not use `m.agents[].utilization` and must not
print `pctLabel(pct(load/cap))`. Bar fill stays clamped; printed number does
not. Free hours read from the roster (`roster[].freeHours`), not derived.

Head total: `L h of C h (P%)` over rendered rows plus `N over capacity` (or
`none over capacity`). The office-wide `m.metrics.utilization.percent` is a
different population and is never the panel's total.

---

## 2. Workload / capacity data shown

Capacity states, computed from raw numbers, written in words so colour is never
the only carrier:

| state | rule | meter | committed-cell text |
|---|---|---|---|
| free | committed < 0.7 × ceiling | default fill | — |
| tight | 0.7 × ceiling ≤ committed ≤ 0.95 × ceiling | `.fd-meter.tone-amber` | — |
| fully booked | 0.95 × ceiling < committed ≤ ceiling | `.fd-meter.tone-amber` | `fully booked`; free reads `0 h` |
| over capacity | committed > ceiling | `.fd-meter.tone-danger` | `over by N h`; free reads `0 h` (engine clamps free at zero) |

This corrects the shipped `capacityTone()`, whose `ratio > 0.95` test paints
an exactly-full row red while its comment says exactly-full is fully booked, not
over. Settle in favour of the comment: over-capacity is `committed > ceiling`.
`capacityHours` of 0 or missing is not a state — no meter, committed cell reads
`— capacity n/a`.

Token health dot: red if `tokenExhausted`, amber if utilisation ≥ 0.8, else
green; tooltip `tokenToday / tokenCapacity`. Consider inlining the ratio on
≥ 768 px.

Open-work count is not published by the engine (gap G1): the console counts
`tasks[]` by `ownerId` and `m.openStatuses`.

---

## 3. Interactions and empty / error states

### Board

- Lane track is a focusable labelled scroll region (`role="region"`,
  `aria-label="Office board lanes"`, `tabindex="0"`) so keyboard users can
  scroll it.
- Controls: `done` lane collapse toggle and `Cancelled (N)` disclosure are real
  `<button type="button">` with `aria-expanded` + `aria-controls`. Enter/Space
  operate them. Task cards are content, not links, no `tabindex`.
- State preservation across polls: `state.boardCancelledOpen`,
  `state.boardTrackScroll`, `state.boardFocusKey` are read before re-render and
  restored after, so an unchanged revision does not blank the panel, lose
  scroll, collapse the disclosure, or drop focus. No revision badge; freshness
  is the stale note alone.

States: loading/not loaded (`m === null`) → "The office has not answered yet."
in `.fd-empty`, `aria-busy="true"` on body. Malformed (`state.board.tasks` not
an array) → `.fd-note.is-bad` "Office board unavailable — agency payload
malformed." No tasks → `.fd-empty` "No tasks on the board." Empty lane →
heading with count `0`. Unreachable poll → last board stays + page-level
OFFLINE banner. Stale (> 21 s) → cards kept + `.fd-note.is-warn` "last
updated Ns ago". Locked → key gate + page banner; panel shows not-loaded copy
(never an empty board).

### Workload

No controls. States: loading/not loaded → "The office has not answered yet."
in `.fd-empty`, `aria-busy="true"`. Empty roster → "No agents registered."
Malformed (`state.board.roster` present and not an array) → `.fd-note.is-bad`
"Workload unavailable — agency payload malformed." Stale/offline/locked → same
treatment as the board. No capacity → no meter, committed cell reads
`— capacity n/a`.

Network failure relies on existing global stale/failure affordances; no
per-panel toasts.

---

## 4. Accessibility and responsive notes

- Semantics: panels are `<section>` with `h2` headings and stable ids
  (`fdBoardTitle`, `fdWorkloadTitle`, `fdEscalationsTitle`). Lane headings are
  `<h3>` in DOM order. `#fdContent` is the single `aria-live="polite"` region;
  both panel bodies carry `aria-live="off"` so panel contents stop being
  announced on the 7 s wholesale re-render. No second live region; no
  `role="status"` line.
- Accessible names: lane track `Office board lanes`; toggles read
  `{status}, N tasks, collapsed/expanded`; token dot `role="img"` with
  `aria-label` `tokens {today} of {capacity}` (or `tokens exhausted`) — a
  `title` on an empty span is not an accessible name. Status spoken as a word,
  never a colour or pill shape. Numeric cells are self-describing phrases, so
  no column header is needed.
- Focus: `.fd-board-toggle:focus-visible` draws 2 px cyan outline at 2 px
  offset; lane track and lane toggle need the same rule. No focusable element
  without a matching `:focus-visible` outline. Disclosure buttons are
  `padding: 8px 12px` at 12 px ≈ 32 px, over the 24 × 24 px minimum
  (WCAG 2.2 AA 2.5.8).
- Contrast: only existing `--fd-*` tokens; no new hex. Body text ≥ 4.5:1 and
  meter fill ≥ 3:1 against its track (WCAG 1.4.11), measured in-browser against
  the rendered panel because the surface is translucent.
- Motion: CSS-only scrolling/transitions, disabled inside the existing
  `@media (prefers-reduced-motion: reduce)` block; no JS timer animates.
- Responsive: board wraps (`.fd-board-row` wraps, `.fd-board-chips` takes
  `flex: 1 1 100%`) so chips sit under the title instead of overflowing.
  Workload: three numeric cells move into `.fd-wl-nums` (`display:flex;
  gap:14px`); at ≤ 560 px `.fd-wl-row` gets `flex-wrap: wrap` and
  `.fd-wl-nums` takes `flex: 1 1 100%` (numbers on their own line under the
  identity); `.fd-wl-now` drops to `max-width: 120px`. Phone every lane
  visible without horizontal page scroll.
- Hygiene: no request to `/api/agency/state`, `/api/agency/workload`, or
  `/api/agency/metrics`; every figure comes from the live-poll payload. No new
  dependency, build step, or `state/` edit.

---

## 5. Named gaps (for the implementer)

- G1: per-owner open-work count not published — console counts `tasks[]`.
- G2: `metrics.currentSprint.openTasks` is not the board's count; use tasks not
  in `m.closedStatuses`.
- G3: free hours and raw utilisation exist in payload but not in model's
  agents — carry into `buildModel()` or join `state.board.roster[]` by `id`.
- G4: token dot needs `role="img"` + `aria-label`.
- G5: `.fd-row-sub.is-danger` has no rule — add to console tokens.
- G6: `.fd-agent-icon` scoped to agent card, not workload row — widen or add
  own class.

Verification is the Playwright MCP sweep (desktop 1440 × 900, phone 390 × 844)
against `tools/ui_screens.js` + `tools/ui_verify.js`; empty/malformed/stale
states rendered with stubbed payload and read from the real DOM. No browser was
driven for this document itself.

---

## 6. As-built check 2026-12-13

The design above was checked against the console as it stands at commit `0328f2a` — read in the
file, not from memory. No browser was driven for this check, so it says what the code does, not
what a screen shows.

### What the code does hold

- The panel order of §1 holds: `renderBoard` (`public/app.js:1195`), then `renderWorkload`
  (`:1295`), then the Leadership and Escalations grid — all inside `screenOrganization` (`:1429`).
- One view model, one poll: the console reads `/api/opencode/live` (`:343`) and
  `/api/agency/vocabulary` (`:293`). No panel fetches `/api/agency/state`, `/api/agency/workload`
  or `/api/agency/metrics`, and no panel writes `state/`.
- The board's freshness note is there: `staleNote()` (`:1184`) prints "last updated Ns ago" past
  21 s.
- The board's order is the engine's: `boardStatusRank` (`:1168`) ranks working, then ready, then
  review, then blocked, then the rest.
- The task card of §1 is built: the phase chip, the title trimmed to 64 characters, the facts line
  (status · estimate · points · owner), the blocked reason trimmed to 72, then the chips — gate,
  due date, acceptance, changes requested, deliverable tick, blocked age — and the status pill
  (`public/app.js:1228-1258`).
- The live region is there: `#fdContent` carries `aria-live="polite"` (`public/index.html:86`).
- The workload panel groups by `vocab.departments` in engine order, sorts by utilisation desc then
  name asc, and keeps one row per non-manager — managers are left to the Leadership panel
  (`public/app.js:1316-1367`).
- The head total reads `L h of C h (P%)` over the rendered rows and names how many are over
  capacity (`public/app.js:1371`).

### What the code does not do yet

| § | The design | The as-built | Where |
|---|---|---|---|
| 1 | Six lanes in a scrolling track | One flat list ranked by status. `public/app.css` holds no `.fd-board-lane`, no `.fd-lane-name` and no scroll-snap rule | `public/app.js:1195`, `:1222-1284` |
| 1 | A `done` lane **and** a separate `Cancelled (N)` disclosure | One `Closed tasks (N)` toggle holds both | `public/app.js:1267` |
| 1 | Empty copy naming the lanes | "No open tasks on the board." | `public/app.js:1284` |
| 2 | Over capacity is `committed > ceiling`; exactly full is amber | `capacityTone()` still paints `ratio > 0.95` red, so an exactly-full row is red against its own comment | `public/app.js:1151` |
| 1 | The printed percentage is the raw ratio (120 % reads 120 %) | The committed cell prints `pctLabel(pct(load/cap))` — the ratio clamped twice, so 120 % reads 100 % | `public/app.js:1339` |
| 1 | Free hours and open work cells | Neither cell is rendered | `public/app.js:1344-1355` |
| 1 | Identity line `title · matrixRole · status` | `title || matrixRole · status` — the matrix role is dropped whenever a title exists | `public/app.js:1349` |
| 2 | Token dot `role="img"` + `aria-label` | A `title=` attribute only | `public/app.js:1352` |

### The named gaps of §5, re-read

- **G1 is closed on the model side.** The model publishes `tasksOpen` per agent
  (`public/model.js:342`), so the console no longer counts `tasks[]` itself.
- **G3 is still open.** `freeHours` is not among the agent fields the model publishes
  (`public/model.js:396-409` carries `loadHours`, `capacityHours`, `tokenUtilization`), so a
  free-hours cell has nothing to read but the roster.
- **G4 is still open** — the token dot is `title=`-only.
- **G2 still holds** — `metrics.currentSprint.openTasks` is not the board's count; the board uses
  the tasks that are not in `m.closedStatuses`.
- **G5 and G6 are unchanged**: `.fd-row-sub.is-danger` still has no rule, and `.fd-agent-icon`
  is still scoped to the agent card rather than the workload row.

## 7. Follow-ups

Ordered by what a reader of the console is misled about first.

1. **The percentage a row prints** (`public/app.js:1339`, `:1371`). A row 20 % over its ceiling
   reads `100 %`. The fix prints the raw ratio and keeps the clamp on the bar alone; §2 of this
   design already says so.
2. **`capacityTone`** (`public/app.js:1151`). An exactly-full row is painted red while the
   comment says exactly-full is fully booked. One comparison decides it: over is
   `load > capacity`.
3. **The free-hours and open-work cells** (`public/app.js:1344-1355`). Two cells the design asks
   for are absent, and the free-hours cell needs `freeHours` from the roster (G3) — a model change
   as well as a view change.
4. **The token dot** (`public/app.js:1352`). `role="img"` and `aria-label` close G4; a `title`
   alone is not a name a screen reader reads.
5. **The identity line** (`public/app.js:1349`) — put the matrix role next to the title.
6. **The lanes** (`public/app.js:1195`, `public/app.css`). The six-lane track is the design's
   centrepiece and it is not built. It is also the largest piece of work in this document: a
   scroll region with its own focus handling, a `done` collapse and a `Cancelled` disclosure. The
   status rank the flat list already uses is the order the lanes would take.

Every row in the table above is a line of code read in the file; no browser was driven for this
check, so none of it is a visual finding.

## 8. As-built re-check 2026-12-13 (second pass)

The board was re-seeded and this design was re-checked against the console as it stands at
`43f6a7f`. The tree moved once since the check above, and the move was in `server.js` only
(`43f6a7f`, the health route's spawn window). `public/app.js`, `public/app.css`,
`public/model.js` and `public/index.html` are byte-identical to the console the first pass read,
so every pointer into them resolves to the same line.

What was re-read, in the file: the panel order in `screenOrganization` (`public/app.js:1195`,
`:1295`, `:1429`); the two polls — `/api/opencode/live` (`:343`) and `/api/agency/vocabulary`
(`:293`) — and the absence of any fetch of `/api/agency/state`, `/api/agency/workload` or
`/api/agency/metrics`; `staleNote()` and its 21 s threshold (`:1184`); `boardStatusRank`
(`:1168`); the task card (`:1228`-`:1258`); the single `Closed tasks (N)` toggle (`:1267`); the
`No open tasks on the board.` copy (`:1284`); the workload rows and their head total (`:1316`,
`:1371`); the committed cell, which prints `pctLabel(pct(load / cap))` — the ratio clamped, so
120 % reads 100 % (`:1339`); the identity line, `title || matrixRole · status` (`:1349`); the
token dot, `title=` only (`:1352`); `capacityTone()`, which still paints `ratio > 0.95` red and
so still paints an exactly-full row red against its own comment (`:1151`); `#fdContent` carrying
`aria-live="polite"` (`public/index.html:86`); the model publishing `tasksOpen` per agent
(`public/model.js:342`) and *not* publishing `freeHours` (`public/model.js:396`-`:409`); and
`public/app.css` holding no `.fd-board-lane`, no `.fd-lane-name` and no scroll-snap rule, no
`.fd-row-sub.is-danger` rule, and `.fd-agent-icon` still scoped to `.fd-agent`.

One correction: `boardStatusRank` was cited at `public/app.js:1170`, which is a line inside the
function; the definition is at `:1168`.

Nothing else changed. The six-lane track is still not built, the percentage a row prints is
still clamped, the free-hours and open-work cells are still absent, the token dot is still
`title=`-only, and G1–G6 stand exactly as §5 and the table above record them. No browser was
driven for this re-check, so it is a code-level finding only — a UI change is verified through
the playwright MCP server, and there is no UI change to verify.
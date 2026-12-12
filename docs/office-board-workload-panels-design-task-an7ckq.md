<!-- office:board-history-record -->
# Office Board & Workload Panels — Design (task_an7ckq)

**Task:** task_an7ckq · owner `ux` (`ui_ux_designer`) · deliverable: doc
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
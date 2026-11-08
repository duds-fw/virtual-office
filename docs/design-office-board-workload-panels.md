# Design Spec — Office Board & Workload Panels

**Task:** task_2q7ve9 · Design phase (12 h) · owner `ui_ux_designer` · implementer builds from this spec. No code, state file, or service change is part of this deliverable.

## 1. Placement

The office now has one agency surface in the FOUNDRY console (`public/index.html` shell plus `public/app.js`). The board and workload panels live inside the agency flyout that `app.js` renders from the payload delivered by `GET /api/opencode/live` (`data.agency`, which in turn is `GET /api/agency/state`). They are peer panels, not pages:

- **Office Board** first. It answers "what is the office doing right now?".
- **Workload & Resources** second, directly below it. It answers "who has room to take the next piece of work?".

Rationale: the board lists the tasks that need owners; the workload panel shows the owners' capacity, so the two must be read together. Do not place a third, unrelated panel between them. Department/people and approval panels already sit above/below this pair and remain untouched.

Empty and "not loaded yet" states must appear inside each panel's own container, the same way `renderBoard`-style panels already do; never render a whole-page blank when only a panel lacks data.

## 2. Reuse (no new deps, no new colours)

- DOM: reuse the FOUNDRY helpers already in `public/app.js` / the console's shared helpers — `el(tag, cls, text)` for element creation, `esc(s)` for interpolating API text, `num(v, 0)` for timestamp guards. API text is set through `textContent` or `esc()`; never `innerHTML` with a task title (`F-15`/`F-16`).
- Layout: reuse the existing row/card classes (`.wl-row`, `.wl-line`, `.muted-note` where still available; in FOUNDRY reuse the card/row primitives `fd-card`, `fd-row`, `fd-pill`). Reuse before invention; do not add a parallel grid.
- Colour: existing CSS variables only — `--fd-cyan`/`--accent`, `--ok`, `--warn`, `--danger`, `--muted`, `--text`, `--border`, `--panel`. New panel-specific classes (`.board-row`, `.wl-bar`) are thin wrappers over them; no new hex values.
- Hooks: panel renderers are called from the same refresh that already polls `/api/opencode/live` on its 7 s cadence. Age, remaining capacity and token bars therefore tick between renders without a new timer.
- Data: read `liveAgency` already delivered by the live poll; do **not** add a second poll against `/api/agency/state` (it writes the state file and would create write traffic from the UI).

## 3. Fields read from the live agency payload

### Office Board

Project level (from `projects[]`, usually one row in Sprint 1, but design for many):

| field | render |
|---|---|
| `id` | DOM key / detail target; not shown |
| `name` | panel header, ellipsised |
| `status` | status pill per §4 |
| `budgetHours` | secondary line `budget 480h` |
| `goal` | tooltip only; never the row headline |

Sprint level (from `sprints[]` filtered to `status === 'active'` or the current sprint):

| field | render |
|---|---|
| `id` | DOM key |
| `name` | sub-header |
| `startDate` / `endDate` | `started 26 Oct · ends 7 Nov` human dates |
| `status` | small pill |

Task level (from `tasks[]`, the board's subject):

| field | render |
|---|---|
| `id` | DOM key + detail target |
| `title` | headline, ellipsised, text (no HTML) |
| `phase` | phase chip (colours §5) |
| `status` | status indicator (backlog / ready / in_progress / review / blocked / done / cancelled) |
| `role` / `ownerId` | `owner` (resolved to roster name; `—` when unassigned) |
| `estimateHours`, `points` | `8h · 2pt` muted line |
| `gates` (`design_approval`, `security_signoff`) | small lock icon + gate name when a gated phase is not yet approved |
| `blockedReason` | second line in `--warn` when present; redaed from blocked tasks only |
| `dueAt` | due date + on-time/overdue chip |
| `acceptanceStatus` | `pending`/`verified` badge |
| `deliverable.ref` | presence indicator only, never the path |
| `createdAt` | sort + age |

Workload panel (see below) consumes the same payload's `roster[]`; do not duplicate it on the board.

### Workload & Resources

From `roster[]` (already populated with hours in `GET /api/agency/state`):

| field | render |
|---|---|
| `id`, `name` | row label; initial letter avatar |
| `matrixRole`, `title` | subtitle under the name |
| `capacityHours`, `loadHours`, `freeHours` | `14 h of 32 h` + bar |
| `utilization` | bar fill (0–1) and percentage text |
| `activeTaskTitle` | second line `now: …` when present, else `idle` |
| `tokenToday`, `tokenCapacity`, `tokenExhausted` | small token dot + tooltip |
| `phases[]` | list of phases the agent can work, shown only in detail view |
| `status` (`manager`/worker) | muted badge |

From `metrics` (aggregate, optional top line):

| field | render |
|---|---|
| `utilization.percent` | global % on the panel header |
| `sla.compliance` | small tile `100% on time` |
| `escalations.open` | must agree with the escalation count badge (see `design-escalation-panel.md`) |

Cross-panel rule: the header's "open tasks" count (`tasks` not `done`/`cancelled`) must equal the number of board rows rendered.

## 4. States

Both panels share the same state machine. Copy text is fixed so owners learn the wording; do not paraphrase.

| state | Board copy | Workload copy | colour |
|---|---|---|---|
| not loaded (payload still null) | `Loading agency data…` | `Loading agency data…` | `--muted` |
| loading (payload received but panel not drawn yet) | `Loading office board…` | `Loading workload…` | `--muted` |
| empty (tasks [] / roster []) | `No open tasks on the board.` | `No agents registered.` | `--ok` / `--muted` |
| populated | rows per §5 | rows per §5 | normal |
| error (payload present but shape wrong) | `Board unavailable — agency payload malformed.` | `Workload unavailable — agency payload malformed.` | `--danger` |
| stale (last poll > 21 s ago) | small `last updated {n}s ago` keep the data | same | `--warn` |

Rules: never render an empty box when no data; never show a spinner for more than one render frame; always keep the previously rendered rows until a new, valid payload replaces them (avoid flicker during polling).

## 5. Rendering details

### Office Board rows

- One row per `tasks[]` item not in `done`/`cancelled`, sorted by `(status rank: in_progress 0, ready 1, review 2, blocked 3, backlog 4)` then `createdAt` ascending (oldest first) so dependency order matches the sprint.
- Row shape: `[phase chip] title … owner` over `status · estimate · blocked reason` with the gate icon, due-on and deliverable-presence indicators on the right.
- Phase chip colour: Planning `--accent`, Analysis `--accent`, Design `--warn`, Development `--text`, Review `--muted`, Deployment `--warn`, Operations `--ok`. No new colours.
- Status representation: in_progress `●` (`--accent`, pulsing dot via CSS only, no JS timer); ready plain text; review ` //}

**Review** badge in `--muted`; blocked reason (if any) appended after a `·` in `--warn`; a done task that lingers shows `done` in `--muted` and is struck through, but such rows must be collapsible (see below).
- Gated phases: Development rows show a lock badge when `design_approval !== 'approved'`; Deployment rows when `security_signoff !== 'approved'`. The badge text is the gate label, not "locked".
- Blocked rows sort to the top of their status band and carry the escalation age as a trailing `3h blocked` label (computed client-side from `blockedSince` with the escalation panel's age rule).
- A `tasks[]` row whose `deliverable` is set shows a small document glyph and is otherwise normal; there is no download in this panel.
- Rows with `ownerId === null` show `unassigned` in `--warn`, not a name.
- Truncation: title to 64 characters with ellipsis and `title` attribute for the full string; `blockedReason` to 72 characters; names are not truncated.
- Empty states: `No open tasks on the board.` (in `--ok`) only when there are no non-done/non-cancelled tasks at all. When there are tasks but all are done, show `All task rows are closed.` (in `--muted`) above a collapsed "Closed tasks (n)" section.

### Workload rows

- One row per `roster[]` entry whose `manager` is false (workers only), sorted by `utilization` descending, then `name`. This hides the manager rows from capacity (they are not schedulable per roster config) and matches the review rule.
- Row shape: `name / title` then a capacity bar with `14 h of 32 h (44%)`, then `now: <activeTaskTitle>` (or `idle` in `--muted`) and token state.
- Capacity bar: width = `utilization * 100%`, fill colour by guide: under 70% `--ok`, 70–95% `--warn`, over 95% or `loadHours > capacityHours` `--danger`. A fully booked agent (`loadHours === capacityHours`) is a healthy state and stays `--warn` at most, never `--danger` unless `loadHours > capacityHours`.
- Token state: dot in `--ok` (not exhausted), `--warn` (over 80% of token budget), `--danger` (exhausted). Tooltip shows `tokenToday / tokenCapacity`.
- Departments: grouped by `department` with an accordion header `Engineering · 6 agents · 48/128 h`; a department with one agent stays expanded. Manager rows appear only as department headers, never with bars.
- The panel's top line shows the aggregate `loadHours / totalCapacityHours` and the percentage, plus `N agents over capacity` in `--warn` or `none over capacity` in `--ok`.
- No per-row editing. Clicking a row reveals a read-only detail card with phases, manager flag, session status and token values; all dismissable by outside click and `Escape`. The panel shows no controls that change state.
- A bar that cannot be computed (missing `capacityHours` or 0) renders as `— capacity n/a` in `--muted`, not as a zero-width bar.

### Refresh and aging

- Age fields: `blockedSince`, `createdAt` render as `Nh`, `Nd Nh` or `just now` using the escalation panel's age rule (clamp negatives, fallback `age —` when the clock is unusable). Aging happens between renders from the stored API value; no timer.
- Capacity, task status and owner are replaced wholesale on each successful poll; do not merge partial deltas from an older payload. If a poll fails, keep the last good rows and mark the panel stale (stale rule §4).
- The supervisor pill at the top of the board (project status + sprint status + open-task count) updates from the same payload and is the one-line summary an operator glances at.

## 6. Accessibility

- Conformance target: WCAG 2.2 Level AA.
- Keyboard: every row and every collapsible section is reachable with `Tab`, operates with `Enter`/`Space`, and dismisses overlays with `Escape`. Focus moves into an expanded detail card and returns to the triggering row on close.
- Semantics: phase and status are not colour-only — each chip has a text label; the escalation level colour in §4 of the escalation spec is mimicked only where a level exists. Panels are `<section>` with an `aria-labelledby` heading; rows are not `<button>`s that pretend to be links.
- Contrast: all text-on-panel pairs meet 4.5:1 (large text 3:1); the muted token text is checked against `--panel`, not against the page background.
- Dynamic updates: panel containers have `aria-live="polite"` so a screen reader announces new rows without stealing focus; `aria-busy` is set only during the first load.
- Reduced motion: the in-progress pulse stops under `prefers-reduced-motion: reduce`; rows still change colour but do not animate.
- Focus order: header then board rows top-to-bottom then workload rows top-to-bottom then footer; no index manipulation.

## 7. Acceptance criteria

1. The Office Board renders from `projects[]`, `sprints[]` and `tasks[]` already in the live payload, and issues no direct request to `/api/agency/state`.
2. Every non-closed task appears exactly once, sorted as §5, with phase chip, status and owner; an unassigned owner renders `unassigned` (`--warn`).
3. Gated tasks carry the appropriate gate badge and it clears once `gates.design_approval`/`gates.security_signoff` becomes `approved`, without a reload beyond the 7 s poll cadence.
4. The Workload panel renders one row per non-manager roster agent with a capacity bar whose colour follows the §5 boundary rules, and never shows a danger bar for an agent that is merely fully booked.
5. Empty arrays render exactly one muted/ok note (`No open tasks on the board.` / `No agents registered.`), never a blank container or an unhandled error.
6. Not-loaded state shows `Loading agency data…` and never a partially rendered board; failed polls keep the previous data and mark the panel stale.
7. All API strings (`title`, `reason`, `name`, `blockedReason`) render via `el()`/`esc()`/`textContent`; a task title containing `<script>` does not execute.
8. Aggregate header numbers (open tasks, global utilisation) agree with the rendered rows and with `metrics.utilization.percent`.
9. Keyboard-only operation: tab reaches every row, expand/collapse works via Enter/Space, Escape closes a detail card, and a reduced-motion preference disables the pulse.
10. No new colour hex values, no new poll timer, no extra endpoint, and no change to `state/agency.json`.

## 8. Handoff notes for SE / DevOps (build work assumed to exist)

- No new endpoint is required. This design consumes `GET /api/opencode/live` → `data.agency`, which already carries `projects`, `sprints`, `tasks`, `roster` and `metrics`; Do not add a fetch to `/api/agency/state` from the panel, because that endpoint writes state.
- SE's job in a later task is the view code (`app.js`) only: add `renderBoard(liveAgency)` and `renderWorkload(liveAgency)` to the existing refresh chain and the CSS classes in §2. State changes remain off limits here.
- DevOps task (`task_x5j3dw`) must verify the production bundle still ships the existing 7 s poll and that no asset cache entry is stale after the new classes land.
- If the roster grows beyond the current scale, pagination is out of scope for this task: render all non-manager rows and let the panel scroll.

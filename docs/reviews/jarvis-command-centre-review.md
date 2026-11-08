# JARVIS command centre — independent review

**Verdict: CHANGES REQUIRED — the 3D command core never renders on a normal page load, and the sweep cannot see it.**

Reviewed: `public/jarvis.js`, `public/jarvis.css`, `public/index.html`, `public/shift-layer.js`,
`public/shift-layer.css`, `tools/ui_screens.js`, `docs/design-jarvis-command-center.md`
(commits 64d815a, fcb4d6c, 2dcecfd). Read-only review; no check was executed.

## FINDINGS

### Blocker

- **[blocker] `public/jarvis.js:2158` (+ `1197`, `public/index.html:1595`, `405`) — the scene's render loop is never started on a normal page load.**
  `core.start()` is reachable only through `api.setActive(true)`, and `setActive` is called only from
  `setView()` (`index.html:1606`). `setView()` runs only on a nav click (`index.html:1615`) or after the
  owner pastes the key (`index.html:568`). The office view is already visible at boot (`index.html:405`,
  no `is-hidden`), so a reader who arrives with a valid console-session cookie — the case the design doc
  calls the normal one — never triggers `setView`, the RAF loop never runs, `renderer.render()` is never
  called, and the canvas stays an undrawn rectangle. The panels, the HUD band and the roster still render,
  so the console looks alive while the flagship picture is blank.
  *Smallest fix:* call `setView('office')` (or `jarvis.setActive(true)`) once at boot, next to `fitScene()`
  at `index.html:2009`.

### Major

- **[major] `public/jarvis.js:211` — an inert guard: the over-budget risk can never fire.**
  `p.hoursSpent > p.budgetHours` compares a field the board does not carry: the engine stores no
  `project.hoursSpent` (`agency.js:993`), and the figure exists only as a derived read model
  (`project-pipeline.js:360`). `undefined > 480` is always false, so the console never shows "Over budget"
  for a project that is over budget. The console already computes the right number at `jarvis.js:250` and
  then never uses it. *Smallest fix:* compare `hoursSpent` (line 250) with `budgetHours` in the same
  `risks.push`, and show it on the project card.

- **[major] `public/index.html:734` — one broken renderer blinds the other and makes the page show a wrong state.**
  `jarvis.onBoard(agency)` runs before `shiftApi.onBoard()` in the same function, with no isolation. An
  exception inside the command centre skips the Shift HUD update (stale objectives), escapes
  `applyLiveBoard`, and is caught by `syncOpenCodeLive`'s catch (`index.html:778`), which sets
  `liveConnected = false` and the header to "offline" — the page then reports the office as unreachable
  when it is only the renderer that failed. The same shape repeats at `index.html:750`.
  *Smallest fix:* wrap each consumer call in its own `try/catch` (and report the failure next to the panel
  that owns it).

- **[major] `public/index.html:752` — a swallowed failure turns a broken log renderer into "the journal is unreachable".**
  `jarvis.onActivity()` is called inside the `try` of `syncActivity`, whose catch discards the error. A
  throw in the log renderer is therefore indistinguishable from an unreachable journal: the log panel keeps
  its old lines and nothing says they are stale. *Smallest fix:* call the renderers outside the `try`, or
  catch per call and set a "stale" note in the log panel.

- **[major] `public/jarvis.js:2111` — the console can never reach its own `OFFLINE` state.**
  `connected` is derived from the presence of a board, and `liveBoard` is never cleared when the engine
  stops answering (`index.html:778` only flips `liveConnected`). After the first successful read the model
  stays "connected" for ever, so the infrastructure panel reports "Office API: connected · board read 14:32"
  (`jarvis.js:1753`) while the header says "offline" and the board is minutes old. The design doc's first
  row of the state table is unreachable in practice. *Smallest fix:* pass the live connection flag into the
  console (`deps.getConnected`) and derive `connected`/staleness from it, not from the board's presence.

- **[major] `public/jarvis.js:2096` — the keyboard shortcuts fire while the reader is typing.**
  The `document` keydown handler toggles the simulation on `s`/`S` and pauses on `p`/`P` with no check on
  the event target. Typing a title into the Shift deck's "What should the office work on?" field
  (`shift-layer.js:48`) switches the console into the fiction mid-word; the panels then show the
  simulation board while the reader is entering real work. *Smallest fix:* return early when
  `ev.target` is an input, textarea, select or `contentEditable`.

- **[major] `tools/ui_screens.js:147` (and `122`) — five of the `jarvis` screen's checks cannot fail.**
  The "panel is filled" checks count the children of the panel bodies, but the console fills those bodies
  with its own empty-state markup: six tiles (`jarvis.js:1558`), eight meters (`1596`), the network SVG
  (`1657`), the connectivity note (`1750`), and "The journal is unreachable" (`1808`). A console with no
  board at all satisfies all five, and the five matching `ready` conditions are satisfied by the static
  shell, so the screen is read before any data arrives. Only the roster check (`#agentList`) is real.
  *Smallest fix:* assert on rows that exist only when data arrived — `#jvPanelOps-body .jv-row` ≥ 1 and
  `#jvPanelLog-body .jv-logline` ≥ 1 — and use those for `ready`.

- **[major] `tools/ui_screens.js:154` — the two state checks accept `Offline`.**
  `JARVIS_STATES` (line 41) lists "Offline", so a console that has lost the office passes "the core names
  its operational state" and "the core readout agrees with the HUD". Combined with the finding above, the
  whole `jarvis` screen can pass against a console that shows nothing but empty-state notes.
  *Smallest fix:* exclude `Offline` from the accepted states on the live screens.

- **[major] `tools/ui_screens.js:98` — the two scene checks cannot fail for a dead scene.**
  "the 3D scene has a canvas" and "the canvas has a real size" both hold for a WebGL canvas that has
  never drawn a frame (`jarvis.resize()` sizes it without rendering). This is precisely why the blocker
  above passes the sweep: every screen's `enter` step clicks the nav button
  (`tools/ui_screens.js:432`), which calls `setView` and starts the loop.
  *Smallest fix:* expose a frame counter from the console (e.g. `jarvis.status().frames`) and assert it
  grows, or read a pixel back from the canvas.

### Minor

- **[minor] `public/jarvis.js:1918` — `project.currentTask` is read but never defined.**
  The project model (`jarvis.js:226-270`) has no `currentTask`, so the project card's "Current task" row
  always falls back to "x/y criteria met". *Fix:* drop the read, or add the field to the model.

- **[minor] `public/jarvis.js:1798` (and `179`, `194`, `362`, `369`, `1952`) — the console owns status names.**
  `'done'`, `'cancelled'`, `'blocked'`, `'review'`, `'ready'` and `'in_progress'` are written into the
  console, while the engine publishes `taskStatusGroups` for exactly this. A status renamed on the engine
  side silently mis-counts the panels. *Fix:* derive the closed set from `taskStatusGroups.closed` and the
  rest from the vocabulary.

- **[minor] `public/jarvis.js:358` (and `390`) — stage buckets are hard-coded against a list read at runtime.**
  `stages` comes from `/api/agency/vocabulary`, but the pipeline rows and the `reviewing` state address it
  by index (0/1/2/3/4). Insert a stage in the engine and the console's pipeline quietly points at the wrong
  stages. *Fix:* address the stages by name (`stages.indexOf('acceptance')`).

- **[minor] `public/jarvis.js:1000` — the links do not follow the nodes.**
  Link endpoints are recomputed only in `update()` (on a board poll), while the nodes orbit every frame
  (`jarvis.js:1240`). The core→agent lines detach from the agents they point at and stay where the node was
  at the last poll. *Fix:* refresh the link endpoints in `tick()`.

- **[minor] `public/jarvis.js:1809` — "The journal is unreachable" is shown when the *board* is missing.**
  `model.connected` is the board's presence; the journal is a different endpoint (`/api/agency/activity`).
  *Fix:* report the two separately.

- **[minor] `public/jarvis.js:22`, `555` — one failure takes down the whole console.**
  The panels, the roster and the HUD are built by the same module that creates the `WebGLRenderer`, and
  three.js is loaded from a public CDN (`index.html:427`). If WebGL is unavailable or the CDN is
  unreachable, `installJarvisConsole` throws and the entire office view is empty rather than degraded.
  *Fix:* wrap the renderer construction and fall back to a DOM-only console.
  *(Trigger unverified — no browser was run here.)*

## CHECKS RUN

- Read, in full: `public/jarvis.js` (2289 lines), `public/jarvis.css`, `public/index.html` (style block,
  install call, `applyLiveBoard`, `syncActivity`, `syncOpenCodeLive`, `setView`), `public/shift-layer.js`,
  `public/shift-layer.css`, `tools/ui_screens.js`, `docs/design-jarvis-command-center.md`.
- Cross-read the engine for the fields the console reads: `agency.js` (`state()`, `workload()`,
  `createProject()`, `vocabulary()`), `project-pipeline.js` (`PROJECT_STAGE_ORDER`, the spent-hours read
  model), `server.js` (`/api/opencode/live`).
- Grepped for the defect classes asked about: `innerHTML|outerHTML|insertAdjacentHTML|eval(` in
  `public/jarvis.js` → **no matches**; the console draws every board string with `textContent` (only
  `shift-layer.js` uses `innerHTML`, and it escapes every board string it interpolates).
- Grepped the three stylesheets for unscoped generic rules: the old `.cmd` clash is **fixed** —
  `shift-layer.css` has no `.cmd` rule (deck cards are `.deck-cmd`) and `jarvis.css` scopes every `.cmd*`
  rule under `.jv-scope`. No remaining cross-component class collision was found.
- Walked every function in `public/jarvis.js` for used-but-undefined identifiers: none found (no
  `ReferenceError` of the kind shipped last week).

## NOT VERIFIED

- **No check was executed** (no sweep, no browser, no shell), per the brief. Every finding above is from
  reading the code; the blocker in particular is a call-path argument, not an observed blank canvas.
- The claim that `project.hoursSpent` is never stored rests on `agency.js:createProject` and a repo-wide
  grep for `hoursSpent =`; a migration elsewhere could still add it.
- I did not confirm whether the MCP acceptance script (`.playwright-mcp/owner-console.js`) is present in
  this checkout — the file is absent from the tree, so I could not check whether it also clicks the nav.

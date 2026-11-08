# JARVIS command centre — review resolution

The independent review at `docs/reviews/jarvis-command-centre-review.md` read the command centre as
it stood in commits `64d815a`, `fcb4d6c` and `2dcecfd`, and returned **CHANGES REQUIRED**: one
blocker, eight majors and six minors. The command centre was delivered afterwards and the delivery
was accepted. This file is the record of how each finding was closed.

The work was closed by these commits:

- `194dd60` — "fix(console): start command centre run loop at boot and report locked, connected and frame state"
- `35ff24a` — "fix(console): let the engine name the statuses the console counts by"
- `d07822c` — "fix(console): read the command centre's truth from the engine, not from its own memory"
- `bee8b04` — "feat(jarvis): degrade the command centre to a DOM-only console"
- `07f29d1` — "test(ui): prove the command centre in a browser without WebGL"

The code has moved since the review was written. Every line number below is today's line; where the
review's own line no longer applies, the finding is quoted by title and the current location given.

## FINDINGS RESOLVED

### Blocker

#### "the scene's render loop is never started on a normal page load"

**Verdict: Closed.** Closed by `194dd60`.

Evidence: `public/index.html:2103` — the boot path calls `jarvis.setActive(currentView === 'office')`,
and `public/index.html:659` sets `currentView = 'office'`, so the console is active at boot without a
nav click; `public/index.html:2104` runs `fitScene()` next to it; `public/index.html:405` shows the
office view carries no `is-hidden`. `public/jarvis.js:2474-2482` — `setActive(true)` calls
`core.resize()` and `core.start()`. `public/jarvis.js:2620-2623` — a late library load starts the
real core when the console was already active. `public/jarvis.js:1391`, `public/jarvis.js:2507` — the
frame counter advances in `tick()` and is published as `status().frames`. A reader who arrives with a
valid console session gets a drawn scene, not an undrawn rectangle.

### Major

#### "an inert guard: the over-budget risk can never fire"

**Verdict: Closed.** Closed by `194dd60`.

Evidence: `public/jarvis.js:269` — `hoursSpent` is computed from the project's own tasks, the summed
estimate of those the engine's `done` group holds; `public/jarvis.js:272-274` — the risk is raised
when `p.budgetHours` is set and `hoursSpent > p.budgetHours`, naming the overrun;
`public/jarvis.js:326` — `hoursSpent` is published on the project model, so the card reads the same
number. The guard no longer compares a field the board does not carry.

#### "one broken renderer blinds the other and makes the page show a wrong state"

**Verdict: Closed.** Closed by `194dd60`.

Evidence: `public/index.html:761-764` — `jarvis.onBoard(agency)` is wrapped in its own `try/catch`;
`public/index.html:765-768` — `shiftApi.onBoard()` is wrapped in a separate one;
`public/index.html:837-846` — `syncOpenCodeLive`'s catch now fires only for a failure of the read
itself, so a renderer that throws can no longer flip the page to "offline". A failing renderer is
confined to the panel that owns it; the Shift HUD still updates and the header keeps reporting the
office's state.

#### "a swallowed failure turns a broken log renderer into 'the journal is unreachable'"

**Verdict: Closed.** Closed by `194dd60`.

Evidence: `public/index.html:796-801` — `jarvis.onActivity()` is called in its own `try/catch`,
outside the fetch's `try`; `public/index.html:802-805` — `shiftApi.onActivity()` is isolated the
same way; `public/index.html:806-811` — when the journal could not be read at all, the console is
told, so it cannot keep showing the last journal as if it were live; `public/jarvis.js:2070-2073` —
the log panel's "The journal is unreachable" note is driven by the journal's reachability, not by the
renderer's behaviour. A broken log renderer and an unreachable journal are two facts, each reported
as itself.

#### "the console can never reach its own `OFFLINE` state"

**Verdict: Closed.** Closed by `194dd60`.

Evidence: `public/index.html:712` — the page passes `getConnected: () => liveConnected` into the
console; `public/jarvis.js:2394-2396` — the console derives its connected state from that flag, the
board's presence being only a fallback; `public/jarvis.js:479-480` — with `connected` false the
operational state is `offline`; `public/jarvis.js:217-218` — board reachability and journal
reachability are separate facts; `public/jarvis.js:470-478` — a refused credential is `locked`,
which is not an office that is down; `public/jarvis.js:1981-1985` — the infrastructure panel reports
the connection from the same model. The design's first state row is now reachable.

#### "the keyboard shortcuts fire while the reader is typing"

**Verdict: Closed.** Closed by `194dd60`.

Evidence: `public/jarvis.js:2371-2379` — the `keydown` handler computes a `typing` flag from the
event target (`INPUT`, `TEXTAREA`, `SELECT` or `isContentEditable`) and returns before any shortcut
runs. Typing a brief into the Shift deck no longer switches the console into the simulation.

#### "five of the `jarvis` screen's checks cannot fail"

**Verdict: Closed.** Closed by `194dd60` and `07f29d1`.

Evidence: `tools/ui_screens.js:145` — the screen measures `logLines`, the number of `.jv-logline`
elements, which exist only when journal entries were drawn; `tools/ui_screens.js:174` — the check
"the intelligence log holds real lines" asserts `logLines >= 1`; `tools/ui_screens.js:357` and
`tools/ui_screens.js:364` — the simulation screen measures and asserts `opsRows`, the count of
`.jv-row` elements, which exist only when project rows were drawn; `tools/ui_screens.js:146` and
`tools/ui_screens.js:175` — the screen also asserts that the scene has drawn frames. The five
panel-body child counts remain, but the screen can no longer pass against a console showing nothing
but empty-state markup: a real log line and a drawn frame are now conditions of it passing.

#### "the two state checks accept `Offline`"

**Verdict: Closed.** Closed by `194dd60` and `07f29d1`.

Evidence: `tools/ui_screens.js:41-44` — `JARVIS_STATES` still lists every state the core can be in;
`tools/ui_screens.js:45-47` — `JARVIS_LIVE_STATES` is that list with `Offline` removed;
`tools/ui_screens.js:172-173` — both state checks accept `JARVIS_LIVE_STATES`. A console that has
lost the office no longer passes a live screen.

#### "the two scene checks cannot fail for a dead scene"

**Verdict: Closed.** Closed by `194dd60` and `07f29d1`.

Evidence: `public/jarvis.js:1391` — the frame counter advances once per rendered frame;
`public/jarvis.js:2507` — `status().frames` publishes it; `public/index.html:1056` — the page's
`window.officeStatus()` carries `scene.frames`; `tools/ui_screens.js:146` — the sweep reads it;
`tools/ui_screens.js:175` — the check "the 3D scene has actually drawn frames" asserts
`frames >= 1`. A canvas that has been sized but never drawn no longer satisfies the sweep.

### Minor

#### "`project.currentTask` is read but never defined"

**Verdict: Closed.** Closed by `35ff24a`.

Evidence: `public/jarvis.js:295-297` — the model defines the project's current task: the task being
worked on first, otherwise the first open task, otherwise none; `public/jarvis.js:313-315` —
`currentTask`, `currentTaskId` and `currentTaskStatus` are published on the project;
`public/index.html:1091` — the page's status surface publishes it; `tools/ui_screens.js:159` and
`tools/ui_screens.js:184` — the sweep asserts every project publishes it. The card's "Current task"
row now reads a real value; "x/y criteria met" is the fallback only with no open task.

#### "the console owns status names"

**Verdict: Closed.** Closed by `35ff24a` and `d07822c`.

Evidence: `public/jarvis.js:176-185` — every status set the console counts by is read from
`vocabulary.taskStatusGroups`: open, working, closed, done, cancelled, blocked, review, ready;
`public/index.html:654-655` — the page takes its closed set from the same published groups;
`public/jarvis.js:254-258`, `public/jarvis.js:450-452` and `public/jarvis.js:2043-2051` — the
panels count by those groups; `public/jarvis.js:1026-1029` — the scene's "busy" test asks the
published groups too. A status renamed on the engine side moves the panels with it.

#### "stage buckets are hard-coded against a list read at runtime"

**Verdict: Closed.** Closed by `35ff24a` and `d07822c`.

Evidence: `public/jarvis.js:203-207` — a stage is resolved by name against the engine's published
stage order (`stageIndex` / `atStage`), and a stage the vocabulary does not publish is simply not
found and matches nothing; `public/jarvis.js:446-455` — the pipeline rows are addressed by stage
name, not by position; `public/jarvis.js:488` — the reviewing state asks whether a project is at
the `acceptance` stage by name. Inserting a stage in the engine no longer mis-points the pipeline.

#### "the links do not follow the nodes"

**Verdict: Closed.** Closed by `d07822c` and `bee8b04`.

Evidence: `public/jarvis.js:1038-1046` — `anchorLink()` reads the endpoints from the nodes
themselves; `public/jarvis.js:1049-1057` — `anchorLinks()` re-anchors every link and returns how
many it moved; `public/jarvis.js:1446-1448` — the re-anchoring happens inside `tick()`, every
frame, and the count is written back onto the model; `public/jarvis.js:2423` and
`public/jarvis.js:2515` — the count reaches `status().linkUpdates`; `public/index.html:1062` —
`window.officeStatus().scene.linkUpdates` publishes it; `tools/ui_screens.js:160` and
`tools/ui_screens.js:185` — the sweep asserts the links followed their nodes.

#### "'The journal is unreachable' is shown when the *board* is missing"

**Verdict: Closed.** Closed by `d07822c`.

Evidence: `public/jarvis.js:217-218` — board reachability and journal reachability are separate
facts, read from their own sources; `public/jarvis.js:2067-2069` — the board's own note, "The
board is unreachable", is separate from the journal's; `public/jarvis.js:2070-2072` — "The journal
is unreachable" is printed only when the journal could not be read; `tools/ui_screens.js:154-156`
and `tools/ui_screens.js:179-181` — the sweep asserts each message appears exactly when its own
fact says so.

#### "one failure takes down the whole console"

**Verdict: Closed.** Closed by `194dd60` and `bee8b04`.

Evidence: `public/jarvis.js:22-32` — three.js is loaded on demand, never at module load;
`public/jarvis.js:618-629` — `webglAvailable()` probes a throwaway canvas before the renderer is
built; `public/jarvis.js:2550-2566` — `degrade()` sets the renderer state to `dom`, states the
reason in the scene, redraws the panels and warns, never errors; `public/jarvis.js:2585-2598` — a
browser without WebGL and an unreachable CDN each take the degraded path; `public/jarvis.js:2600-2630`
— the renderer construction is wrapped and a failure degrades the console instead of taking the page
down; `public/jarvis.js:1474-1488` — the console talks to a stub core until the real one exists;
`public/index.html:761-768` and `public/index.html:796-811` — each consumer call is isolated. The
console is worth more than the scene, so a missing scene degrades it rather than removing it.

## Verification

The office runs these checks itself and records the numbers in the board. The commands are:

- `node tools/vocabulary_test.js` — proves the console holds no vocabulary of its own, and that a
  status the engine adds later appears in it.
- `node tools/ui_verify.js` — the browser sweep of every screen.
- `node tools/ui_degraded_check.js` — proves the command centre still works when WebGL is blocked.

## Caveats and false positives

- The literal scan for vocabulary in `public/jarvis.js` hits panel labels and the simulation
  drill's task phases (`simulationBoard` in `public/jarvis.js`). Those are display strings and
  drill fixtures, not the console owning the vocabulary; the scan does not cover that file.
- The 2D office room and its phase-to-room map were withdrawn by design
  (`docs/kantor-ui-spec.md` section 13). The console has no phase-to-room map today, so an
  assertion that one exists is stale, not a defect.
- The status word `ready` appears as a panel key and inside the simulation drill; it is not the
  console writing down a task status.

All findings in the review are closed, the accepted delivery stands, and this document is the
record.

# The Harbor Shift layer on this console

**Status:** ships in this office's console (FOUNDRY, port 9012), **off by
default** — the player turns it on in Settings · **Owner:** the console, not the
office engine · **State:** the player's own, in the browser.

## What this is

This office plays the same game Harbor plays. The game is the **Harbor Shift**
layer: objectives measured from the office's own board, a round with a clock,
a grade, progression, and commands the player gives the office.

It is one file, shared with the other office:
`public/shift-layer.js` (the game) and `public/shift-layer.css` (the HUD, the
deck and the toasts). The console installs it on this office's board; the
design and the rules are in `docs/design-harbor-shift.md` in the Harbor
checkout, and the layer's own behaviour is the same in both.

## How it is installed

The layer is loaded lazily: Settings → the **Harbor Shift** toggle
(`#fdContent [data-toggle="shift"]`). `toggleShift()` in `public/app.js`
imports `public/shift-layer.js` and hands it the console's own seams. Turning
the toggle off removes the HUD and the deck and drops the board override. A
page load with the toggle never touched has no `window.shiftSnapshot` — that
is expected, not a defect.

## What this console gives the layer

| the layer needs | this console answers |
| --- | --- |
| the board | `state.board`, published by `syncLive()` from `/api/opencode/live` |
| the journal | `state.activity`, published by the same sync from `/api/agency/activity` |
| the office's API | `apiFetch()`, which mints the console session from the owner key |
| a fresh board | `syncLive()` |
| somewhere to hang the HUD | `document.body` — this console is DOM-only, it has no 3D scene |
| where a person is on screen | nothing: `locate()` returns `null`, so the xp floats are not positioned on an avatar |
| the player's profile | `localStorage` under `harbor.shift.v1` |

The console keeps a board override (`state.shiftBoard`) so the layer's probe
seam can measure a synthetic board. While the override is set it wins over the
live board, and a live sync drops it — so the layer always measures the real
office again as soon as the office publishes.

## The journal and the xp

The layer reads the office's own journal, oldest first, and pays out only for
events that are really in it. Its observer **baselines on the first
observation**: the first read after install records where the journal was and
pays nothing for it. A journal event caused before that baseline is swallowed.
Anything that proves a journal payout must therefore let the layer see one
full sync first (the console polls every 7 s, so wait ~12 s after install).

`task.status:review` pays 6 xp, `task.status:done` pays 25, `gate.approved`
40, `escalation.resolved` 50, `delegation.closed` 10, `provider.recovered` 8.

## What the game reads

Everything the game measures comes from the engine: the board tells it what
work exists, and the journal tells it what the office did. Nothing is
invented, and the console never writes the office's state. The commands the
player gives are the engine's own owner actions — accept work in review, send
it back for another pass, resolve an escalation, dispatch it, commission it —
and a refusal is shown with the engine's own reason.

An objective is only offered when the board can support it: work in review
with a deliverable and no gate, an escalation over a blocked task, work that
can go to a *different* desk, idle people and unowned work, a current sprint.
A shift full of impossible work is not a game.

## How it is proved

Every check below drives a real headless Chromium against the console that
ships on port 9012; a check that could not run is a failure, not a skip. All
of them take `AGENCY_UI_URL` (default `http://127.0.0.1:9012`).

- `node tools/ui_verify.js` — the sweep: every screen, desktop and phone,
  with the browser console watched for errors. 24 passed, 0 failed.
- `node tools/ui_degraded_check.js` — the console with every GPU context
  blocked: the office is reachable, the console publishes its status surface
  and mounts `#fdContent`, it renders the live office, it asks for no GPU
  context and logs no error. 6 assertions passed.
- `node tools/ui_shift_gate_check.js` — the reachability rule on this office's
  live board and on boards the check supplies itself: the live pool, a board
  that supports every objective, a board that cannot support them, the gated
  lane, and consecutive shifts drawing different objectives. The check
  installs the layer through the console's own Settings toggle first.
- `node tools/ui_shift_check.js` — the game, against an office of the check's
  own making: objectives measured from the board, a refused command refused
  with the engine's reason, an accepted command applied and paid out, a
  command costing its focus, a shift ended and graded, the next shift drawn,
  the clock running, the clock closing the shift, and xp arriving from the
  journal. It starts an isolated office — its own empty state directory, its
  own port, its own owner credential — and runs `tools/ui_shift_proof.js`
  there, then proves that the live board and the live journal are untouched.
  The proof creates one task, on the isolated office, and takes it off that
  board again.
- `node tools/ui_shift_proof.js` — the proof itself, against the office
  `AGENCY_UI_URL` names. It has no default: an unset variable is an error, so
  a proof can never fall through to the office listening on 9012 and leave its
  task in the record.

The layer is the same file in the other office, so the same checks run there
by pointing `AGENCY_UI_URL` at it.

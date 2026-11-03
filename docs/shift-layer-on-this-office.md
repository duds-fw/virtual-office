# The Harbor Shift layer on this console

**Status:** installed on this office's console (port 9012) · **Owner:** the
console, not the office engine · **State:** the player's own, in the browser.

## What this is

This office plays the same game Harbor plays. The game is the **Harbor Shift**
layer: objectives measured from the office's own board, a round with a clock,
a grade, progression, and commands the player gives the office.

It is one file, shared with the other office:
`public/shift-layer.js` (the game) and `public/shift-layer.css` (the HUD, the
deck and the toasts). The console installs it on this office's board; the
design and the rules are in `docs/design-harbor-shift.md` in the Harbor
checkout, and the layer's own behaviour is the same in both.

## What this console gives the layer

| the layer needs | this console answers |
| --- | --- |
| the board | `liveBoard`, published by `applyLiveBoard()` from `/api/opencode/live` |
| the journal | `liveActivity`, published by `syncActivity()` from `/api/agency/activity` |
| the office's API | `apiFetch()`, which mints the console session from the owner key |
| a fresh board | `syncOpenCodeLive()` |
| somewhere to hang the HUD | the office view's `.scene-wrap` |
| where a person is on screen | the person's SVG node in the Kantor room (`.agent-node[data-agent-id]`) |
| the player's profile | `localStorage` under `foundry.shift.v1` |

The office view is the console's first screen, so the game is where the
office is; the dashboard is one click away.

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

- `node tools/ui_verify.js` — the sweep: the shift screen is read on desktop
  and on a phone (HUD, clock, objectives, deck, board pulse). 10 passed,
  0 failed.
- `AGENCY_UI_URL=http://127.0.0.1:9012 node tools/ui_shift_gate_check.js` —
  the reachability rule on this office's live board and on boards the check
  supplies itself: 22 passed.
- `AGENCY_UI_URL=http://127.0.0.1:9012 node tools/ui_shift_check.js` — the
  game against the running office: objectives measured from the board, a
  refused command refused with the engine's reason, an accepted command
  applied and paid out, a command costing its focus, a shift ended and
  graded, the next shift drawn, the clock running, the clock closing the
  shift, and xp arriving from the journal.

The same three checks run against the other office by pointing `AGENCY_UI_URL`
at it, so a change to the layer is proved on both offices.

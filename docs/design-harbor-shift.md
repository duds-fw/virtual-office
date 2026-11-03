# Design Spec — Harbor Shift (the office as a game)

**Status:** implemented in `public/shift-layer.js` · **Owner:** the console, not
the office engine · **State:** the player's own, in the browser only.

## 1. What this is

The office view of the console is a live picture of the office. The **Harbor
Shift** layer turns that picture into a game: it has goals, a round, a grade,
progression, rewards and commands the player can give.

It is a layer, not a second office. Everything it measures comes from the
engine, and everything the player does goes through the engine's own
endpoints. The console never writes the office's state.

```
public/shift-layer.js    the game: objectives, the draw, the grade, the clock, the commands
public/shift-layer.css   the HUD, the deck and the toasts
public/index.html        the console that installs the layer on its own board
  HUD bar        .shift-bar   — level, xp, score, focus, the clock, the shift's objectives
  deck           #deck-popup  — the shift, its clock, the objectives, the commands, the log
  toasts         .shift-toast — what just happened
  scene floats   .xp-float    — the xp that just landed, over the person who earned it
  profile        localStorage — the player's xp, level, focus, streak, career record, round
```

The layer is one file for every office. A console installs it with an
adapter — where the board comes from, where the journal comes from, how to
call the office, where the HUD hangs and where a person stands on screen —
and the game is the same game everywhere, measured against each office's own
board. Foundry's console plays it today (`/home/opencode/virtual-office`,
port 9012, profile `foundry.shift.v1`).

## 2. The two sources of truth

| source | what it gives the game |
| --- | --- |
| `GET /api/agency/state` (through `/api/opencode/live`) | the board: tasks, roster, escalations, sprint, metrics |
| `GET /api/agency/activity` | the journal: what the office actually did, oldest first |

The game measures its objectives on the board and pays its xp from the
journal. **Nothing is invented.** A delivery is xp because the journal says
`task.status:done`; a lane is clear because the board says no task is in it.

The journal cursor (`shift.actIdx`) is what makes this safe: the console
remembers how far into the journal it has read, so a reload does not pay out
for history, and a rotated journal re-baselines instead of replaying.

## 3. The round (a shift)

A shift is three objectives drawn from the board:

| objective | measured as | ends when |
| --- | --- | --- |
| Clear the review lane | work waiting for a verdict, gate-free | the lane is empty |
| Close every escalation | open escalations | none are open |
| Land a delivery | tasks in `done` | one more task lands |
| Close a task in the sprint | the sprint's `doneTasks` | one more closes |
| Put more people to work | roster members with an active task | that many more are working |
| Give the client verdict | the player's own accepts | one work is accepted |
| Send work back for another pass | the player's own "request changes" | one work is sent back |
| Dispatch work to another desk | the player's own dispatches | one task is dispatched |
| Empty the ready queue | work waiting for a desk | the queue is empty |
| Commission new work | the player's own commissions | one task is commissioned |

Two kinds of measurement are used. A **board** objective (`delivery`,
`sprint`, `floor`, `queue`, `review`, `escalation`) is measured on the board
itself and completes on its own. An **action** objective (`accept`,
`changes`, `dispatch`, `commission`) completes when the player does the thing
through the engine. A "down" objective completes when its board measure
reaches zero and is then latched, so work arriving mid-shift cannot undo a
cleared lane.

A shift is drawn **only when the board has answered** (`liveBoard` is set):
a shift drawn before the office reported would measure nothing. The
baselines (`value0`) are the board's numbers at that moment, so progress is
always "since this shift started".

### 3.1 The reachability rule

**An objective is only offered when the board makes it reachable.** A shift
full of impossible work is not a game, it is a punishment. The gate:

| objective | offered only when |
| --- | --- |
| review, accept | there is work in `review` with a deliverable and no phase gate in the way |
| changes | there is **any** work in `review` — the engine's own "request changes" path (`review → in_progress`) needs an acceptor and a non-executor, but no gate |
| escalation | there is an open escalation **and every** open escalation's task is `blocked` (the engine's own rule for closing one) |
| dispatch | there is work in `ready` or `backlog` that can go to a **different** desk — re-assigning work to the desk it already sits on is a no-op, and a game must not pay for a no-op |
| queue | there is work in `ready` or `backlog` |
| floor | there is idle capacity **and** unowned work to staff it with |
| sprint | there is a current sprint |
| delivery, commission | always — the board can always move |

The gate is proved in a real browser, on the live board and on boards the
check supplies itself: `tools/ui_shift_gate_check.js`.

### 3.2 The draw

The reachable pool is ordered by the cycle

```
delivery → dispatch → commission → floor → sprint → changes → queue → accept → review → escalation
```

and taken from `roundIndex % pool.length`, so consecutive shifts ask for
different work and the cycle turns round after round. The objectives that
fall outside the cycle (a template that is not in the list) are appended.

### 3.3 Grading

The player ends the shift with **End shift**. The grade is relative to the
shift that was drawn — a shift of two objectives is not a failed shift for
landing both of them.

| objectives landed | grade | base bonus | focus |
| --- | --- | --- | --- |
| all of them | Flawless shift | 60 | +2 |
| all but one | Solid shift | 30 | +1 |
| some | Partial shift | 10 | — |
| none | Nothing landed | 0 | **−1** |

Focus is the stake: a shift that lands nothing costs a point, and focus is
what the commands cost.

### 3.4 The clock

A shift is timed. The round length is `25 minutes + 5 minutes × tier`, so a
warm-up shift is 25 minutes and a night shift is 50. The deadline lives on the
round (`round.deadlineAt`) and is shown twice: in the HUD (`#shiftClock`) and
in the deck (`#deckClock`). A one-second tick renders both and checks the
deadline; when it passes, the shift is graded exactly as if the player had
pressed **End shift**, with the log line ending in `— the clock ran out`.

The clock is the only way a shift ends on its own, so the player cannot let a
shift sit open forever. Grading records whether the player ended it (`ended`)
or the clock did (`timeout`).

## 4. Progression

- **xp** — earned from the journal (delivery 25, gate approved 40, escalation
  resolved 50, review submitted 6, delegation closed 10, provider recovered 8)
  and from objectives (their reward) and commands (10–15).
- **level** — one level per 60 xp; the rank is the level's title.
- **focus** — the currency commands cost. It starts at 3, grows by one every
  second level, and is earned back by completing an objective, leveling up, or
  grading a shift well. A shift that lands nothing takes one away.
- **streak** — the office lands its work in **bursts**, not one delivery at a
  time. The streak counts bursts: deliveries within 90 s of each other are one
  burst, and a burst that arrives while the office keeps shipping adds one. A
  silence of 45 minutes cools the streak back to zero. The multiplier is
  `min(3, 1 + floor(streak / 2))`: ×2 after two bursts, ×3 after four.
- **tier** — the difficulty ramp:
  `min(5, floor(career.shifts / 2) + floor((level - 1) / 3))`, named *Warm-up*,
  *Push*, *Sprint*, *Pressure*, *Overdrive*, *Night shift*. The tier raises the
  targets and multiplies the grade bonus (`base × (1 + tier × 0.5)`); it never
  raises the base reward, so the player is never paid more for the same work.
- **career** — the record of what the player has actually done: shifts worked,
  flawless, solid, partial and missed shifts, and the best shift. It is shown
  in the deck's *Career* panel.

All of it lives in `localStorage` under `harbor.shift.v1`. It is the player's
profile, not the office's state: the office's `state/` is never written by the
console.

## 5. Commands — the player's agency

Only real owner actions, on the real board:

| command | endpoint | the engine's own rules apply |
| --- | --- | --- |
| accept work in review | `POST /api/agency/task/:id/status` `{status:"done"}` | acceptance lane: a deliverable must exist, the phase gate must be approved, the executor may not accept its own work |
| send work back for another pass | `POST /api/agency/task/:id/status` `{status:"in_progress"}` | the engine's own "request changes" path: the caller must be an acceptor and must not be the executor |
| resolve an escalation | `POST /api/agency/escalation/:id/resolve` | the task must still be blocked |
| dispatch | `POST /api/agency/assign` | role eligibility, phase eligibility, capacity, token budget |
| commission | `POST /api/agency/task` | project, phase, role and estimate are validated by the engine |

A refusal is shown with the engine's own reason ("Refused: the Compliance
sign-off gate for the Promotion phase is not approved"), not a generic
failure. The console never works around a rule.

## 6. The surfaces

- **HUD bar** — at the foot of the scene, like a game HUD: level and rank, the
  xp bar, the score, the focus pips, the streak, and the shift's objectives
  as chips with progress bars. The chips scroll sideways on a phone.
- **Deck** (`#deck-popup`) — the player's desk: the shift and its grade, the
  clock, the objectives, the commands, the commission form, the board pulse
  (read-only board numbers), the career record and the shift log. The tier is
  shown with the shift and in the deck's status line. Work waiting in review
  is listed with **two** buttons — *Accept*, disabled while the engine would
  refuse it (no deliverable, gate not approved), and *Send back*, always
  available because the engine's "request changes" path has no gate.
- **Toasts** — what just happened, including refusals and level-ups.
- **Scene floats** — `+25 XP` over the person the journal credited, and a
  burst on a level-up.

The inspector card is bounded by the scene and by the shift bar: the bar's
height is published as `--shift-h` on the scene wrapper, and the card keeps
`max-height: calc(100% - var(--shift-h) - 24px)` so it stays readable and
scrollable on a phone.

## 7. Verification

- `tools/ui_screens.js` has a `shift` screen: the HUD is on screen and fits,
  the deck opens and fits and scrolls, the objectives and the shift are in it,
  and the board pulse is filled from the board. `node tools/ui_verify.js`
  runs it on desktop and on a phone.
- `tools/ui_shift_check.js` checks the layer against the **running** office in
  a real browser: objectives measured from the board; a refused command refused
  with the engine's reason; an accepted command applied by the engine and paid
  out; a command costing its focus; a shift ended and graded; the next shift
  drawn from the board; the shift's clock running; the clock closing the shift
  on its own; xp arriving from the journal on the office's own cadence.

  ```
  node tools/ui_shift_check.js                    # waits up to 20 min for the journal
  SHIFT_WAIT_MS=60000 node tools/ui_shift_check.js # shorter wait
  ```

  The payout is proven by the shift log — the line `Dispatched · +N XP` is
  written only by the reward path of an accepted command. The xp and focus
  counters are not used for that proof: while a command runs, the office may
  complete an objective or a delivery and pay out in the same window, so a
  delta of those counters is not the command's own result.

- `tools/ui_shift_gate_check.js` proves the **reachability rule** in a real
  browser: the live board offers the work it can move and withholds what it
  cannot support; a board with gate-free work in review, an escalation over a
  blocked task and unowned work to staff offers `accept`, `review`,
  `escalation`, `changes`, `floor`, `dispatch` and `queue`; a board without
  those conditions withholds them; and consecutive shifts draw different
  objectives.

  ```
  node tools/ui_shift_gate_check.js
  ```

- The same three checks run against **another office** by pointing them at
  it. `AGENCY_UI_URL` is the console's address:

  ```
  AGENCY_UI_URL=http://127.0.0.1:9012 node tools/ui_shift_gate_check.js
  AGENCY_UI_URL=http://127.0.0.1:9012 node tools/ui_shift_check.js
  ```

  Foundry's console carries the same layer and the same checks, so a change to
  the layer is proved on both offices, not on one.

### 7.1 The proof seam

The console publishes two hooks so the checks drive the real thing instead of
a mock: `window.shiftSnapshot()` returns the player's xp, level, rank, score,
focus, deck state, clock text, clock time left, the log and the live
objectives; `window.shiftProbe(board, draws, expire)` installs a board, draws
a number of shifts, and — with `expire` — sets the live round's deadline in
the past so the console's own tick closes the shift. A check that wants to
prove the clock closes a shift uses the console's own timer, not a fake one.

Every screen check waits for `screens.appReady()` before entering a screen:
the console publishes these hooks only after its module has loaded, so
measuring the deck before that point measures a closed deck.

## 8. Limits

- The console owner is not an approver: `POST /api/agency/approve` is refused
  for the console's kind, so gates are approved by the office's roles.
- The player's profile is per browser. A different browser is a different
  player.
- The office's delivery cadence sets the pace: the journal pays out when the
  office delivers, not on a timer.
- The objective pool is only as wide as the board allows it. When the office
  has no unowned work, no review lane and no escalation, only the objectives
  that always hold (`delivery`, `commission`) plus what the board actually
  offers can be drawn. That is the rule working, not a gap.
- Focus is only recovered by board-measured objectives, level-ups and a good
  grade. A player who spends every point on commands can reach zero focus and
  then wait for the board to move.

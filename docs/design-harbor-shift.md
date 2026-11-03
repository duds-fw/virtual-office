# Design Spec — Harbor Shift (the office as a game)

**Status:** implemented in `public/index.html` · **Owner:** the console, not the
office engine · **State:** the player's own, in the browser only.

## 1. What this is

The office view of the console is a live picture of the office. The **Harbor
Shift** layer turns that picture into a game: it has goals, a round, a grade,
progression, rewards and commands the player can give.

It is a layer, not a second office. Everything it measures comes from the
engine, and everything the player does goes through the engine's own
endpoints. The console never writes the office's state.

```
public/index.html
  HUD bar        .shift-bar   — level, xp, score, focus, the shift's objectives
  deck           #deck-popup  — the shift, its objectives, the commands, the log
  toasts         .shift-toast — what just happened
  scene floats   .xp-float    — the xp that just landed, over the person who earned it
  profile        localStorage — the player's xp, level, focus, streak, round
```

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
| Clear the review lane | tasks in `review` | the lane is empty |
| Close every escalation | open escalations | none are open |
| Land a delivery | tasks in `done` | one more task lands |
| Put two more people to work | roster members with an active task | two more are working |
| Give the client verdict | the player's own accepts | one work is accepted |
| Dispatch work to an idle desk | the player's own dispatches | one task is dispatched |
| Commission new work | the player's own commissions | one task is commissioned |

A shift is drawn **only when the board has answered** (`liveBoard` is set):
a shift drawn before the office reported would measure nothing. The
baselines (`value0`) are the board's numbers at that moment, so progress is
always "since this shift started".

The player ends the shift with **End shift**. The grade is the objectives
completed:

| objectives | grade | bonus | focus |
| --- | --- | --- | --- |
| 3/3 | Flawless shift | +60 xp | +2 |
| 2/3 | Solid shift | +30 xp | +1 |
| 1/3 | Partial shift | +10 xp | — |
| 0/3 | Nothing landed | — | — |

## 4. Progression

- **xp** — earned from the journal (delivery 25, gate approved 40, escalation
  resolved 50, review submitted 6, delegation closed 10, provider recovered 8)
  and from objectives (their reward) and commands (10–15).
- **level** — one level per 60 xp; the rank is the level's title.
- **focus** — the currency commands cost. It starts at 3, grows by one every
  second level, and is earned back by completing an objective, leveling up, or
  grading a shift well.
- **streak** — deliveries within 60 s of each other raise the multiplier, up
  to ×3.

All of it lives in `localStorage` under `harbor.shift.v1`. It is the player's
profile, not the office's state: the office's `state/` is never written by the
console.

## 5. Commands — the player's agency

Only real owner actions, on the real board:

| command | endpoint | the engine's own rules apply |
| --- | --- | --- |
| accept work in review | `POST /api/agency/task/:id/status` `{status:"done"}` | acceptance lane: a deliverable must exist, the phase gate must be approved, the executor may not accept its own work |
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
  objectives, the commands, the commission form, the board pulse (read-only
  board numbers) and the shift log.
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
  drawn from the board; xp arriving from the journal on the office's own
  cadence.

  ```
  node tools/ui_shift_check.js                    # waits up to 20 min for the journal
  SHIFT_WAIT_MS=60000 node tools/ui_shift_check.js # shorter wait
  ```

  The payout is proven by the shift log — the line `Dispatched · +N XP` is
  written only by the reward path of an accepted command. The xp and focus
  counters are not used for that proof: while a command runs, the office may
  complete an objective or a delivery and pay out in the same window, so a
  delta of those counters is not the command's own result.

## 8. Limits

- The console owner is not an approver: `POST /api/agency/approve` is refused
  for the console's kind, so gates are approved by the office's roles.
- The player's profile is per browser. A different browser is a different
  player.
- The office's delivery cadence sets the pace: the journal pays out when the
  office delivers, not on a timer.

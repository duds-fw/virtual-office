# Risk engine — a same-side add needs a promoted strategy too

Date: 2026-11-26
Task: `task_krpivm` (Risk Approval), role `rm` (Market Risk & Limits)

## What changed

`risk-engine.js`, inside `checkOrder` only:

- **Old condition** — the rule ran only when a computed `opens` was positive:
  `const opens = reduces ? 0 : existing && existing.side === intent.side ? 0 : Math.abs(intent.units);`
  (`risk-engine.js` old lines 127–128) and `if (opens > 0) {` (old line 145). A same-side
  add computed `opens = 0`, so the `approved_strategy` rule was skipped and the notional
  the add carried stood behind no promoted strategy at all.
- **New condition** — the rule runs on the exposure test `if (!reduces) {`
  (`risk-engine.js` line 149). The `opens` computation is removed; `reduces`
  (lines 128–129) now carries the whole decision, with a comment above it saying that
  only a close reduces.

`reduces` is true only for an opposite-side order whose units do not exceed the units
held — a partial or a full close. Every other order (a new position, a same-side add, a
flip past the units held) increases exposure and now has to name a promoted strategy.

The violation shape is unchanged: rule `approved_strategy`, severity `violation`, and the
existing detail wording. `backingStrategy` and `measured.reduceOnly` behave exactly as
before.

## The tests added

In `tools/business_test.js`, a new AC2 group after the promoted-strategy case. The book
already holds AAPL long, so every order in the group is an order on a position that is
already held — a same-side add, not a new position. The exact labels:

- `the book already holds the position the add is made to`
- `a same-side add under an unpromoted strategy is refused`
- `the refusal names the rule that refused it`
- `the refused add left the position alone`
- `a same-side add under a promoted strategy is allowed`
- `the add enlarged the position it found`
- `a risk-reducing order is never blocked by approved_strategy`
- `the partial close was measured as risk-reducing`

The refused add names `strat_test_weak` (never promoted) and the allowed add names
`strat_test_good` (promoted); the partial close names `strat_test_weak` on purpose, to
show that a risk-reducing order is not touched by the rule.

## What was not changed

No limit, no config value, no kill-switch behaviour, no `priceable` behaviour and no other
rule: 20% of NAV per instrument, 100% of NAV for the whole book, 2x leverage, 25%
drawdown, 5% daily loss, 6 open positions, 20 trades a day, 20% of NAV per order and the
5,000 IDR minimum notional are exactly as they were, and a risk-reducing order is still
never blocked.

Test result: `node tools/business_test.js` — **203 passed, 0 failed**, run by the orchestrator on
2026-11-26 after the change (195 passed before it; the 8 labels above are the difference). The
specialist did not run the suite — it ran no command.

# Risk engine — measurement and coverage gaps closed — 2026-11-26

Task: task_jk5a65 (Risk Approval), role rm (Market Risk & Limits).
Sources: `risk-engine.js`, `tools/business_test.js`, the `RISK` block of
`business-config.js`, `portfolio.js` (`dailyChange`, `account`, `positionOf`),
and the review `docs/business-reports/risk-model-2026-11-26.md` (gaps 1, 6
and 7). No limit was changed, no limit was weakened, and no existing rule
was touched.

## The two changes in `risk-engine.js` (inside `checkOrder` only)

1. **`near_daily_loss` warning** — `risk-engine.js:295-304`. The day's loss is
   measured on its own and put through the same `near(value, limit, ratio = 0.8)`
   helper the other two warnings use (`risk-engine.js:282`), on the magnitude of
   the loss and only when the day is down (`Math.max(0, -daily.percent)`, so a
   gain never warns). It fires at −4.0% of the 5% daily-loss limit, the same
   ratio `near_max_position` and `near_max_gross` fire on. The warning carries
   the same shape as the other two — `{ rule, detail }` — and reads
   `today's loss is 4.20%, close to the 5% limit`.
2. **`measured.drawdownPct`** — `risk-engine.js:134`. The account drawdown
   (`acct.drawdownPct`) is now written into `measured`, next to `nav`,
   `orderNotionalIdr` and `reduceOnly`, so the drawdown behind every decision
   is on the order's own risk approval and can be audited afterwards.

Nothing else in `risk-engine.js` changed: no limit, no config value, no other
rule, and no behaviour change to any rule that was already there.

## The rule ids now covered by a named case

Eight, up from one: `priceable`, `max_daily_loss`, `max_gross_exposure`,
`max_leverage`, `max_daily_trades`, `near_max_position`, `near_max_gross`,
`near_daily_loss`. The first seven are the ids the 2026-11-26 review found
never named under `tools/`; `near_daily_loss` is the eighth.

## The test labels added

New section `AC3  every rule the risk engine carries is named by a case` in
`tools/business_test.js:1709-1901`, run after the evidence section
(`tools/business_test.js:1397`). Eighteen cases:

- `the measurement cases have a promoted strategy to order under`
- `an order for an instrument with no current price is refused` (`priceable`)
- `the refusal names the rule that refused it` (`priceable`)
- `the day is measured against the anchor it started from`
- `an order on a day past the daily-loss limit is refused` (`max_daily_loss`)
- `an order that takes the book past 100% of NAV is refused`
  (`max_gross_exposure`)
- `a book past the leverage ceiling is refused` (`max_leverage`)
- `the shipped leverage limit is where it was left`
- `the first order of the day is filled`
- `an order past the daily trade limit is refused` (`max_daily_trades`)
- `the shipped trade limit is where it was left`
- `a position at 80% of the per-instrument limit is warned about`
  (`near_max_position`)
- `the four positions are filled inside the per-instrument limit`
- `a book at 80% of the whole-book limit is warned about` (`near_max_gross`)
- `a day at 80% of the daily-loss limit is warned about` (`near_daily_loss`)
- `the daily-loss warning is a warning, not a refusal`
- `the order carries the drawdown it was measured against`
- `the measured drawdown is the account's drawdown`

Where the engine pushes several violations at once — gross, position and
order notional fire together — the case asserts the list *contains* the rule
id, because the engine collects them all rather than stopping at the first.
`max_leverage` and `max_daily_trades` cannot fire under the shipped limits
(gross and leverage are the same quantity, and the whole-book rule binds
first; twenty trades a day is more than the desk places), so those two cases
lower the configured ceiling inside the case and put it back immediately,
and a case of their own asserts the shipped limit is where it was left.

## What was not changed

**The limits.** One instrument 20% of NAV, the whole book 100% of NAV,
leverage 2x, drawdown 25%, a day may not lose 5%, at most 6 open positions,
20 trades a day, one order 20% of NAV, minimum notional 5,000 IDR — all of
them exactly as `business-config.js` ships them, and none weakened.

**The three questions still open to the owner (decision `dec_s4umv`).** The
dead 2x leverage line (gross and leverage are the same quantity, so gross at
100% of NAV binds before leverage at 2x), the kill switch refusing
risk-reducing orders, and the `priceable` rule refusing closes — all three
left as they are, because they change enforcement and are the owner's to
decide.

The book is simulated: simulated capital, no live broker, no real money.

Test result: `node tools/business_test.js` — **221 passed, 0 failed**, run by the orchestrator on
2026-11-26 after the change (203 passed before it; the 18 new cases are the difference). The
specialist ran no command — it ran no shell.

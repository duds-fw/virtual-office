# Finding — `strategy.js evaluate` measured the instrument, not the rule

**Date:** 2026-12-13 (office clock, Asia/Jakarta) | **Found by:** orchestrator, verifying the evidence behind the EEM validation
**Severity:** reporting integrity. **Money:** none — the defect cannot place an order; it misreports a measurement.
**Status:** fixed in this tick.

## 1. What happened

The office's own re-measurement command for a named rule returned the wrong measurement:

```
$ cd /home/stocks/virtual-office && node strategy.js evaluate EEM-mean_reversion-entry1-period10
{ "sharpe": 0.31511223398573307, "totalReturn": 0.05549492482320617,
  "maxDrawdown": 0.2439264148293778, "trades": 18, "hitRate": 0.8888888888888888,
  "profitFactor": 11227461011294.242, ... }
```

The rule's own measured row — the one in `state/business-candidates.json` and the one the desk
sweeps with — is:

| | Sharpe | Sortino | Total return | Max drawdown | Trades | Hit rate | Profit factor | Turnover |
|---|---|---|---|---|---|---|---|---|
| buy-and-hold EEM (what the command printed) | 0.3151 | 0.4326 | 5.55% | 24.39% | 18 | 0.8889 | 1.12e13 | 100.2% |
| the rule `EEM-mean_reversion-entry1-period10` | 1.1392 | 1.6381 | 23.93% | 8.76% | 121 | 0.4298 | 3.1928 | 111.07% |

The command was not measuring the rule at all. It was measuring EEM itself.

## 2. Why

`strategy.js` stores a rule's type as a field of the record (`type`), beside `params`. The CLI
built its measurement spec out of `params` alone and read the type out of `params.type` — a field
no record in the registry has — so every rule fell back to `buy_and_hold`:

```js
const spec = s.params || {};
const ev = evaluate(bars, { type: spec.type || 'buy_hold', params: spec });
```

The fallback was silent. The command printed a complete metrics block with no indication that
the rule had been dropped.

## 3. Why it matters

This is the command an agent or the owner reaches for to re-measure a rule by hand, and it is the
one that answers the question the promotion ladder asks — *does this rule still clear the
criteria?* It answered a different question, with numbers that read like a rule's results:

- the fallback Sharpe 0.3151 is below the 1.0 floor, so the command would report the rule as
  failing a rule that clears it;
- the fallback max drawdown 24.39% sits just under the 25% ceiling, where the rule's own 8.76%
  is nowhere near it — a failure verdict on one instrument's drawdown, attributed to a rule;
- the fallback hit rate 0.8889 and profit factor 1.12e13 are the numbers of an asset that rose
  over the sample, not of a rule that wins fewer than half its round trips.

Nothing reached the book: the desk's own sweep (`business-desk.js`) builds its spec from the
candidate row and was never wrong, and the risk engine does not read this command. The exposure
is to the *judgement* made on the command's output, which is exactly the judgement that decides
whether a rule may trade.

## 4. The fix

The spec is now built from the record's own `type` and `params`:

```js
const spec = { type: s.type || 'buy_hold', params: s.params || {} };
const ev = evaluate(bars, spec);
```

## 5. Verification

`node strategy.js evaluate EEM-mean_reversion-entry1-period10` now returns exactly the measured
row — sharpe 1.139226449439027, sortino 1.638055562299286, total return 0.2393469030140012, max
drawdown 0.08760477660759307, 121 trades, hit rate 0.4297520661157025, profit factor
3.19275510362516, turnover 111.06847662872792%, out-of-sample sharpe 1.0737355291638264 with 36
out-of-sample trades — identical to `state/business-candidates.json` and to the thesis's quoted
numbers. `strategy.evaluateCriteria` on that measurement returns `ok: true` with all five checks
clear.

No other command in the office read a rule's type out of its params; the same grep over the
other CLIs and tools returns nothing.

Checks run after the change: `tools/business_test.js` 253 passed / 0 failed,
`tools/sop-consistency-check.js` 343 passed / 0 failed.

## 6. Standing note

The office's measured row was never in doubt — the desk's sweep, the candidates file and the
thesis agree with each other. What was wrong was the tool an agent would reach for to check
them. A measurement tool that quietly substitutes a different strategy is a hazard of the same
family as the wrong-book hazard recorded on 2026-12-12: the number is true of *something*, and
the reader cannot tell it is not the thing they asked about.

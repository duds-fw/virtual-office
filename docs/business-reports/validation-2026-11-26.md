# Independent validation — AUDUSD-momentum-lookback30-threshold0 (2026-11-26)

**Scope.** One candidate validated: `AUDUSD-momentum-lookback30-threshold0` (market `fx`,
symbol AUDUSD, type momentum, params lookback 30 / threshold 0). The shortlist records
`passes: false` for it, so this is a research proposal, not a passer. The validation
re-checks all five promotion criteria against the measured record and against the thesis
that argues for the rule. Nothing is promoted, no risk is opened, no order is placed;
simulated book only, live trading and real capital off.

**Sources.** `/home/stocks/state/business-candidates.json` (date 2026-11-26, generatedAt
1795642971863, menuSize 41, evaluated 1148, 40 candidate records); `/home/stocks/state/
business-snapshot.json` (generatedAt 1795651330065 — account, risk and the one registry
entry for this id only); `/home/stocks/virtual-office/docs/business-reports/thesis-2026-11-26.md`;
`virtual-office/strategy.js` (criteria floor lines 35–41, check function 158–167, momentum
rule 336, trade booking 534, split 603, `OUT_OF_SAMPLE = 0.3` line 32);
`virtual-office/business-config.js` line 251 (`oneWayBps: 20`).

**Criteria (shortlist `.criteria`, identical to `PROMOTION_CRITERIA` in strategy.js).**
minSharpe 1 · maxDrawdown 0.25 · minTrades 30 · minOutOfSampleTrades 10 ·
requireOutOfSampleSharpe 0.5.

**Measured sample.** 307 daily bars, 2025-09-15 → 2026-11-25, provider `frankfurter`
(ECB daily reference). Registry split: 214 in-sample bars / 93 out-of-sample bars — the
last 30% held out, matching `OUT_OF_SAMPLE = 0.3`.

## The five criteria, one line each

| Criterion | Floor / ceiling | Measured (shortlist) | Result |
|---|---|---:|:---:|
| `minSharpe` | ≥ 1.0 | 0.8684228192094684 | **FAIL — short by 0.1316** |
| `maxDrawdown` | ≤ 0.25 | 0.0843245793181969 | PASS (16.6 pp headroom) |
| `minTrades` | ≥ 30 | 97 | PASS |
| `minOutOfSampleTrades` | ≥ 10 | 24 | PASS |
| `requireOutOfSampleSharpe` | ≥ 0.5 | 2.243696369488268 | PASS |

Supporting measurements, as recorded: total return 8.21%, Sortino 1.2860, hit rate 81.4%,
profit factor 2.2511, turnover 30.83%; out of sample total return 5.31%, max drawdown
2.57%. The record's own booleans agree with the numbers above — `sharpe: false`,
`outOfSampleSharpe: true`, `trades: true`, `outOfSampleTrades: true`, `drawdown: true`,
`passes: false`.

**One criterion fails: the Sharpe floor, 0.8684 against 1.0.** The check in strategy.js:162
applies `m.sharpe >= minSharpe` to the candidate's top-level `metrics.sharpe` (0.8684, the
full 307-bar figure). The registry's stricter in-sample slice (214 bars, 63 trades) measures
Sharpe 0.4872 — so the rule misses the floor under either reading, and the label "in-sample
Sharpe" in the thesis overstates how close it came. The out-of-sample Sharpe of 2.2437 does
not cancel an unmet in-sample criterion; the criteria are a conjunction and were not
re-weighted.

## Thesis claims compared against the measured record

Every quantitative claim in `thesis-2026-11-26.md` that the state files can support was
checked and matches:

- Top level — Sharpe 0.8684, Sortino 1.2860, return 8.21%, max drawdown 8.43%, 97 trades,
  hit rate 81.4%, profit factor 2.25, turnover 30.8%; out of sample Sharpe 2.2437, return
  5.31%, max drawdown 2.57%, 24 trades: **all match** the candidate record exactly.
- Window — "307 daily bars, 2025-09-15 to 2026-11-25": **matches** `bars` / `from` / `to`.
- Population — "1148 evaluated, 40 candidates, six passing all five checks": **matches**
  (evaluated 1148; 40 records, of which 6 carry `passes: true`).
- The cited gates: `strategy.js:162` is the Sharpe comparison against
  `PROMOTION_CRITERIA.minSharpe = 1.0`; `strategy.js:336` is the momentum rule as
  described (long above threshold, short below, flat on an unchanged close);
  `business-config.js:251` is the 20 bps one-way charge; `strategy.js:603` is the fixed
  last-30% hold-out. **All citations check out.**
- Near-misses quoted in the thesis, re-read from the shortlist: EURUSD-momentum-lookback30-
  threshold0 −0.6051 with OOS 2.6447 and −4.16% return; COMP-mean_reversion-entry2-period30
  0.8157; QQQ-mean_reversion-entry2-period30 0.6073; AUDUSD-momentum-lookback10-threshold0
  −2.1610 with 26.47% drawdown; AUDUSD-momentum-lookback10-threshold0-02 0.0487 on 5
  out-of-sample trades; CL-mean_reversion-entry1-period10 on 9 out-of-sample trades against
  the floor of 10. **All match.**
- Count of one-check failures: the shortlist holds ten — nine failing only the Sharpe floor
  (EURUSD-lookback30, EURUSD-lookback40-threshold0-02, COMP, QQQ, AAPL-mean_reversion-entry1-5,
  AMZN-mean_reversion-entry1-5, AUDUSD-momentum-lookback30, CL-mean_reversion-entry1-period5,
  NVDA-mean_reversion-entry1-5-period5) and CL-mean_reversion-entry1-period10 failing only
  the out-of-sample trade count. The thesis's "seven tradable + three on CL/NVDA" split is
  **consistent** with the file.
- Price-level claims (last close 0.65699, −6.58% over twenty sessions, 1.85% largest move,
  six missing sessions) are **not reproducible** from the two state files read here — the
  shortlist carries no bar-level series. They are neither confirmed nor contradicted here and
  bear on none of the five criteria.

## Weakest evidence, stated plainly

The held-out Sharpe (2.2437) is nearly three times the in-sample figure and rests on 24
trades drawn from a different slice of the window; the thesis itself reads that gap as two
halves not measuring the same regime. An 81.4% hit rate carrying a 2.25 profit factor means
many small gains and a few large ones — fragile in a 307-bar window. The registry's
out-of-sample `profitFactor` of 0.1106 cannot be reconciled by inspection with its own
out-of-sample hit rate of 0.875 (21 wins / 3 losses); no criterion uses profit factor, so
this does not move the verdict, but that figure should not be quoted as evidence of held-out
edge. The rule is never flat, so it is exposed in both directions to a reversal regime.

## Registry state

Snapshot entry for this id: `status: "research"`, `validation: null`, `promotedAt: null`,
`promotedBy: null` — not promoted, not armed, no risk opened. Account and risk context read
for completeness only: NAV 933,396.19 IDR, account drawdown 6.66% against the 25% risk
limit, kill switch off, 0 trades today. Nothing here bears on the criteria.

## Verdict

**FAIL.** The candidate does not clear the promotion criteria: `minSharpe` is missed at
0.8684228192094684 against the floor of 1.0 (short by 0.1316), while `maxDrawdown`
(0.0843245793181969 ≤ 0.25), `minTrades` (97 ≥ 30), `minOutOfSampleTrades` (24 ≥ 10) and
`requireOutOfSampleSharpe` (2.243696369488268 ≥ 0.5) are cleared. A "fail" here is a
legitimate outcome, not a defect in the measurement: the rule stays research-only, and the
strong hold-out figure does not substitute for an unmet in-sample criterion. A pass would
in any case have been necessary but not sufficient — the office re-measures the rule at the
moment of promotion and refuses anything that does not clear the criteria.

Read-only validation: no state changed, no strategy promoted, no order placed; simulated
book only, live trading and real capital off.

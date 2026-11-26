# Standing Thesis Refresh — 2026-11-26 16:23 (office local clock, UTC+8)

Source: `business-candidates.json` (date 2026-11-26, menuSize 41, 1,148 evaluations, 40 measured candidates) and `business-market.json` (integrity verdicts). Simulated capital only: live trading OFF, real capital OFF, external publishing OFF. This office is not a licensed broker, investment adviser or fund manager.

## 1. The promotion criteria this lane answers to

`minSharpe 1 · maxDrawdown 0.25 · minTrades 30 · minOutOfSampleTrades 10 · requireOutOfSampleSharpe 0.5`

A strategy is promoted only after independent validation, and only into simulated trading.

## 2. The strongest candidate now — one paragraph

**`CL-mean_reversion-entry1-5-period10` is the strongest candidate on the menu and it cannot be taken forward: it fails two of the five criteria on its own measurement, and the instrument under it is not tradable.** It is the top of the 40 measured candidates by in-sample Sharpe — 2.3504 against a floor of 1 — with an out-of-sample Sharpe of 2.5456 against a floor of 0.5, an out-of-sample max drawdown of 1.85%, a total return of 9.57%, a hit rate of 72.7% and a profit factor of 16.24. On numbers alone it is the best thing the research lane has produced. The numbers do not survive the criteria: the rule traded 22 times against a floor of 30, and its held-out slice is 5 trades against a floor of 10. That is a thin-sample artefact, not a weak rule — a 2.55 out-of-sample Sharpe measured on 5 trades is not evidence of anything, and the out-of-sample Sharpe is the number a rule has to earn its promotion on. The second disqualification is harder and is not a measurement problem at all: `CL` carries a data-integrity verdict of `tradable: false`, with 51 missing sessions (30.5% of expected sessions missing, longest hole 3 sessions) on a series that runs only 2026-06-12 → 2026-11-25. Even if every trade-count floor were met, the rule would sit on a series the office itself has declared unfit to trade, and no order could be sized on it. So the strongest candidate is refused on measurement and unshippable on data, and it stays refused.

## 3. The fact that would change the call

**Repair the CL series, and extend the sample on `COMP-mean_reversion-entry2-5-period20`.**

For CL, the fact is data: 51 missing sessions and a 30.5% gap. The rule's own measurement cannot be trusted at any trade count until the series is whole — and it still needs 30 trades and 10 held-out trades, which a 116-bar history cannot supply for this parameter set. CL is not a thesis question; it is a data question and it belongs to the data-integrity lane.

For the candidate that can actually move, the fact is trade count on an otherwise excellent rule: **`COMP-mean_reversion-entry2-5-period20`** — in-sample Sharpe 1.0786, out-of-sample Sharpe 2.0002, out-of-sample max drawdown 0.65%, total return 7.88%, hit rate 63.6% — fails only on the floors: 11 trades against 30, and 5 held-out trades against 10. It passes Sharpe, out-of-sample Sharpe and drawdown outright. `COMP` is a tradable instrument (`tradable: true`, indices family, 302 bars from 2025-09-15 → 2026-11-24, no integrity reasons on record) and the indices family currently carries 0.00% of NAV, so this is the one candidate that would both clear the criteria and open a family the book does not hold. **The fact that would change the call: a COMP history long enough to produce 30 trades and 10 held-out trades on this rule — a longer series, or a wider entry band measured on the existing one.** If that fact arrives, the rule goes to independent validation, not straight to the book. If it does not, the strongest candidate stays refused and the book stays as it is.

## 4. Refused this tick — reported, not hidden

Six promotion decisions were refused by the desk on 2026-11-26:

| Candidate | Refusal reason |
| --- | --- |
| CL-mean_reversion-entry1-period10 | 9 out-of-sample trades is below 10 |
| JPM-mean_reversion-entry1-5-period10 | sharpe 0.55 is below 1 |
| XLE-trend-fast10-slow20 | out-of-sample sharpe -1.14 is below 0.5 |
| XOM-trend-fast10-slow30 | out-of-sample sharpe 0.31 is below 0.5 |
| XOM-trend-fast10-slow40 | out-of-sample sharpe 0.02 is below 0.5; 24 trades is below 30 |
| XOM-trend-fast15-slow20 | out-of-sample sharpe -0.36 is below 0.5 |

Two strategies lost their standing on that evidence and were demoted: `XOM-trend-fast10-slow30` and `CL-mean_reversion-entry1-period10`.

## 5. Where the call sits

Promoted and live in simulation: 5 (`GLD-momentum-lookback30-threshold0`, `GLD-momentum-lookback30-threshold0-02`, `AAPL-trend-fast10-slow20`, `IWM-mean_reversion-entry1-5-period10`, `XMRUSD-mean_reversion-entry2-period30`). Validated 0. Research 12. Retired 0. No strategy was promoted this tick and none was demoted for anything other than the measurements above. The five promoted rules all skipped this tick — three "already at target", two "no entry signal" — so the book did not move, and that is the correct outcome: no order opens risk without a promoted strategy behind it, and no rule fired.

# Independent Validation — 2026-11-17

Candidate validated: **CL-mean_reversion-entry1-period10**
Selection: all four `passes: true` entries (AAPL-trend-fast10-slow20, JPM-mean_reversion-
entry1-5-period10, IWM-mean_reversion-entry1-5-period10, XOM-trend-fast30-slow40) are
already `status: "promoted"` in the snapshot, so none is eligible; this one is the only
unpromoted strategy the desk still holds (`research`, `validation: null`).

## Evidence checked
- `/home/stocks/state/business-candidates.json` — measured entry for
  `CL-mean_reversion-entry1-period10` (futures, alphavantage, 109 bars,
  2026-06-12 → 2026-11-16) and the criteria block (minSharpe 1, maxDrawdown 0.25,
  minTrades 30, minOutOfSampleTrades 10, requireOutOfSampleSharpe 0.5).
- `/home/stocks/state/business-snapshot.json` — the live record agrees on every
  headline metric; `validation: null`, `promotedAt: null`.

## Measured metrics (from business-candidates.json, not the thesis)
- Sharpe (full period, 109 bars): 0.8159741006736888
- Out-of-sample sharpe: 2.361356774440333
- Trades (total): 44
- Out-of-sample trades: 10

## Per-criterion verdicts
| Criterion | Threshold | Measured | Verdict |
|---|---|---|---|
| Sharpe | ≥ 1.0 | 0.8159741006736888 | FAIL |
| Out-of-sample sharpe | ≥ 0.5 | 2.361356774440333 | PASS |
| Trade count | ≥ 30 | 44 | PASS |
| Out-of-sample trades | ≥ 10 | 10 | PASS |
| Max drawdown | ≤ 0.25 | 0.09174519278688725 | PASS |

## Independent observation
The two sharpe rows cannot both be trusted: the out-of-sample block is 33 bars and
exactly 10 trades, with profit factor 11.44 against 2.73 for the full period — a 4x
jump on 10 trades, so its 2.36 is indistinguishable from noise. Only the 0.816 is
measured on all 109 bars, and turnover 49% lets cost eat whatever edge survives.

## Verdict
**FAIL** — the sharpe floor (1.0) is unmet at 0.8159741006736888, and the counter-
evidence is a 10-trade, 33-bar out-of-sample window with a degenerate profit factor.

# Independent Validation — 2026-11-16

Validator: quality_assurance (independent subagent delegate)
Candidate validated: **IWM-mean_reversion-entry1-5-period10**
(thesis: `standing-thesis-2026-11-16-0159.md` — the thesis's candidate id)

## Evidence checked
- `/home/stocks/state/business-candidates.json` — measured entry for
  `IWM-mean_reversion-entry1-5-period10` (etfs, nasdaq, 295 bars,
  2025-09-15 → 2026-11-13) and the office criteria block
  (minSharpe 1, maxDrawdown 0.25, minTrades 30, minOutOfSampleTrades 10,
  requireOutOfSampleSharpe 0.5).
- `/home/stocks/state/business-snapshot.json` — live strategy record,
  re-measured on 295 bars (2025-09-15 → 2026-11-13); desk re-measurement
  agrees with the candidate record. Account slice clean (leverage 0.30,
  drawdownPct 0.062, open positions AAPL/XOM).

## Measured metrics (from business-candidates.json, not the thesis)
- In-sample sharpe: 1.65
- Out-of-sample sharpe: 1.33
- Trades (total): 67
- Out-of-sample trades: 21
- Max drawdown: 0.04

## Per-criterion verdicts

| Criterion | Threshold | Measured | Verdict |
|---|---|---|---|
| Out-of-sample sharpe | ≥ 0.5 | 1.33 | PASS |
| In-sample sharpe | ≥ 1.0 | 1.65 | PASS |
| Trade count | ≥ 30 | 67 | PASS |
| Out-of-sample trades | ≥ 10 | 21 | PASS |
| Max drawdown | ≤ 0.25 | 0.04 | PASS |

## Caveats (recorded, not disqualifying)
- Turnover 109% raises transaction-cost sensitivity in live trading.
- Out-of-sample sample small (21 trades); the 1.33 OOS sharpe rests on a modest sample.

## Verdict
**PASS** — all five promotion criteria cleared by the measured metrics.

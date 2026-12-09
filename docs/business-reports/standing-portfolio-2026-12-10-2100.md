# Standing Portfolio Patrol — 2026-12-10 21:00

## Scope
Standing portfolio patrol (task_yvh6dp). Sources: `state/business-snapshot.json` (2026-12-10), `state/business-candidates.json` (2026-12-10, generatedAt 1796835738852).

## Book Snapshot
- NAV: 910,745.92 IDR | Cash: 912,303.23 IDR | Gross: 274,863.08 IDR | Net: -1,557.31 IDR
- Realised PnL: -80,532.42 IDR | Fees paid: 9,712.17 IDR | Drawdown: 8.93%

## Open Positions
1. GLD (etfs, sell) 0.021799u, value 138,210.20 IDR, uPnL +990.51 IDR — backed by `GLD-momentum-lookback30-threshold0` (promoted).
2. AAPL (equities, buy) 0.020979u, value 136,652.88 IDR, uPnL 0.00 IDR — backed by `AAPL-trend-fast10-slow20` (promoted).

Exposure by family: equities 15.0% NAV (AAPL), etfs 15.2% NAV (GLD short). No other families.

## Strategy State
- Promoted (4): GLD-momentum-lookback30-threshold0, IWM-mean_reversion-entry1-5-period10, AAPL-trend-fast10-slow20, XMRUSD-mean_reversion-entry2-period30
- Validated: 0 | Research: 18 | Retired: 0

## Candidate Signal
- Evaluated: 1,148 | Passing criteria: 4/1,148 (menu 41).
- Passing: AAPL-trend-fast10-slow20, XMRUSD-mean_reversion-entry2-period30, IWM-mean_reversion-entry1-5-period10, GLD-momentum-lookback30-threshold0. (All four already promoted — no new promote candidate.)

## Concentration / Drift
- No concentration breach (each ~15% < 20% single-name limit; gross 30.2% < 100%). IWM and XMRUSD promoted but flat (no position) — consistent with no current signal / recent orphan exit for XMR. No action.

## Recommendation
Hold. Book within limits; promoted set matches passing candidates; no promotion or rebalance needed this tick.

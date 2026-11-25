# Standing compliance patrol — 2026-11-26 03:32

Sources: `state/business-snapshot.json` (date 2026-11-26, generatedAt 1795637529880). Read-only tick: no board, broker or HTTP call made.

**Verdict: CLEAR** — 2 open positions, each 15.1% of NAV, both backed by promoted strategies; every hard limit within.

| Limit | Current | Status |
|---|---|---|
| One instrument ≤ 20% NAV | 15.07% (AAPL 140,646; GLD 140,661) | within |
| Book ≤ 100% NAV | 30.14% gross (281,307 of 933,396) | within |
| Leverage ≤ 2x | 0.30x | within |
| Drawdown ≤ 25% | 6.66% (NAV 933,396 vs 1,000,000 peak) | within |
| Day loss ≤ 5% | 0 realised (0 trades today); no day-P&L field in snapshot | within on realised only; mark-to-market unverified |
| Positions ≤ 6 | 2 | within |
| Trades/day ≤ 20 | 0 | within |
| Kill switch | disengaged (`risk.killSwitch` false) | not triggered |

Open positions vs promoted strategies:
- AAPL long 0.02179094 units — `AAPL-trend-fast10-slow20`, status promoted.
- GLD short 0.02370977 units — `GLD-momentum-lookback30-threshold0`, status promoted.

Orders and refusals:
- No order today; latest fill 2026-11-24 (GLD sell, 5,070 IDR, above 5,000 minimum).
- `CL-mean_reversion-entry1-period10` refused before sizing: "data integrity: 30.7% of expected sessions missing" — no order resulted.
- `refusals` is empty and `refusalCount` is 0 despite that refused decision; the counters disagree with the decision log.

Notes: realised PnL -63,738 IDR, fees 6,920 IDR. AAPL fill carries no strategyId/backingStrategy stamp. `XLE-trend-fast10-slow20` records validation.result "pass" alongside refused failures — record inconsistency to check.

All figures are simulated capital (paper book). No order was placed, routed or amended by this patrol.

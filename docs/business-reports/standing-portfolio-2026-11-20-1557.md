# Standing Portfolio Patrol — 2026-11-20 15:57

**Verdict: WITHIN LIMITS — no breaches, no action required.**

Source: `business-snapshot.json` generatedAt `1795161430833` (2026-11-20T07:57:10Z / 15:57 local UTC+8); `business-market.json` generatedAt `1795161430802` (2026-11-20). All figures below trace to `business-snapshot.json`.

## Account reconciliation

| Metric | Value | Source field |
| --- | --- | --- |
| NAV | 931,748.83 IDR | `account.nav` |
| Cash | 792,789.66 IDR | `account.cash` |
| Gross | 418,651.63 IDR | `account.gross` |
| Net | 138,959.16 IDR | `account.net` |
| Leverage | 0.4493x | `account.leverage` |
| Drawdown | 6.83% | `account.drawdownPct` |
| Realized P&L | -59,725.28 IDR | `account.realizedPnl` |
| Fees paid | 6,637.67 IDR | `account.feesPaid` |

Open positions: 3 (`account.openPositions`).

## Open positions

| Symbol | Side | valueIdr | % of NAV | unrealisedPnlIdr |
| --- | --- | --- | --- | --- |
| AAPL | buy | 138,959.16 | 14.91% | -1,888.22 |
| GLD | sell | 139,846.23 | 15.01% | 0 |
| IWM | buy | 139,846.23 | 15.01% | 0 |

`% of NAV` = position `valueIdr` / `account.nav` (931,748.8267951786), computed from source.

## Sizing discipline

- All three positions are sized from NAV. The largest is 15.01% of NAV (GLD, IWM); AAPL is 14.91%. None sits at the 20% single-instrument cap (`maxPositionPct` 0.2).
- Largest single order: `ord_mw0eheuq001`, notional 152,374.02 IDR / NAV 931,748.83 = 16.35%, below the 20% order cap. No `orderPctOfNav` field exists; this is computed from source.
- All 26 orders have status `filled` with 26 matching fills; 0 unsettled.

## Hard limits — UNCHANGED

Restated from `risk.limits` (no limit loosened): max position 20% of NAV; max gross exposure 100% of NAV; max leverage 2x; max drawdown 25%; max daily loss 5%; max open positions 6; max daily trades 20; min notional 5,000 IDR; max order notional 20% of NAV. Kill switch `false`.

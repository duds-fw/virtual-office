# STANDING PORTFOLIO REPORT — 2026-11-13 04:17

Source: `/home/stocks/state/business-snapshot.json` (capital, account, positions, orders, fills, risk, strategies, decisions) and `/home/stocks/state/business-market.json` (28 instruments). Every figure below is read from those files; none is estimated.

## CAPITAL

| Metric | Value |
| --- | --- |
| NAV | 938,406.05 IDR |
| Capital base | 1,000,000 IDR |
| Cash | 803,950.41 IDR (85.67% of NAV) |
| Gross exposure | 417,257.59 IDR (44.46% of NAV) |
| Net exposure | 134,455.64 IDR (14.33% of NAV) |
| Leverage | 0.44x (gross / NAV) |
| Realised P&L | -36,895.63 IDR (-3.69% of the 1,000,000 IDR capital) |
| Fees paid | 4,407.20 IDR (0.44% of the 1,000,000 IDR capital) |
| Drawdown from peak | 6.16% (peak NAV 1,000,000.00 IDR; limit 25%) |

## EXPOSURE

| Symbol | Market | Side | Value IDR | % NAV | Unrealised P&L IDR |
| --- | --- | --- | --- | --- | --- |
| NVDA | equities | buy (long) | 135,009.24 | 14.39% | -22,760.52 |
| GLD | etfs | sell (short) | 141,400.98 | 15.07% | +2,469.39 |
| AAPL | equities | buy (long) | 140,847.38 | 15.01% | 0.00 |

Book unrealised total: **-20,291.12 IDR**.

By family: equities long 275,856.61 IDR (29.40% of NAV; unrealised -22,760.52), etfs short 141,400.98 IDR (15.07% of NAV; unrealised +2,469.39). Net long 134,455.64 IDR.

All three held instruments (NVDA, AAPL, GLD) are `tradable: true` in the market file; no held name is blocked.

## LIMITS

| Limit | Cap | Current | Status |
| --- | --- | --- | --- |
| maxPosition | 20% of NAV (187,681.21 IDR) | 15.07% (GLD, largest) | within |
| maxGross | 100% of NAV | 44.46% | within |
| maxLeverage | 2.0x | 0.44x | within |
| maxDrawdown | 25% | 6.16% | within |
| maxOpenPositions | 6 | 3 | within |

**No limit is breached.** Kill switch is `false` and tradesToday is 0 (limit 20). Today's three strategy decisions were all `skipped` — IWM and JPM below the notional floor, AAPL already at target — so no new order was sent.

## VERDICT

Within every hard limit and holding 85.67% cash, the book is small and defensively positioned; the only material loss is the NVDA long at -22,760.52 IDR unrealised (-2.43% of NAV).

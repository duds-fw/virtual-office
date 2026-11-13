# Standing reconciliation — settlement & cash integrity patrol
Date: 2026-11-13 (file timestamp 0049 UTC, derived from snapshot generatedAt 1794530953496 = 00:49:13 UTC, the newest clock reading in state/; no shell available)
Scope: state/business-snapshot.json — account, positions, orders, fills.

**Verdict: CLEAR — all three integrity checks pass.**

1. Cash vs NAV: cash 797,005.8468 + net market value 140,847.3795 = 937,853.2263 vs reported NAV 937,853.2263 — agrees to 1e-10 (float dust). Gross = net = 140,847.3795 (single long, no shorts outstanding — the morning's gross-counts-shorts caveat no longer applies); leverage 0.15018 = gross/NAV.
2. Orders vs fills: 20 orders / 20 fills, exact 1:1 match by orderId; every order status "filled"; side, units and price match order-vs-fill in all 20 pairs (up from 18/18 this morning; the +2 are the orphan exits — NVDA sell 0.0427576903, GLD buy 0.0213050669, both ~00:42 UTC).
3. Positions = bought − sold: AAPL net 0.0217909399 units (= buy 0.0228038305 − sell 0.0228038305 + buy 0.0217909399) matches the open position; NVDA, GLD, XOM, XLE, IWM all net to 0 (residual ≤ 2e-17, float dust). openPositions = 1 (AAPL) as expected.

Figures for the record: realizedPnl −57,186.75 IDR, feesPaid 4,960.02 IDR, drawdown 6.21%, capital 1,000,000 IDR (simulated).

Simulated-trading research office; not a licensed broker. Facts only.

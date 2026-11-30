# Compliance Report — 2026-11-30 (simulated trading desk)

**Simulated-only research.** This office is a research simulation on historical/synthetic market data. It is **not a licensed broker, dealer or investment adviser**, holds no client funds, executes no real orders, and the balances, fills and P&L below are paper values in IDR. Nothing here is a recommendation to trade.

## Orders placed today (2026-11-30)

**None.** The snapshot dated 2026-11-30 (generated 08:32 UTC) records 0 orders with `createdAt` on that date; the most recent order is `ord_mx1fabgw005` (2026-11-29, XMRUSD sell, filled). The order book in state holds **30 filled market orders** dated 2026-11-01..2026-11-29, all `status: filled`. Each carries a `riskApproval` with measured post-trade metrics (post-gross exposure, leverage, open positions) and empty `warnings`.

## Orders with explicit promoted-strategy backing

Only 4 of 30 orders record a `backingStrategy` in `riskApproval`:

- `ord_mx1fabgw005` — XMRUSD sell (reduce), strategy `XMRUSD-mean_reversion-entry2-period30`, promoted 2026-11-13 (out-of-sample Sharpe 1.62).
- `ord_mwzyf3aa003` — XMRUSD buy (open), same promoted strategy.
- `ord_mwu2xtwj001` — GLD sell (open short), `GLD-momentum-lookback30-threshold0`, promoted 2026-11-30 (re-measured).
- `ord_mwn41qbt001` — IWM sell (reduce), `IWM-mean_reversion-entry1-5-period10`, promoted 2026-11-30.

All four backing strategies are currently `status: promoted`.

## Refused orders

`refusals: []`, `refusalCount: 0` — no order was refused by the risk layer. Eleven strategies carry a `validation.refused` record (OOS Sharpe below 0.5, trade count below floor, or in-sample Sharpe below 1); none produced an order because the desk acts only on promoted strategies.

## Promoted-strategy confirmation

No order opened risk without a promoted strategy **except two gaps**: `ord_mw1i3kdg001` and `ord_mvy7m2mj003` (XOM buys, "target weight 1.00") reference `XOM-trend-fast10-slow30`, whose `promotedAt` is null — it was never promoted, yet it drove live risk. All other opening orders reference strategies that were promoted at order time (some later demoted, e.g. NVDA/XLE entries in early November, which were promoted then demoted by desk re-measurement).

## Gaps found

1. `riskApproval.backingStrategy` present for only 4/30 orders — audit trail incomplete.
2. Two XOM opening orders backed by never-promoted `XOM-trend-fast10-slow30`.
3. `XOM-trend-fast10-slow30` has `validation.result: pass` but `promotedAt: null` (inconsistent).
4. Strategy refusals are not linked to the order layer (no refused-order records).
5. `risk.tradesToday = 0` despite 30 historical orders (counter not persisted).
6. Orphan exits close demoted-strategy positions with no promoted-strategy reference.

## Conclusion

The desk's risk limits (max 20% position, 100% gross, 2x leverage, 25% drawdown, 6 open positions, 20 daily trades) were not breached by any recorded order; the only promoted-strategy violations are the two XOM entries above, flagged for remediation. All activity remains simulated paper research.
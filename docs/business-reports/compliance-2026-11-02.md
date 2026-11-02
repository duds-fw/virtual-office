# Broker-Dealer Compliance — 2026-11-02

Orders (4, all market, desk source, filled; total notional IDR 600,000):
- XLE buy 0.11804 ETF @ IDR 1,270,722.96 (IDR 150,000)
- XOM buy 0.04414 equity @ IDR 3,398,213 (IDR 150,000)
- GLD sell 0.02323 ETF @ IDR 6,456,695.44 (IDR 150,000)
- NVDA buy 0.04039 equity @ IDR 3,713,806.72 (IDR 150,000)

Risk approvals: all 4 riskApproval.warnings arrays empty; measured order size 15% of NAV, post-gross exposure up to 60.05% leverage, open positions <=4 of 6 limit, trades today 4 of 20, drawdown 0.12% vs 25% limit; kill switch false.

Refusals: none recorded; no order was rejected or blocked in the snapshot.

Gaps:
1. decisions list shows each traded strategy as "skipped / already at target" while matching orders filled; reconcile signal decisions with execution.
2. riskApproval.measured.reduceOnly is null for all four approvals, so new-entry vs exit intent is not auditable.
3. all four positions report unrealisedPnlIdr 0, leaving mark-to-market evidence stale.
4. account shows realizedPnl 0 but feesPaid IDR 1,200; NAV IDR 998,800 on capital IDR 1,000,000.

File: /home/stocks/virtual-office/docs/business-reports/compliance-2026-11-02.md
Verdict: orders within recorded risk limits; no refusals found; reconcile decision/execution and reduceOnly gaps.

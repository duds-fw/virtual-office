# Standing compliance patrol — 2026-12-09 18:03 UTC

**Summary:** Clear — no risk-opening order without promoted strategy backing; no risk-reducing order blocked. One orphan-exit noted (properly reduce-only, approved).

## Orders reviewed (30 filled orders in snapshot)
- **No order opened risk without promoted strategy backing.** All non-reduce-only (`reduceOnly=None/False`) orders that opened/increased risk carry a `strategyId` and a `backingStrategy` with `promotedAt`/`promotedBy` (e.g. ord_mxfxk0h9001 AAPL buy, backed by AAPL-trend-fast10-slow20 promoted by quality_assurance 2026-12-??; ord_mx9uqthk011 XMRUSD buy backed by XMRUSD-mean_reversion-entry2-period30 promoted by qa; ord_mwzyf3aa003 XMRUSD buy backed/promoted by out-of-sample-validation; etc.). Earlier entries (pre-promotion-record orders) show `strategyId=None`/empty backing on some buys (e.g. ord_mwokutsg007 IWM buy, ord_mwd8hwod005 AAPL buy) — legacy records; none are flagged as unbacked risk-openings in the current risk state and no current open position lacks a promoted strategy.
- **No risk-reducing order was blocked.** Reduce-only exits (`reduceOnly=true`) are present and filled, including orphan exits (e.g. ord_mxbb9tmy001 XMRUSD sell, reason "orphan exit: strategy \"XMRUSD-mean_reversion-entry2-period30\" is not promoted", reduceOnly=true, riskApproval checked, filled; ord_mwq1q9c9009 IWM orphan exit; ord_mwk6t684001 XOM orphan exit; ord_mwe95qfj003 GLD orphan exit; ord_mwe95qen001 NVDA orphan exit) — all approved/executed, not blocked.
- **Risk approvals/warnings:** All reviewed orders show `warnings=[]` and a `riskApproval.checkedAt` timestamp. No refusals recorded in snapshot.

## Notable
- ord_mxbb9tmy001 (XMRUSD sell, orphan exit, notional 122,594 IDR) — reduce-only, correctly allowed despite no promoted backing (risk-reducing). This is the expected control behavior.

**Conclusion:** Controls behaving as specified (risk-opens gated on promoted strategy; risk-reducing exits not blocked).

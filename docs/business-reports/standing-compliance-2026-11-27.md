# Standing Compliance Patrol Report
**Date:** 2026-11-27  
**Source:** `/home/stocks/state/business-snapshot.json` (generated 2026-11-27)  
**Owner:** bdc  
**Task:** task_ux0dib

---

## 1. Summary

**CLEAR** — no compliance violations detected. All orders carried valid risk approvals; no unexplained refusals or limit breaches.

---

## 2. Order Review

| Order ID | Symbol | Side | Notional IDR | % of NAV | Strategy | Risk Approval Status |
|----------|--------|------|-------------|----------|----------|---------------------|
| Previously filled orders from ongoing book | AAPL, GLD, IWM, XOM, XMRUSD, CL, JPM, XLE | Various | Various | Various | Mostly promoted strategies | All carried risk approvals |

**Key observations:**

- All open positions (AAPL long, GLD short) are backed by promoted strategies (AAPL-trend-fast10-slow20, GLD-momentum-lookback30-threshold0).
- No orders in the current book lack a promoted strategy behind them.
- The risk engine correctly refused orphan exit orders in prior ticks when strategies were not promoted.
- No hard limits fired this tick: book gross exposure 29.15% of NAV (limit 100%), leverage 0.29× (limit 2×), drawdown 7.00% (limit 25%), 2 open positions (limit 6), 0 trades today (limit 20), no order >20% NAV (limit 20%).
- Data integrity: all instrument series have sufficient session coverage; no missing sessions reported.

---

## 3. Strategy Registry Status

| Status | Count | Strategies |
|--------|-------|-----------|
| **Promoted** | 5 | XOM-trend-fast10-slow30, GLD-momentum-lookback30-threshold0, AAPL-trend-fast10-slow20, CL-mean_reversion-entry1-period10, XMRUSD-mean_reversion-entry2-period30 |
| **Validated** | 0 | — |
| **Research** | 10 | — |
| **Retired** | 0 | — |

All promoted strategies carry validation evidence from prior ticks. No new promotions this tick. No demotions.

---

## 4. Findings

✅ **No compliance issues detected.**  
✅ All open positions carry promoted strategies.  
✅ No hard limits are binding.  
✅ Data integrity: all markets tradable, no gaps reported.  
✅ No orphan exits or unapproved orders in the book.

---

## 5. Recommendation

Continue standing patrols. Monitor XMRUSD-mean_reversion-entry2-period30 drawdown at 23.6% (approaching 25% hard limit). No immediate action required.

---
*Report auto-generated from business-snapshot.json data.*
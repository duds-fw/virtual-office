# Standing Compliance Patrol

Date: 2026-12-10 13:38 local

## Orders / refusals worth noting
- **Today’s 3 fills (all compliant):** `ord_mxh12tka001` GLD buy (reduce-only, closed prior long) → `ord_mxh12tlc003` GLD sell (opened short, target -1.00) → `ord_mxh12tmb005` AAPL sell (reduce-only, closed long). Each carries `riskApproval` with no warnings, measured price source=market, and a promoted backing strategy (GLD-momentum-lookback30-threshold0 / AAPL-trend-fast10-slow20, promoted by quality_assurance). Trades today 3/20, within limits.
- **Prior orphan exit (compliant):** `ord_mxbb9tmy001` XMRUSD sell (2026-12-06) reasoned “orphan exit: strategy not promoted”, reduce-only, strategyId null — correct risk-reducing handling.
- No refusals recorded in snapshot; no missing backing strategy on risk-opening orders; no kill-switch event; no limit breach.

**Verdict:** Clear. No order or refusal anomaly requiring escalation.

# Standing Compliance Report — 2026-12-07 02:45

**Refusals:** 0 (`refusals: []`, `refusalCount: 0`). No order refused this cycle.

**Demotions (notable):**
- `XMRUSD-mean_reversion-entry2-period30` demoted by desk-remeasurement (sharpe 0.93 < 1 floor) — orphan exit filled 2026-12-07.
- `GLD-momentum-lookback30-threshold0-02` demoted by QA (OOS sharpe 0.36 < 0.5).

**Live promoted strategies:** GLD-momentum-lookback30-threshold0, IWM-mean_reversion-entry1-5-period10, AAPL-trend-fast10-slow20.

**Orphan exits executed** for XMRUSD, IWM, XOM, GLD, NVDA where strategies were not promoted — 5 reduce-only market orders, all filled; no warnings raised in risk approvals.

**Account:** NAV 910,028.72 IDR vs 1,000,000 capital; drawdown 9.0%; realized PnL −80,532.42; fees 9,438.86; leverage 0.153; 1 open position (GLD short, 139,200.70 IDR). Within all risk limits (max DD 25%, max leverage 2, max positions 6); kill switch false; tradesToday 0.

**Verdict:** Compliant. No limit breaches; losses contained within drawdown ceiling; only standing concern is repeated re-promotion churn on demoted candidates.

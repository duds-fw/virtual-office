# Standing Compliance Patrol — 2026-12-14 01:00

**Orders:** all recorded orders (36) carry empty `warnings` arrays and are `filled`; `risk.killSwitch` is false. No order-level refusal was raised (`refusals: []`, `refusalCount: 0`).

**Strategy gate:** two demotions are on the books — `XMRUSD-mean_reversion-entry2-period30` (desk-remeasurement, sharpe 0.93 < 1) and `GLD-momentum-lookback30-threshold0-02` (quality_assurance, out-of-sample sharpe 0.36 < 0.5). One fresh promotion: `EEM-mean_reversion-entry1-period10` cleared all five criteria. Several candidates remain in `research` after failing promotion (NVDA, XOM 10/40, CL 1.5σ, AUDUSD, COMP, etc.).

**Risk limits:** drawdown 9.1% vs 25% ceiling; leverage 0.76 vs 2.0 cap; gross exposure 75% vs 100% cap; 5 of 6 open-position slots used; realized PnL -83,471 IDR on NAV 908,845 IDR.

No action required; book is within policy.

Sources: /home/stocks/state/business-snapshot.json
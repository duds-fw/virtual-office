# Standing Compliance Patrol — 2026-12-14

**Verdict: clear.** Risk kill-switch is off; account drawdown 9.1% (ceiling 25%), leverage 0.76 (cap 2), 5 of 6 open positions, 0 trades today (cap 20). Top-level `refusals` array is empty (refusalCount 0) and all order risk-approval warnings are empty.

Notable items worth recording:

- **Promotion refusals (strategy-level, 2026-12-13):** `XLE-trend-fast10-slow20`, `XOM-trend-fast10-slow30`, and `XOM-trend-fast15-slow20` each carry a `refused` block — out-of-sample Sharpe below the 0.5 floor (-1.94, -0.07, -0.08). All three remain in `research`.
- **Demotions:** `XMRUSD-mean_reversion-entry2-period30` (desk-remeasurement, Sharpe 0.93 < 1) and `GLD-momentum-lookback30-threshold0-02` (QA, OOS Sharpe 0.36 < 0.5).
- **Orphan exits executed:** filled reduce-only orders for XMRUSD, XOM, GLD, NVDA, and IWM closed positions whose backing strategy was not promoted.
- Only `GLD-momentum-lookback30-threshold0` is currently `promoted`; all other strategies sit in `research`.

No compliance breach detected; patrol complete.

Sources: /home/stocks/state/business-snapshot.json

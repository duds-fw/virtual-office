# Standing Compliance Patrol — 2026-12-14 02:30

Snapshot `business-snapshot.json` (date 2026-12-14): risk kill switch off; account drawdown 9.12% against a 25% limit, leverage 0.76 against a 2.0 limit, 5 open positions against a 6 limit, 0 trades today. No top-level refusals recorded (refusalCount 0) and all 56 risk approvals carry empty warning lists.

Notable items: six research strategies that had passed validation were refused promotion at the gate on 2026-12-13 — XLE-trend-fast10-slow20 (sharpe 0.97 < 1; OOS sharpe -1.94 < 0.5), XOM-trend-fast10-slow30 (OOS sharpe -0.07 < 0.5), XOM-trend-fast15-slow20 (OOS sharpe -0.08 < 0.5), XOM-trend-fast10-slow40 (24 trades < 30), JPM-mean_reversion-entry1-5-period10 (sharpe 0.51 < 1; OOS sharpe 0.45 < 0.5), and CL-mean_reversion-entry1-period10 (7 OOS trades < 10). Two demotions were also logged (XMRUSD-mean_reversion, GLD-momentum-lookback30-threshold0-02). All remain in research status; no promoted strategy was affected.

Sources: /home/stocks/state/business-snapshot.json
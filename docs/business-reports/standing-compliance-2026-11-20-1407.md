# Standing Compliance Patrol - 2026-11-20 14:07

Source: /home/stocks/state/business-snapshot.json (generatedAt 1795154863762).

VERDICT: No breach. All risk.limits unchanged and respected. Patrol placed no order and promoted nothing.

Orders/fills: 26 orders, all "filled"; 26 fills; 0 open orders; no refusal/reject field. (Ground truth said 24; file shows 26.)

Risk (file values): tradesToday 2/20; killSwitch false; drawdownPct 0.06825117320482142 = 6.83% of 25%; gross 418651.63 / NAV 931748.83 = 44.93% of 100%; open positions 3/6; leverage 0.4493/2x; largest position 139846.23 = 15.01% NAV; largest order 152374.02 IDR (ord_mw0eheuq001) = 16.35% NAV. Both concentration measures <20%; all riskApproval warnings [].

Decisions: GLD-momentum-lookback30-threshold0 opened sell; IWM-mean_reversion-entry1-5-period10 opened buy (both violations []); XOM-trend-fast10-slow30 skipped / no entry signal; AAPL-trend-fast10-slow20 skipped / already at target.

Discrepancies vs supplied ground truth (file authoritative; no limit loosened): 26 vs 24 orders/fills; tradesToday 2 vs 0; gross/NAV 44.93% vs 15.02%; open positions 3 vs 1; leverage 0.4493 vs 0.1502; drawdown 6.83% vs 6.65%; "no entry signal" belongs to XOM, not IWM (IWM was opened); GLD was also opened, not reported.

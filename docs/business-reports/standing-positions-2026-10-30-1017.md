# Standing Positions — 2026-10-30 10:17

Account (NAV 1,616,623.36 IDR; cash 417,499.29; gross 1,199,124.07; leverage 0.742x; realized PnL -36,762.22; fees 4,517.73; drawdown 0.0014%; 5 open positions; 20/20 trades today; kill switch off).

| Symbol | Market | Side | Units | Value IDR | Unrealised PnL IDR | Strategy | Verdict |
|---|---|---|---|---|---|---|---|
| JPM | equities | buy | 0.0375000 | 233,758.95 | +173,758.95 | none (legacy harness/office order) | CLOSE — orphan, no promoted strategy covers it; lock in gain |
| XOM | equities | buy | 0.0729220 | 242,496.89 | +1,643.72 | XOM-trend-fast10-slow30 (promoted) | NO CHANGE — at 1.00 target weight |
| XLE | etfs | buy | 0.1945258 | 242,496.89 | +894.84 | XLE-trend-fast10-slow20 (promoted) | NO CHANGE — at 1.00 target weight |
| NVDA | equities | buy | 0.0619605 | 240,185.67 | -1,881.34 | NVDA-mean_reversion-entry1-period30 (promoted) | NO CHANGE — at 1.00 target weight |
| GLD | etfs | sell (short) | 0.0359185 | 240,185.67 | -3,115.80 | GLD-momentum-lookback30-threshold0 (promoted) | NO CHANGE — at -1.00 target weight |

Limits: max position 20% of NAV (14.5%-15.0% each), max gross 100%, max leverage 2x, max open positions 6, max daily trades 20. All within limits. tradesToday=20 exhausts daily trade slots; JPM close (1 slot) cannot run today without capacity override.
Note: only actionable close is JPM (orphan legacy position); four promoted-strategy positions remain at target and unchanged. XLE-trend-fast10-slow30 still research (not promoted). No override orders pending.
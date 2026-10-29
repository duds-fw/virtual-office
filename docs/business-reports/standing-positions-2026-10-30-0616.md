# Standing Positions — 2026-10-30 06:16

Account (NAV 1,600,784.43 IDR; cash 427,604.64; gross 1,173,179.79; leverage 0.733x; realized PnL -36,762.22; fees 4,466.75; drawdown 0%; 5 open positions; 16/20 trades today; kill switch off).

| Symbol | Market | Side | Units | Value IDR | Unrealised PnL IDR | Strategy | Verdict |
|---|---|---|---|---|---|---|---|
| JPM | equities | buy | 0.0375000 | 230,846.996 | +170,846.996 | none (legacy harness/office order) | CLOSE — orphan, no promoted strategy covers it; lock in gain |
| XOM | equities | buy | 0.0713372 | 235,583.198 | 0 | XOM-trend-fast10-slow30 (promoted) | NO CHANGE — at 1.00 target weight (order skipped: already at target) |
| XLE | etfs | buy | 0.1896976 | 235,583.198 | 0 | XLE-trend-fast10-slow20 (promoted) | NO CHANGE — at 1.00 target weight (order skipped: already at target) |
| NVDA | equities | buy | 0.0602879 | 235,583.198 | 0 | NVDA-mean_reversion-entry1-period30 (promoted) | NO CHANGE — at 1.00 target weight (order skipped: already at target) |
| GLD | etfs | sell (short) | 0.0347643 | 235,583.198 | ~0 | GLD-momentum-lookback30-threshold0 (promoted) | NO CHANGE — at -1.00 target weight (order skipped: already at target) |

Limits: max position 20% of NAV (each at 14.7% except JPM 14.4%), max gross 100%, max leverage 2x, max open positions 6, max daily trades 20. All within limits. tradesToday=16 leaves 4 trade slots; JPM close uses 1.

Note: realized PnL -36,762.22 vs +170,846.996 unrealised on JPM — closing JPM realizes the gain. No override orders pending (all four active strategy decisions: skipped, already at target). XLE-trend-fast10-slow30 still research (not promoted).
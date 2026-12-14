# Standing Positions Patrol — 2026-12-14 10:05

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1797213748855). Owner: Execution Trader (task_21vo4f). Simulated trading only.

## Account
NAV 908,844.51 IDR · cash 1,047,469.32 · gross 684,050.38 · net -138,624.81 · leverage 0.76 · drawdown 9.12% · realized PnL -83,470.68 · fees 11,643.90 · 5 open positions.

## Open positions

| Symbol | Market | Side | Units | Avg price (IDR) | Mark (IDR) | Value (IDR) | Unrealised PnL (IDR) | Backing strategy (status) |
|---|---|---|---|---|---|---|---|---|
| GLD | etfs | sell | 0.021998 | 6,468,857.44 | 6,267,468.89 | 137,873.08 | +4,430.19 | GLD-momentum-lookback30-threshold0 (promoted); GLD-momentum-lookback30-threshold0-02 (promoted) |
| IWM | etfs | buy | 0.028162 | 4,855,237.66 | 4,841,430.75 | 136,345.20 | -388.83 | IWM-mean_reversion-entry1-5-period10 (promoted) |
| MXNUSD | fx | sell | 148.0506 | 923.27 | 923.72 | 136,758.05 | -66.93 | MXNUSD-momentum-lookback30-threshold0 (promoted) |
| CAT | equities | sell | 0.014025 | 9,746,136.40 | 9,747,230.00 | 136,706.46 | -15.34 | CAT-momentum-lookback40-threshold0 (promoted) |
| EEM | etfs | buy | 0.129405 | 1,053,804.30 | 1,053,804.30 | 136,367.59 | 0.00 | EEM-mean_reversion-entry1-period10 (promoted 2026-12-13) |

Unrealised PnL total: +3,959.09 IDR.

## Close triggers (none fired)
- GLD short: momentum signal reversal (target weight flips to +1) or demotion of either GLD strategy; desk reports "already at target" — hold.
- IWM long: mean-reversion exit on z-score cross-back, or strategy demotion — hold.
- MXNUSD short: momentum reversal or demotion — hold.
- CAT short: momentum reversal or demotion — hold.
- EEM long: mean-reversion exit or demotion (newly promoted, first cycle) — hold.

Risk limits: drawdown 9.12% vs 25% ceiling; leverage 0.76 vs 2.0; 5 of 6 position slots; 0 trades today. No limit breached.

## Orphan positions
None among the 5 open — every symbol maps to a currently promoted strategy. Historical orphan exits (XMRUSD, XOM, NVDA, and earlier GLD/IWM legs) were closed and left no residual exposure; AAPL and XMRUSD strategies remain promoted but flat.

## Action
No position closed this patrol. Nothing has changed in the book since the last snapshot: all five positions remain at target, all backing strategies promoted, no orphan exposure.

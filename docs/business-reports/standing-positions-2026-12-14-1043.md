# Standing Positions — 2026-12-14 10:43

Source: `/home/stocks/state/business-snapshot.json` (generated 2026-12-14). No new trades this run: all 8 promoted strategies reported `skipped` (already at target / no entry signal). Account: NAV 908,844.51 IDR, cash 1,047,469.32, gross 684,050.38, net -138,624.81, leverage 0.76, drawdown 9.12%, realized P&L -83,470.68, fees 11,643.90.

## Open positions (5) — total unrealised P&L +3,959.09 IDR

| Symbol | Market | Side | Units | Avg price (IDR) | Mark (IDR) | Value (IDR) | Unrealised P&L (IDR) | Backing strategy (status) |
|---|---|---|---|---|---|---|---|---|
| GLD | etfs | sell | 0.021998 | 6,468,857.44 | 6,267,468.89 | 137,873.08 | +4,430.19 | GLD-momentum-lookback30-threshold0 (promoted) |
| IWM | etfs | buy | 0.028162 | 4,855,237.66 | 4,841,430.75 | 136,345.20 | -388.83 | IWM-mean_reversion-entry1-5-period10 (promoted) |
| MXNUSD | fx | sell | 148.0506 | 923.27 | 923.72 | 136,758.05 | -66.93 | MXNUSD-momentum-lookback30-threshold0 (promoted) |
| CAT | equities | sell | 0.014025 | 9,746,136.40 | 9,747,230.00 | 136,706.46 | -15.34 | CAT-momentum-lookback40-threshold0 (promoted) |
| EEM | etfs | buy | 0.129405 | 1,053,804.30 | 1,053,804.30 | 136,367.59 | 0.00 | EEM-mean_reversion-entry1-period10 (promoted) |

## Close triggers
- GLD short: momentum strategy exits on target-weight sign change (30-bar momentum turning non-negative).
- IWM long: mean-reversion exit when price reverts to mean (z ≥ 0) / target weight changes from +1.
- MXNUSD short: momentum reversal (30-bar) flipping target weight.
- CAT short: 40-bar momentum reversal flipping target weight.
- EEM long: mean-reversion completion (z ≥ +1) flipping target weight.

## Orphan check
No open position is orphaned — all five are backed by promoted strategies. Symbols previously closed as orphans (XMRUSD, XOM, NVDA, and a GLD lot) are flat; no orphan exit required this run. Nothing changed.

# Standing execution-book patrol (2026-12-14 11:42 UTC)

Scope: routine patrol between scheduled intakes. Source: `/home/stocks/state/business-snapshot.json`. Simulated only.

## Open positions (5/6)
| Symbol | Market | Side | Units | Avg (IDR) | Mark (IDR) | Value (IDR) | uPnL (IDR) |
|---|---|---:|---:|---:|---:|---:|---:|
| GLD | etfs | sell | 0.02200 | 6,468,857.44 | 6,267,468.89 | 137,873.08 | +4,430.19 |
| IWM | etfs | buy | 0.49388 | 276,067.98 | 275,279.26 | 136,345.20 | -388.83 |
| MXNUSD | fx | sell | 137,136.83 | 1.00216 | 0.99724 | 136,758.05 | -66.93 |
| CAT | equities | sell | 0.01526 | 9,056,870.29 | 8,959,900.00 | 136,706.46 | -15.34 |
| EEM | etfs | buy | 1.40702 | 96,920.22 | 96,920.22 | 136,367.59 | 0.00 |

## Action per position
- **GLD (sell, etfs)**: HOLD — unrealised +4,430 IDR; position aligned with promoted GLD-momentum-lookback30-threshold0; no exit signal in snapshot.
- **IWM (buy, etfs)**: HOLD — small unrealised -389 IDR (-0.29% of position); within risk; promoted IWM-mean_reversion-entry1-5-period10 stands behind it.
- **MXNUSD (sell, fx)**: HOLD — small unrealised -67 IDR; promoted MXNUSD-momentum-lookback30-threshold0 stands behind it; no risk breach.
- **CAT (sell, equities)**: HOLD — small unrealised -15 IDR; promoted CAT-momentum-lookback40-threshold0 stands behind it; 5d slide (-9.62%) supports short thesis but PnL not yet realised.
- **EEM (buy, etfs)**: HOLD — flat (uPnL 0); promoted EEM-mean_reversion-entry1-period10 stands behind it.

No position requires forced close. No orphan exposure flagged. Nothing material changed.

Book summary: NAV 908,844.51 IDR | cash 1,047,469.32 IDR | gross 684,050.38 IDR (75.3%) | open positions 5/6 | realised -83,471.25 | fees 11,643.75 | trades today 0/20.

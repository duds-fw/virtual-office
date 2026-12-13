# Standing Portfolio Patrol — 2026-12-14

Scope: routine portfolio patrol between scheduled reviews. Sources: `state/business-snapshot.json`, `node portfolio.js account`. Simulated capital only.

## NAV / performance
- NAV 908,844.51 IDR (peak 1,000,000 IDR, drawdown 9.12%).
- Realised P&L -83,470.68 IDR | fees paid 11,643.90 IDR | unrealised P&L (sum) +3,959.09 IDR.
- Cash 1,047,469.32 IDR | gross 684,050.38 IDR | net -138,624.81 IDR | leverage 0.758x.

## Positions (5/6)
| Symbol | Mkt | Side | Value IDR | %NAV | uPnL IDR | Strategy (promoted) |
|---|---|---:|---:|---:|---:|---|
| GLD | etfs | short | 137,873 | 15.17 | +4,430 | GLD-momentum-lookback30-threshold0 |
| IWM | etfs | long | 136,345 | 15.00 | -389 | IWM-mean_reversion-entry1-5-period10 |
| MXNUSD | fx | short | 136,758 | 15.05 | -67 | MXNUSD-momentum-lookback30-threshold0 |
| CAT | equities | short | 136,706 | 15.04 | -15 | CAT-momentum-lookback40-threshold0 |
| EEM | etfs | long | 136,368 | 15.00 | 0 | EEM-mean_reversion-entry1-period10 |

## Observations
- Portfolio is concentrated in 5 equal-weighted ~15% positions (75.27% gross). Diversified across etfs/fx/equities and long/short, but position sizes are uniform with little differentiation by conviction.
- GLD short is the only meaningful winner (+4,430 IDR); others are flat/slightly negative. Net unrealised +3,959 IDR does not offset realised losses (-83,471 IDR) or fees (-11,644 IDR).
- No position breaches the 20% instrument limit; 1 slot free.

## Action
- No forced action. Flag for portfolio review: (1) confirm GLD short still has momentum signal support; (2) consider whether EEM/CAT flat-to-negative holds are justified by their promoted rules or should be reviewed at next intake.

# Standing Portfolio Patrol — 2026-12-14 09:14 UTC

Sources: `/home/stocks/state/business-snapshot.json` (2026-12-14), `/home/stocks/state/business-market.json` (2026-12-14). Read-only patrol; no orders placed.

## Capital & exposure
- NAV: 908,844.51 IDR (simulated; 1,000,000 IDR book) | Cash: 1,047,469.32 IDR
- Gross: 684,050.38 IDR (75.3% of NAV, limit 100%) | Net: -138,624.81 IDR (net short tilt)
- Leverage: 0.76x (limit 2x) | Drawdown: 9.12% (limit 25%) | Day loss: within limit | Kill switch: off
- Open positions: 5/6 | Trades today: 0/20 | Realised PnL: -83,470.68 IDR | Fees: 11,643.90 IDR

## Positions (5)
| Symbol | Side | Notional (IDR) | U-PnL (IDR) | Note |
|---|---:|---:|---:|---|
| GLD | sell | 137,873 | +4,430 | only material winner; gold momentum short |
| IWM | buy  | 136,345 | -389 | mean-reversion long, small drift |
| MXNUSD | sell | 136,758 | -67 | flat |
| CAT | sell | 136,706 | -15 | flat |
| EEM | buy  | 136,368 | 0 | flat at entry |

## One risk
Concentration in a net-short, macro-correlated book (GLD/CAT/MXNUSD short vs small-cap/EM long) while realised PnL is negative (-83.5k IDR) and drawdown sits at 9.12%. A correlated risk-on move (equities up, gold/MXN up) would pressure 3 of 5 legs at once; gross is already 75.3% of NAV, leaving limited headroom before the 100% cap.

## One opportunity
XMRUSD leads 1d momentum (+8.05%, last 372.08; ret5d +7.36%) with a promoted mean-reversion strategy on the books (XMRUSD-mean_reversion-entry2-period30) but no current XMR position — a measured candidate to watch for a risk-approved entry signal on the next desk run (data integrity OK).

## One action
Keep the kill switch off but do not add gross until the next desk/risk check confirms room under the 100% gross and 20% per-instrument caps; prioritise reviewing the GLD short (only winner, +4.4k) for take-profit discipline versus the promoted GLD momentum rules on the next intake.

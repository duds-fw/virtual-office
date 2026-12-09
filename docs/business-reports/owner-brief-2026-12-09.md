# Owner brief — 2026-12-09

## Book (simulated, 1,000,000 IDR mandate)
- **NAV:** 910,746 IDR | **Cash:** 912,303 IDR | **Gross exposure:** 274,863 IDR (30.2% of NAV)
- **Realised PnL:** -80,532 IDR | **Fees:** 9,712 IDR | **Unrealised:** ~+991 IDR (GLD)
- **Drawdown:** 8.9% (limit 25%) — comfortable. **Kill switch:** OFF. **Trades today:** 0/20.

## Positions (2 open / 6 max)
| Symbol | Side | Qty | Entry | Mark | Unrealised PnL (IDR) | Strategy |
|---|---:|---:|---:|---:|---:|---|
| GLD | short | 0.23 | 406.75 | 406.52 | +990.51 | GLD-momentum-lookback30-threshold0 (promoted) |
| AAPL | long | 2.446 | 278.57 | 278.57 | 0.00 | AAPL-trend-fast10-slow20 (promoted) |

Both at target; desk skipped (no entry/exit signal). No close warranted.

## What the market did (refresh 2026-12-09)
- 28/29 instruments refreshed (USD/IDR 18,398). Equities/ETFs/FX/crypto spot/perps mostly fresh (last bars 2026-12-08/09).
- **Data gaps:** GC untradable (0 bars, Alpha Vantage API fail) — not traded. CL flagged untradable despite 125 bars — not traded. No new gaps.

## Strategies
- **Promoted (4):** GLD-momentum-lookback30-threshold0, IWM-mean_reversion-entry1-5-period10, AAPL-trend-fast10-slow20, XMRUSD-mean_reversion-entry2-period30.
- **Validated:** 0 | **Research:** 18 | **Retired:** 0.
- Desk decisions today: all 4 promoted strategies skipped (already at target / no entry signal). No new promotions.

## Risk & compliance
- All hard limits within bounds (gross 30.2%<<100%, drawdown 8.9%<<25%, concentration monitored on AAPL, day loss/trades/leverage clear).
- No rule breaches. Live trading OFF, real capital OFF. Only promoted strategies acted; GC/CL correctly excluded.

## Needs owner attention
- **None blocking.** Watch items (not decisions): GC data feed broken (0 bars); CL marked untradable despite bars — desk should confirm before any trade; AAPL single-name size to confirm <=20% NAV at next mark.
- Governance decision (2026-12-10) to add 4 Harbor roles is queued as task_ma33my (Operations, dso) — not executed this tick.

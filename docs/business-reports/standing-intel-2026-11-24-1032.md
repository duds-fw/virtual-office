# Standing Intel - 2026-11-24 10:32

Sources: /home/stocks/state/business-snapshot.json and /home/stocks/state/business-market.json (both dated 2026-11-24; snapshot generatedAt 1795486929714, market 1795486929696). Compared with standing-intel-2026-11-20-1407.md. This is a refresh between scheduled intakes; no new intake was run.

## Markets that moved most
Every figure below is a **recorded return** carried in the market file (ret1d / ret5d / ret20d), not a live quote. Cached equity/ETF series end 2026-11-20 (ageDays 4), FX 2026-11-23, crypto 2026-11-22.
- NVDA: ret1d -14.01%, ret5d -22.92%, ret20d -40.50% - the largest recorded move on all three horizons.
- Other largest recorded ret1d declines: XLK -7.27%, META -5.93%, QQQ -5.67%, NDX -5.61%, COMP -5.28%, AMZN -4.10%, GLD -3.67%, SPY -3.64%.
- Recorded ret1d gains: ETHUSDT +2.30%, ETHUSDT-PERP +2.28%, BTCUSDT +1.75%, BTCUSDT-PERP +1.74%, XOM +0.67%.

A recorded return is not a tradeable spread: no executable bid/offer or slippage was captured, so none of these numbers is an entry or exit price.

## Standing positions
- 2 open (of 6): AAPL buy 0.02179094 units, 136,327.90 IDR, unrealised -4,519.48; GLD sell 0.02284800 units, 134,724.92 IDR, unrealised +5,121.31.
- NAV 929,954.26 IDR; cash 928,351.29; gross 271,052.81; net 1,602.98; leverage 0.29x; drawdown 7.00%; realised PnL -63,738.22; fees 6,909.34; tradesToday 0; kill switch off. Starting capital 1,000,000 IDR.

## One thing that changed since 2026-11-20 14:07
The IWM long is closed. Fill fil_mwq1q9c9010 (order ord_mwq1q9c9009, sell 0.02898415 units at 4,686,468.43 IDR, at 1795243670217) exited it as an orphan exit because strategy IWM-mean_reversion-entry1-5-period10 is not promoted. Consequently open positions went 3 -> 2, NAV 931,748.83 -> 929,954.26, drawdown 6.83% -> 7.00%, and cash rose from 792,789.66. This is the only fill newer than those cited in the previous report.

## Integrity
CL is untradable: 30.9% of expected sessions missing (51 missingSessions over 114 bars), widened from the 30.4% recorded in the previous report. GC is untradable: no cached series. The universe now lists 29 instruments (27 tradable), up from 28 (26 tradable) then. Neither may be used as a signal source.

All capital is simulated IDR. No live order was placed.

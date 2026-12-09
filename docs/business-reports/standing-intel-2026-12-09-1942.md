# Standing intelligence — 2026-12-09 19:42

Sources: `state/business-market.json` and `state/business-snapshot.json`, both dated 2026-12-09 (bars end 2026-12-08). Previous note: `standing-intel-2026-12-07-0250.md`.

## Markets that moved most

Ranked by absolute `ret1d` (last session).

| Instrument | Market | ret1d |
| --- | --- | --- |
| XMRUSD | xmr | +9.46% |
| MSFT | equities | +3.99% |
| AMZN | equities | +1.63% |
| META | equities | +1.54% |
| XLK | etfs | +1.48% |

Broad but modest: only XMRUSD moved sharply; tech/semis mixed (NVDA -0.77% on the day, -27.3% over 20d, max-move 31.48% still corroborated at 6.6x median volume). GLD -0.51%, BTC -0.21%, ETH -0.95%. GC still 0 bars (untradable); CL untradable (31.1% sessions missing).

## Standing positions (2 open)

| Symbol | Market | Side | Units | Value IDR |
| --- | --- | --- | --- | --- |
| GLD | etfs | sell | 0.021799 | 138,210.20 |
| AAPL | equities | buy | 0.020979 | 136,652.88 |

NAV 910,745.92 IDR; cash 912,303.23; gross 274,863.08 (30.2% of NAV, 0.30x leverage); drawdown 8.93%; realized PnL -80,532.42; fees 9,712.17; 1 trade today.

## The one thing that changed

AAPL position opened (ord_mxfxk0h9001, 0.020979 units @ 6,513,811.9 IDR) after AAPL-trend-fast10-slow20 was re-promoted by QA on the 311-bar re-measurement (sharpe 1.07, held-out 1.39, 42 trades, drawdown 12.4%); open positions doubled from 1 to 2 and gross exposure rose from ~15.3% to 30.2% of NAV. IWM-mean_reversion-entry1-5-period10 and XMRUSD-mean_reversion-entry2-period30 also promoted.

## Limits in force

20% NAV per instrument; 100% NAV whole book; 2x leverage; 25% drawdown; 5% daily loss cap; 6 open positions; 20 trades/day; 20% NAV per order; risk-opening orders need a promoted strategy; risk-reducing orders never blocked. Live trading OFF, real capital OFF, external publishing OFF. Simulated 1,000,000 IDR book.

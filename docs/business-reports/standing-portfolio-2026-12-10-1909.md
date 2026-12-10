# Standing Portfolio Patrol — 2026-12-10 19:09 UTC

Sources: `/home/stocks/state/business-snapshot.json`, `/home/stocks/state/business-market.json` (2026-12-10).

## Capital & exposure
- NAV: **905,991 IDR** (start 1,000,000; -9.4% drawdown). Cash: 1,042,014 IDR.
- Gross exposure: **136,023 IDR** (15.01% of NAV), net short -136,023 IDR, leverage 0.15x.
- Open positions: **1/6** — GLD (ETF, short) 0.02099 units @ 6,481,046 IDR, value 136,023 IDR, unrealised PnL 0.
- Realised PnL: -83,471 IDR; fees: 10,538 IDR. Trades today: 0. Kill switch: OFF.

## One risk
Concentration + drawdown: the book is **9.4% below peak** with the entire 15% gross exposure in a single short GLD position (75% of the 20% per-instrument limit). A further adverse GLD move hits a concentrated book; drawdown headroom to the 25% hard stop is 15.6 pp.

## One opportunity
**XMRUSD is tradable and liquid** (kraken, 738 bars, 0 missing sessions, age 2d) and a promoted XMR mean-reversion strategy exists (XMRUSD-mean_reversion-entry2-period30). With 5/6 position slots free and gross only 15%, there is room for a sized, risk-checked entry if the strategy signals — diversifies away from single-ETF short.

## One action
Keep GLD short under watch (no add while at 75% of position cap); only consider a new XMRUSD order if `node /home/stocks/virtual-office/risk-engine.js check` approves and data stays tradable. Do not raise limits; do not add exposure to absorb drawdown.

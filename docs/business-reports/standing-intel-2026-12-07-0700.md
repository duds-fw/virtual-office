# Standing intelligence — 2026-12-07 07:00

Sources: `state/business-market.json` and `state/business-snapshot.json`, both dated 2026-12-08 (bars end 2026-12-06/04). Previous note: `standing-intel-2026-12-07-0250.md`.

## Markets that moved most

Ranked by absolute `ret1d` (last session). The session reversed the prior risk-off: crypto led up.

| Instrument | Market | ret1d |
| --- | --- | --- |
| XMRUSD | xmr | +20.57% |
| SOLUSDT | crypto | +8.07% |
| NVDA | equities | -7.81% |
| BTCUSDT | crypto | +7.78% |
| BTCUSDT-PERP | futures | +7.76% |

Risk-on reversal: XMR, SOL, BTC and ETH (spot +7.68%) bounced hard after the prior session's crash, while tech stayed weak (NVDA -7.81%, MSFT -3.66%, XLK -3.76%, QQQ -2.64%). Green closes: XOM +0.58%, GLD +1.19%, XLE +0.13%, CL +0.63%. NVDA's 31.48% historical max-move remains corroborated (6.6x median volume, rangeOk). GC still has 0 bars (untradable); CL untradable (30.7% sessions missing).

## Standing positions (1 open)

| Symbol | Market | Side | Units | Value IDR | % of NAV |
| --- | --- | --- | --- | --- | --- |
| GLD | etfs | sell | 0.021799 | 139,200.70 | 15.3% |

NAV 910,028.72 IDR; cash 1,049,229.42; gross 139,200.70 (15.3% of NAV, 0.15x leverage); drawdown 9.00%; realized PnL -80,532.42; fees 9,438.86; 0 trades today.

## The one thing that changed

QA re-measured on 309 bars and promoted four strategies — GLD-momentum-lookback30-threshold0, IWM-mean_reversion-entry1-5-period10, AAPL-trend-fast10-slow20 and XMRUSD-mean_reversion-entry2-period30 — while XLE-trend-fast10-slow20 and XOM-trend-fast10-slow30 failed re-validation (out-of-sample Sharpe below 0.5) and stay in research. Account, positions and cash are unchanged since 02:50.

## Limits in force

20% NAV per instrument; 100% NAV whole book; 2x leverage; 25% drawdown; 5% daily loss cap; 6 open positions; 20 trades/day; 20% NAV per order; risk-opening orders need a promoted strategy; risk-reducing orders never blocked. Live trading OFF, real capital OFF, external publishing OFF. Simulated 1,000,000 IDR book.

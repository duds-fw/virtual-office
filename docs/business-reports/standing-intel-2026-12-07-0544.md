# Standing intelligence — 2026-12-07 05:44

Sources: `state/business-market.json` and `state/business-snapshot.json`, both dated 2026-12-07 (bars end 2026-12-05/04). Previous note: `standing-intel-2026-12-07-0523.md`.

## Markets that moved most

Ranked by absolute `ret1d` (last session).

| Instrument | Market | ret1d |
| --- | --- | --- |
| XMRUSD | xmr | -11.93% |
| NVDA | equities | -7.81% |
| ETHUSDT-PERP | futures | -6.02% |
| ETHUSDT | crypto | -5.98% |
| BTCUSDT | crypto | -5.32% |

Broad risk-off: crypto (BTC/ETH/XMR) and tech (NVDA, MSFT, XLK) led down; only GLD (+1.19%), XOM (+0.58%), XLE (+0.13%) and CL (+0.63%) closed green. NVDA's 31.48% historical max-move remains corroborated (6.6x median volume). GC still has 0 bars (untradable); CL untradable (30.7% sessions missing).

## Standing positions (1 open)

| Symbol | Market | Side | Units | Value IDR |
| --- | --- | --- | --- | --- |
| GLD | etfs | sell | 0.021799 | 139,200.70 |

NAV 910,028.72 IDR; cash 1,049,229.42; gross 139,200.70 (15.3% of NAV, 0.15x leverage); drawdown 9.00%; realized PnL -80,532.42; fees 9,438.86; 0 trades today.

## The one thing that changed

At 21:44 UTC the desk ran a fresh re-measurement pass on the 309-bar data (2025-09-15 to 2026-12-04) and re-promoted all three standing strategies — GLD-momentum-lookback30-threshold0 (Sharpe 1.23 / held-out 0.74), IWM-mean_reversion-entry1-5-period10 (1.51 / 0.74) and AAPL-trend-fast10-slow20 (1.03 / 1.25) — each with passing validation; promotedAt advanced to this snapshot. No new orders, fills, or book changes; position and account unchanged.

## Limits in force

20% NAV per instrument; 100% NAV whole book; 2x leverage; 25% drawdown; 5% daily loss cap; 6 open positions; 20 trades/day; 20% NAV per order; risk-opening orders need a promoted strategy; risk-reducing orders never blocked. Live trading OFF, real capital OFF, external publishing OFF. Simulated 1,000,000 IDR book.
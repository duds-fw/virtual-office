# Standing intelligence — 2026-12-07 02:40

Sources: `state/business-market.json` and `state/business-snapshot.json`, both dated 2026-12-07 (bars end 2026-12-05/04). Previous note: `standing-intel-2026-12-02-0207.md`.

## Markets that moved most

Ranked by absolute `ret1d` (last session).

| Instrument | Market | ret1d |
| --- | --- | --- |
| XMRUSD | xmr | -11.93% |
| NVDA | equities | -7.81% |
| ETHUSDT-PERP | futures | -6.02% |
| ETHUSDT | crypto | -5.98% |
| BTCUSDT | crypto | -5.32% |

Broad risk-off: crypto (BTC/ETH/XMR) and tech (NVDA, MSFT, XLK) led down; only GLD (+1.19%), XOM (+0.58%) and CL (+0.63%) closed green. NVDA's 31.48% historical max-move remains corroborated (6.6x median volume). GC still has 0 bars (untradable); CL untradable (30.7% sessions missing).

## Standing positions (1 open)

| Symbol | Market | Side | Units | Value IDR |
| --- | --- | --- | --- | --- |
| GLD | etfs | sell | 0.021799 | 139,200.70 |

NAV 910,028.72 IDR; cash 1,049,229.42; gross 139,200.70 (15.3% of NAV, 0.15x leverage); drawdown 9.00%; realized PnL -80,532.42; fees 9,438.86; 0 trades today.

## The one thing that changed

The book collapsed to a single short-GLD position: AAPL was exited on a trend sign-flip (ord_mx9uqtga009) and XMRUSD was orphan-exited after its mean-reversion strategy was demoted (ord_mxbb9tmy001), leaving GLD-momentum as the only standing exposure. GLD itself was re-sized down to 0.021799 units.

## Limits in force

20% NAV per instrument; 100% NAV whole book; 2x leverage; 25% drawdown; 5% daily loss cap; 6 open positions; 20 trades/day; 20% NAV per order; risk-opening orders need a promoted strategy; risk-reducing orders never blocked. Live trading OFF, real capital OFF, external publishing OFF. Simulated 1,000,000 IDR book.

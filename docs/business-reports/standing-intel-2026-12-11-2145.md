# Standing Intelligence Refresh — 2026-12-11 21:45

Scope: standing intelligence refresh between scheduled intakes. Simulated only. No live trading.

Sources (selective): `/home/stocks/state/business-market.json` (29 instruments), `/home/stocks/state/business-snapshot.json` (account/positions/risk).

## Markets that moved most (by abs 1-day return)
| Symbol | Market | ret1d | ret5d | Tradable |
|---|---|---:|---:|---|
| SOLUSDT | crypto | -7.01% | +2.40% | yes |
| BTCUSDT | crypto | -6.97% | +8.92% | yes |
| BTCUSDT-PERP | futures | -6.94% | +8.92% | yes |
| NVDA | equities | -5.46% | -16.60% | yes |
| XLK | etfs | -4.15% | -7.71% | yes |
| GLD | etfs | -4.13% | -1.37% | yes |
| ETHUSDT | crypto | -4.03% | +8.99% | yes |
| ETHUSDT-PERP | futures | -4.02% | +9.02% | yes |

Risk tone: broad risk-off day (crypto and growth/tech led lower on 1d) while 5d crypto remains positive — a short-term pullback against a firmer 5d crypto tape. GLD fell 4.13% 1d, which directly affects the open short.

## Standing positions
- GLD (etfs) short, value 136,734.03 IDR (15.00% NAV), unrealised P&L +5,569.24 IDR — mark below avg (short in profit), consistent with today's -4.13% 1d move.
- IWM (etfs) long, value 136,734.03 IDR (15.00% NAV), unrealised P&L 0.00 IDR — flat vs avg.
- NAV 911,274.16 IDR | drawdown 8.87% | trades today 2 | kill switch off.

## The one thing that changed since the last report
No prior same-day standing-intel report found for direct comparison; baseline noted this tick. The actionable delta vs the standing book: the sharp 1d risk-off move (SOL/BTC/ETH -7% to -4%, NVDA -5.46%, GLD -4.13%) moves GLD in favour of the open short (+5,569 IDR unrealised) while leaving IWM flat; no position breached a limit and no gap blocks trading.

## Data integrity
- Market gaps: none (business-market.json gaps empty). All top movers listed as tradable.

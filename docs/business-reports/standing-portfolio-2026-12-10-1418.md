# Standing Portfolio Patrol — 2026-12-10 14:18 UTC

**Scope:** routine between-intake portfolio patrol. Sources: `/home/stocks/state/business-snapshot.json`, `/home/stocks/state/business-market.json` (2026-12-10, no gaps).

## Capital
- NAV: **905,991 IDR** (simulated; 1,000,000 IDR mandate) | Cash: **1,042,014 IDR**
- Realised PnL: **-83,471 IDR** | Fees: **10,538 IDR** | Open positions: **1**
- Drawdown: **9.4%** (limit 25%) | Kill switch: **OFF**

## Exposure
| Instrument | Family | Side | Notional (IDR) | % NAV | U-PnL |
|---|---|---:|---:|---:|---:|
| GLD | ETF | short | 136,023 | 15.0% | 0 |

- Gross exposure: **15.0% of NAV** (limit 100%) | Net: **-15.0%** | Leverage ~0.15x (limit 2x)
- Concentration: GLD at 15.0% (limit 20%) — nearest limit, 5.0% headroom.

## One risk
GLD is the sole position (single-name concentration at 15% with 5% headroom to the 20% cap). A sharp GLD rally would hit the position before other limits; drawdown headroom (15.6%) is adequate but the book has no diversification.

## One opportunity
Crypto momentum is strong 1d (BTC +6.6%, ETH +5.7%, SOL +4.5%) while the book holds no crypto exposure. Any new risk would require a promoted strategy + risk-engine approval and must respect sizing/drawdown limits.

## One action
No action. Hold the GLD short under its promoted strategy (`GLD-momentum-lookback30-threshold0`); do not add risk until an independently validated/promoted signal and risk check clear a new order. Continue routine patrols.

# Standing Portfolio Patrol — 2026-12-11 11:39 UTC

Scope: `/home/stocks/state/business-snapshot.json` + `/home/stocks/state/business-market.json`.

## Capital
- NAV: 911,274 IDR | Cash: 911,274 IDR
- Gross exposure: 273,468 IDR (30.0% of NAV, limit 100%)
- Net/open risk: 2 positions (of max 6) | Leverage within 2x limit
- Realised PnL: -83,471 IDR | Fees: 10,824 IDR | Drawdown: 8.9% (limit 25%)

## Exposure
| Symbol | Side | Value (IDR) | % NAV | Unrealised PnL (IDR) |
|---|---:|---:|---:|---:|
| GLD | sell | 136,734 | 15.0% | +5,569 |
| IWM | buy  | 136,734 | 15.0% | 0 |

Concentration: each position at ~15% NAV (under 20% single-instrument limit). Book is long IWM / short GLD (equity-index long vs gold short), both US-market.

## One risk
- **Macro/commodity gap risk:** GLD is the largest 1d mover among held names (-4.13% 1d, last 338.14) while the book is short GLD (currently +5,569 IDR unrealised). A sharp gold rebound would erase the unrealised gain and pressure the 20% position limit / drawdown budget (8.9% used of 25%).

## One opportunity
- **Crypto momentum dispersion:** SOLUSDT/BTCUSDT led downside on the day (-7.0% 1d) but 5d returns remain positive (BTC +8.9%, ETH +9.0%, XMR +38.8% 5d). A promoted mean-reversion/momentum rule on XMRUSD (promoted) or BTCUSDT could capture the pullback only if risk check passes; no action without a promoted signal.

## One action
- **Hold & monitor GLD short against the 20% position / daily-loss limits; no new order.** Confirm next desk sweep re-prices marks and that the GLD promoted momentum rule still justifies the short; if GLD 1d loss reverses > +2% intraday move against position, queue a risk-reducing exit check (risk-reducing orders are never blocked).

# Standing Positions — 2026-12-09 23:02

Source: `/home/stocks/state/business-snapshot.json` (generated 1796828538647).

## Account
- NAV 910,745.92 IDR | cash 912,303.23 | gross 274,863.08 | net -1,557.31
- Committed notional 275,853.58 | leverage 0.303 | drawdown 8.93%
- Realized PnL -80,532.42 | fees 9,712.17 | trades today 1 | kill switch off
- Open positions 2

## Open positions
| Symbol | Market | Side | Units | Avg price IDR | Last price IDR | Value IDR | Unrealised PnL IDR |
|---|---|---|---|---|---|---|---|
| GLD | etfs | sell | 0.021799 | 6,385,572.37 | 6,340,134.78 | 138,210.20 | +990.51 |
| AAPL | equities | buy | 0.020979 | 6,513,811.90 | 6,513,811.90 | 136,652.88 | 0.00 |

Backing strategies (both promoted): `GLD-momentum-lookback30-threshold0`, `AAPL-trend-fast10-slow20`.

## Orphans
- None among current open positions (both backed by promoted strategies).
- Historical orphan exits (filled, reduce-only): XMRUSD, IWM, XOM, GLD, NVDA — all closed.
- Promoted strategies with no open position (skipped, no entry signal): `IWM-mean_reversion-entry1-5-period10`, `XMRUSD-mean_reversion-entry2-period30`.

## Breaches
- None against configured limits (position 15% vs 20% max, gross 30.3% vs 100%, leverage 0.30 vs 2, drawdown 8.9% vs 25%, open positions 2 vs 6, daily trades 1 vs 20, kill switch off).
- Refusals: 0.

## Verdict
Book is clean: two promoted-strategy positions, no orphans, no limit breaches; only drag is accumulated realized loss (-80,532 IDR) and negative net equity.
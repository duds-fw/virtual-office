# Standing Portfolio Patrol — 2026-11-26-0002

**Task:** `task_ixa7k9` (owner: po, phase: Review)  
**Sources:** `/home/stocks/state/business-snapshot.json` (date 2026-11-25, generatedAt 1795622529860), `/home/stocks/state/business-market.json` (date 2026-11-25, generatedAt 1795622529843)

## Capital / NAV / Exposure Snapshot

| Metric | Value (IDR) |
|---|---:|
| Starting capital | 1,000,000.00 |
| NAV | 933,396.19 |
| Cash | 933,411.28 |
| Gross exposure | 281,307.46 |
| Net | -15.10 |
| Leverage | 0.3014 |
| Realized PnL | -63,738.22 |
| Fees paid | 6,919.48 |
| Drawdown | 6.66% |
| Open positions | 2 |
| Trades today | 0 |
| Kill switch | false |

## Open Positions

| Symbol | Market | Side | Units | Price (IDR) | Value (IDR) | Unrealized PnL (IDR) |
|---|---|---:|---:|---:|---:|---:|
| AAPL | equities | buy | 0.02179093985297899 | 6,454,342.03 | 140,646.18 | -201.20 |
| GLD | etfs | sell | 0.023709775007278763 | 5,932,628.05 | 140,661.28 | +4,255.09 |

**Position total unrealized PnL:** +4,053.89 IDR. Exposure is concentrated in two positions (~15.07% NAV each by value).

## Risk

**NVDA data-quality/volatility gate breach.** Market data flags NVDA as not tradable (`tradable: false`) due to a 31.5% move on 2026-11-23, exceeding the 30% stocks limit. NVDA also shows weak momentum (ret1d -5.86%, ret20d -28.71%). This signals elevated equity-tech volatility and reinforces the need to block new NVDA exposure until data quality/tradability normalizes.

## Opportunity

**GLD short is aligned with downside momentum.** The open GLD short carries +4,255.09 IDR unrealized PnL, consistent with GLD market returns (ret5d -7.67%, ret20d -12.58%, last 325.45 USD). The promoted `GLD-momentum-lookback30-threshold0` strategy remains validated (OOS Sharpe 1.30, drawdown 13.9%), supporting holding the position while momentum persists.

## Action

**Hold current positions; block NVDA from new entries.** Keep AAPL long and GLD short under existing risk limits (drawdown 6.66% vs 25% max; leverage 0.30 vs 2.00 max). Before any NVDA-related order, require `tradable: true` in market data and confirm the 2026-11-23 move anomaly is resolved.
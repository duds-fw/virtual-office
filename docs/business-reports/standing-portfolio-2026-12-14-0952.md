# Standing Portfolio Patrol — 2026-12-14 09:52

**Task:** task_saxhns | **Owner:** po | **Source:** state/business-snapshot.json + state/business-market.json

## Capital & exposure

| Metric | Value |
|---|---:|
| Simulated capital | 1,000,000 IDR |
| NAV | 908,844.51 IDR |
| Cash | 1,047,469.32 IDR |
| Gross exposure | 684,050.38 IDR (75.3% of NAV) |
| Net exposure | -138,624.81 IDR (-15.2% of NAV) |
| Committed notional | 688,787.13 IDR |
| Leverage | 0.76x (limit 2x) |
| Open positions | 5 of 6 max |
| Realised PnL | -83,470.68 IDR |
| Unrealised PnL | +3,959.09 IDR |
| Fees paid | 11,643.90 IDR |
| Drawdown | 9.12% (limit 25%) |
| Trades today | 0 |

## Positions

| Symbol | Market | Side | Units | Avg price (IDR) | Value (IDR) | Unrealised (IDR) |
|---|---|---|---:|---:|---:|---:|
| GLD | etfs | sell | 0.0220 | 6,468,857.44 | 137,873.08 | +4,430.19 |
| IWM | etfs | buy | 0.0282 | 4,855,237.66 | 136,345.20 | -388.83 |
| MXNUSD | fx | sell | 148.05 | 923.27 | 136,758.05 | -66.93 |
| CAT | equities | sell | 0.0140 | 9,746,136.40 | 136,706.46 | -15.34 |
| EEM | etfs | buy | 0.1294 | 1,053,804.30 | 136,367.59 | 0.00 |

Each position sits at ~15% of NAV, under the 20% single-instrument cap. No limit breached; no near-breach.

## Risk

Portfolio is net short ~15% of NAV across GLD, MXNUSD and CAT while drawdown is already 9.1% on -83,470.68 IDR realised. A rebound in gold (GLD +0.78% 1d in market data) or a stronger MXN (MXNUSD -6.61% over 20d) would mark the three short legs against us and deepen the drawdown toward the 25% ceiling before any promoted strategy can offset it.

## Opportunity

Cash (1,047,469.32 IDR) exceeds NAV by ~15%, so there is dry powder to scale the six promoted strategies (GLD momentum, IWM mean reversion, AAPL trend, CAT momentum, MXNUSD momentum, EEM mean reversion) at the current ~15% per-name weight without breaching the 20% position cap or 2x leverage limit. Market data also shows TLT +2.58% over 20d, a defensive leg available if risk appetite falls.

## Action

Hold all five positions; no new orders (desk reports every promoted strategy "already at target" or "no entry signal"). Continue standing patrols; trigger a rebalance review if drawdown exceeds 15% or any single position exceeds 18% of NAV.

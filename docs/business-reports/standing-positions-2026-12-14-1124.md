# Standing Positions — 2026-12-14 11:24

Patrol of the execution book from `state/business-snapshot.json` (generated 2026-12-14, generatedAt 1797218549654). Owner: trader (Execution Trader). No orders placed this patrol.

## Book
- NAV: 908,844.51 IDR | Cash: 1,047,469.32 IDR | Gross: 684,050.38 IDR | Net: -138,624.81 IDR
- Open positions: 5/6 | Realised P&L: -83,470.68 IDR | Fees paid: 11,643.90 IDR | Leverage: 0.76x | Drawdown: 9.12%

## Open positions
| Symbol | Market | Side | Units | Avg price (IDR) | Last price (IDR) | Value (IDR) | Unrealised P&L (IDR) | Backing strategy (status) | Close trigger |
|---|---|---|---:|---:|---:|---:|---:|---|---|
| GLD | etfs | sell | 0.0220 | 6,468,857.44 | 6,267,468.89 | 137,873.08 | +4,430.19 | GLD-momentum-lookback30-threshold0 (promoted) | momentum signal flips to target weight +1, or strategy demotion (orphan exit) |
| IWM | etfs | buy | 0.0282 | 4,855,237.66 | 4,841,430.75 | 136,345.20 | -388.83 | IWM-mean_reversion-entry1-5-period10 (promoted) | mean-reversion z exits band / target weight 0, or strategy demotion (orphan exit) |
| MXNUSD | fx | sell | 148.05 | 923.27 | 923.72 | 136,758.05 | -66.93 | MXNUSD-momentum-lookback30-threshold0 (promoted) | momentum signal flips, or strategy demotion (orphan exit) |
| CAT | equities | sell | 0.0140 | 9,746,136.40 | 9,747,230.00 | 136,706.46 | -15.34 | CAT-momentum-lookback40-threshold0 (promoted) | momentum signal flips, or strategy demotion (orphan exit) |
| EEM | etfs | buy | 0.1294 | 1,053,804.30 | 1,053,804.30 | 136,367.59 | 0.00 | EEM-mean_reversion-entry1-period10 (promoted) | mean-reversion exit / target weight 0, or strategy demotion (orphan exit) |

Total unrealised P&L: +3,959.09 IDR.

## Close assessment
- Nothing meets a close trigger this patrol. All five positions are backed by currently promoted strategies; no strategy demotion, no signal flip recorded in the snapshot, no position over the 20% NAV single-instrument limit (max 15.2%, GLD), drawdown 9.12% vs 25% limit, leverage 0.76x vs 2.0x.
- Nothing has changed since the prior patrol (2026-12-14 11:15): no new fills, no status transitions, same 5 positions and same unrealised P&L.

## Orphan positions
None open. All open positions carry a promoted backing strategy. Historical orphan exits (XMRUSD, XOM, NVDA, and earlier GLD/IWM legs) were already closed via "orphan exit" orders and do not appear on the current book.

## Action
No closes. Hold all five positions; re-patrol on next standing tick. Risk headroom: 1 of 6 position slots free, drawdown and leverage well inside limits.
# Standing Positions — 2026-12-14 11:15

Patrol of the execution book from `state/business-snapshot.json` (generated 2026-12-14). Account: NAV IDR 908,844.51, cash 1,047,469.32, gross 684,050.38, leverage 0.76x, drawdown 9.12%, realized P&L -83,470.68, fees 11,643.90, 5 open positions (limit 6).

No position meets a close trigger this patrol; nothing to close. All five open positions are backed by promoted strategies and the desk decisions read "already at target" for each. Total unrealised P&L +3,959.09 IDR.

| Symbol | Market | Side | Units | Avg price (IDR) | Last price (IDR) | Value (IDR) | Unrealised P&L (IDR) | Backing strategy (status) | Close trigger |
|---|---|---|---|---|---|---|---|---|---|
| GLD | etfs | sell | 0.0220 | 6,468,857 | 6,267,469 | 137,873.08 | +4,430.19 | GLD-momentum-lookback30-threshold0 (promoted) | momentum signal flips to target weight +1, or strategy demotion (orphan exit) |
| IWM | etfs | buy | 0.0282 | 4,855,238 | 4,841,431 | 136,345.20 | -388.83 | IWM-mean_reversion-entry1-5-period10 (promoted) | mean-reversion z exits band / target weight 0, or strategy demotion (orphan exit) |
| MXNUSD | fx | sell | 148.05 | 923.27 | 923.72 | 136,758.05 | -66.93 | MXNUSD-momentum-lookback30-threshold0 (promoted) | momentum signal flips, or strategy demotion (orphan exit) |
| CAT | equities | sell | 0.0140 | 9,746,136 | 9,747,230 | 136,706.46 | -15.34 | CAT-momentum-lookback40-threshold0 (promoted) | momentum signal flips, or strategy demotion (orphan exit) |
| EEM | etfs | buy | 0.1294 | 1,053,804 | 1,053,804 | 136,367.59 | 0.00 | EEM-mean_reversion-entry1-period10 (promoted) | mean-reversion exit / target weight 0, or strategy demotion (orphan exit) |

Orphan positions: none open. Historical orphan exits recorded in the book (XMRUSD, XOM, NVDA, and earlier GLD/IWM legs) were already closed via "orphan exit" orders; no position on the current book lacks a promoted backing strategy. Risk headroom: drawdown 9.12% vs 25% limit, 5 of 6 position slots used, leverage 0.76x vs 2.0x limit. No action taken.

# Standing Positions Patrol — 2026-12-14 11:07

Source: `/home/stocks/state/business-snapshot.json` (generated 2026-12-14). Account: NAV 908,844.51 IDR, cash 1,047,469.32, gross 684,050.38, net -138,624.81, committed notional 688,787.13, leverage 0.76x, realized P&L -83,470.68, fees 11,643.90, drawdown 9.12%, kill switch off, 5 open positions. Total unrealised P&L +3,959.09 IDR.

## Open positions

| Symbol | Market | Side | Units | Avg price (IDR) | Last (IDR) | Value (IDR) | Unrealised P&L (IDR) | Backing strategy | Status |
|---|---|---|---|---|---|---|---|---|---|
| GLD | etfs | sell | 0.021998 | 6,468,857.44 | 6,267,468.89 | 137,873.08 | +4,430.19 | GLD-momentum-lookback30-threshold0 | promoted |
| IWM | etfs | buy | 0.028162 | 4,855,237.66 | 4,841,430.75 | 136,345.20 | -388.83 | IWM-mean_reversion-entry1-5-period10 | promoted |
| MXNUSD | fx | sell | 148.0506 | 923.27 | 923.72 | 136,758.05 | -66.93 | MXNUSD-momentum-lookback30-threshold0 | promoted |
| CAT | equities | sell | 0.014025 | 9,746,136.40 | 9,747,230.00 | 136,706.46 | -15.34 | CAT-momentum-lookback40-threshold0 | promoted |
| EEM | etfs | buy | 0.129405 | 1,053,804.30 | 1,053,804.30 | 136,367.59 | 0.00 | EEM-mean_reversion-entry1-period10 | promoted |

## Close triggers

- GLD short: momentum target-weight sign flip (or orphan exit if GLD-momentum-lookback30-threshold0 is demoted).
- IWM long: mean-reversion exit signal / target weight change (or orphan exit if IWM-mean_reversion-entry1-5-period10 is demoted).
- MXNUSD short: momentum target-weight sign flip.
- CAT short: momentum target-weight sign flip.
- EEM long: mean-reversion exit signal.

## Orphan positions

None. All five open positions are backed by currently promoted strategies; desk decisions show each as "already at target". Historical orphan exits (XMRUSD, XOM, NVDA, earlier GLD/IWM) are already closed and absent from the book.

## Recommendation

No closes this patrol. Book is fully backed, within limits (5 of 6 max positions, 9.12% drawdown vs 25% ceiling), and every open strategy reports "already at target". Re-check on next tick.
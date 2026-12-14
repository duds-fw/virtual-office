# Standing Positions Patrol — 2026-12-14 10:55

Execution Trader patrol. Source: `state/business-snapshot.json` (generated 2026-12-14). Account: NAV 908,844.51 IDR, cash 1,047,469.32, gross 684,050.38, leverage 0.76x, drawdown 9.12%, realized P&L −83,470.68, fees 11,643.90. Kill switch off. Five open positions, total unrealised P&L +3,959.09 IDR (≈0.44% of NAV). No close trigger is tripped; nothing to close this patrol.

## Open positions

| Symbol | Market | Side | Backing strategy | Units | Avg price IDR | Last price IDR | Value IDR | Unrealised P&L IDR |
|---|---|---|---|---:|---:|---:|---:|---:|
| GLD | etfs | sell | GLD-momentum-lookback30-threshold0 (promoted) | 0.0220 | 6,468,857.44 | 6,267,468.89 | 137,873.08 | +4,430.19 |
| IWM | etfs | buy | IWM-mean_reversion-entry1-5-period10 (promoted) | 0.0282 | 4,855,237.66 | 4,841,430.75 | 136,345.20 | −388.83 |
| MXNUSD | fx | sell | MXNUSD-momentum-lookback30-threshold0 (promoted) | 148.05 | 923.27 | 923.72 | 136,758.05 | −66.93 |
| CAT | equities | sell | CAT-momentum-lookback40-threshold0 (promoted) | 0.0140 | 9,746,136.40 | 9,747,230.00 | 136,706.46 | −15.34 |
| EEM | etfs | buy | EEM-mean_reversion-entry1-period10 (promoted) | 0.1294 | 1,053,804.30 | 1,053,804.30 | 136,367.59 | 0.00 |

## Close triggers

- GLD (short momentum): close on momentum signal flip / target weight change of sign. Currently in profit; hold.
- IWM (long mean reversion): close on reversion to mean (target weight 0). Small loss; hold.
- MXNUSD (short momentum): close on momentum signal flip. Small loss; hold.
- CAT (short momentum): close on momentum signal flip. Flat; hold.
- EEM (long mean reversion): close on reversion to mean. Flat at entry; hold.

## Orphan check

No open position is orphaned: all five are backed by promoted strategies. Historical orphan exits recorded in the order book (XMRUSD, XOM, NVDA, GLD, IWM) were closed at the time; XMRUSD, XOM and NVDA are no longer held. No action required this patrol.
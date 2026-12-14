# Standing positions patrol — 2026-12-14 09:55

Source: `/home/stocks/state/business-snapshot.json` (generated 2026-12-14). No positions opened or closed this patrol.

## Open positions (5)

| Symbol | Market | Side | Units | Avg price (IDR) | Last (IDR) | Value (IDR) | Unrealised P&L (IDR) | Backing strategy (status) |
|---|---|---|---|---|---|---|---|---|
| GLD | etfs | sell | 0.021998 | 6,468,857.44 | 6,267,468.89 | 137,873.08 | +4,430.19 | GLD-momentum-lookback30-threshold0 (promoted) |
| IWM | etfs | buy | 0.028162 | 4,855,237.66 | 4,841,430.75 | 136,345.20 | -388.83 | IWM-mean_reversion-entry1-5-period10 (promoted) |
| MXNUSD | fx | sell | 148.050649 | 923.27 | 923.72 | 136,758.05 | -66.93 | MXNUSD-momentum-lookback30-threshold0 (promoted) |
| CAT | equities | sell | 0.014025 | 9,746,136.40 | 9,747,230.00 | 136,706.46 | -15.34 | CAT-momentum-lookback40-threshold0 (promoted) |
| EEM | etfs | buy | 0.129405 | 1,053,804.30 | 1,053,804.30 | 136,367.59 | 0.00 | EEM-mean_reversion-entry1-period10 (promoted) |

Total unrealised P&L: +3,959.09 IDR. All five are backed by promoted strategies; none is an orphan.

## Close triggers (what would close each)

- **GLD** (short, +4,430.19): hold; close on momentum target-weight sign change, strategy demotion, or drawdown/loss limit breach.
- **IWM** (long, -388.83): hold; close on mean-reversion target-weight change sign or strategy demotion.
- **MXNUSD** (short, -66.93): hold; close on momentum sign change or strategy demotion.
- **CAT** (short, -15.34): hold; close on momentum sign change or strategy demotion.
- **EEM** (long, flat): freshly entered; hold until mean-reversion target exit.

## Orphan positions

None open. Historical orphan exits (XMRUSD, XOM, NVDA, plus prior GLD/IWM cycles) are fully closed with no residual.

## Account / risk state

NAV 908,844.51 IDR; drawdown 9.12% (limit 25%); leverage 0.76x (limit 2.0x); 5 of 6 position slots used; 0 trades today; kill switch off. No limit breached.

## Verdict

Nothing to close this patrol; no changes. All positions remain on promoted strategies within risk limits.

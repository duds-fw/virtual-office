# Standing Positions — 2026-12-14 10:15

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1797214348946; date 2026-12-14). Account: NAV IDR 908,844.51; cash IDR 1,047,469.32; gross IDR 684,050.38; net IDR -138,624.81; leverage 0.76x; drawdown 9.12%; realized PnL IDR -83,470.68; fees IDR 11,643.90; 5 open positions. Risk: kill switch false; no limit breached (max drawdown 25%, max leverage 2x, max open positions 6).

## Open book

| Symbol | Market | Side | Units | Avg price (IDR) | Mark (IDR) | Value (IDR) | Unrealised P&L (IDR) | Backing strategy (status) |
|---|---|---|---|---|---|---|---|---|
| GLD | etfs | sell (short) | 0.021998 | 6,468,857 | 6,267,469 | 137,873 | +4,430.19 | GLD-momentum-lookback30-threshold0 (promoted) |
| IWM | etfs | buy (long) | 0.028162 | 4,855,238 | 4,841,431 | 136,345 | -388.83 | IWM-mean_reversion-entry1-5-period10 (promoted) |
| MXNUSD | fx | sell (short) | 148.051 | 923.27 | 923.72 | 136,758 | -66.93 | MXNUSD-momentum-lookback30-threshold0 (promoted) |
| CAT | equities | sell (short) | 0.014025 | 9,746,136 | 9,747,230 | 136,706 | -15.34 | CAT-momentum-lookback40-threshold0 (promoted) |
| EEM | etfs | buy (long) | 0.129405 | 1,053,804 | 1,053,804 | 136,368 | 0.00 | EEM-mean_reversion-entry1-period10 (promoted) |

Total unrealised P&L: +3,959.09 IDR (GLD +4,430.19; IWM -388.83; MXNUSD -66.93; CAT -15.34; EEM 0.00).

## Close triggers (not yet hit)

- GLD short: momentum signal flips to +1 (target weight changes sign) → market buy to close; also orphan-exit if the backing strategy is demoted.
- IWM long: mean-reversion signal reversal (target weight changes sign) → market sell to close.
- MXNUSD short: momentum flip to +1 → market buy to close.
- CAT short: momentum flip to +1 → market buy to close.
- EEM long: mean-reversion signal reversal → market sell to close.

## Orphan positions

None. All five open positions are backed by promoted strategies (GLD-momentum-lookback30-threshold0, IWM-mean_reversion-entry1-5-period10, MXNUSD-momentum-lookback30-threshold0, CAT-momentum-lookback40-threshold0, EEM-mean_reversion-entry1-period10). (Note: the GLD variant GLD-momentum-lookback30-threshold0-02 is also promoted and reports the GLD book "already at target"; the position's filled units trace to GLD-momentum-lookback30-threshold0.) Historical orphan exits (XMRUSD, XOM, NVDA, AAPL, prior GLD) are already closed and absent from the book.

## Action

Hold all five positions. No close trigger has fired, no strategy backing an open position is demoted, and risk limits are not breached. No changes this patrol.
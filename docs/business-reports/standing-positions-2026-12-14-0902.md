# Standing Positions — 2026-12-14 09:02

Source: `/home/stocks/state/business-snapshot.json` (date 2026-12-14, generatedAt 1797210148823). Account: NAV 908,844.51 IDR, cash 1,047,469.32, gross 684,050.38, leverage 0.758, drawdown 9.12%, 5 open positions, realised P&L -83,470.68, fees 11,643.90. Total unrealised P&L +3,959.09 IDR. No orders/refusals since snapshot; all 8 promoted strategies report "already at target" (decisions block), so no standing-position change today.

## Open positions

| Symbol | Market | Side | Units | Avg price (IDR) | Mark (IDR) | Value (IDR) | Unreal. P&L (IDR) | Backing strategy (status) |
|---|---|---|---|---|---|---|---|---|
| GLD | etfs | sell | 0.021998 | 6,468,857.44 | 6,267,468.89 | 137,873.08 | +4,430.19 | GLD-momentum-lookback30-threshold0 (promoted) |
| IWM | etfs | buy | 0.028162 | 4,855,237.66 | 4,841,430.75 | 136,345.20 | -388.83 | IWM-mean_reversion-entry1-5-period10 (promoted) |
| MXNUSD | fx | sell | 148.0506 | 923.27 | 923.72 | 136,758.05 | -66.93 | MXNUSD-momentum-lookback30-threshold0 (promoted) |
| CAT | equities | sell | 0.014025 | 9,746,136.40 | 9,747,230.00 | 136,706.46 | -15.34 | CAT-momentum-lookback40-threshold0 (promoted) |
| EEM | etfs | buy | 0.129405 | 1,053,804.30 | 1,053,804.30 | 136,367.59 | 0.00 | EEM-mean_reversion-entry1-period10 (promoted) |

## What I would close

Nothing. Every open position is backed by a currently promoted strategy, and the desk's decision log marks each as "already at target" (no entry/exit signal). No position is flagged for closure today.

## Close triggers (reference)

- Strategy signal reversal (target weight changes sign) — the same event that opened each position; e.g. GLD/CAT/MXNUSD momentum crossover reversal, IWM/EEM mean-reversion z-score crossing back.
- Orphan exit if a backing strategy is demoted (precedent: XMRUSD, XOM, NVDA, GLD, IWM were closed via orphan exits in prior sessions).
- Risk limits: max drawdown 25%, max position 20% of NAV, max 6 open positions, kill switch (currently false), max daily loss 5%.

## Orphan positions

None among the 5 open positions — all have promoted backing strategies. Historical orphan exits (XMRUSD, XOM, NVDA, GLD, IWM) are already closed and do not appear in the open book.

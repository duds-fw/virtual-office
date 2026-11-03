# Standing positions report — 2026-11-03 17:31

Generated from `/home/stocks/state/business-snapshot.json` (date 2026-11-03). Capital IDR 1,000,000; NAV IDR 981,640.95; cash IDR 693,162.61; gross exposure IDR 583,150.45; leverage 0.594; realized PnL -2,374.02; drawdown 1.84%; trades today 2; kill switch OFF. Four open positions. Snapshot says all five desk strategies skipped (`already at target`): no rebalancing action this tick.

## Positions (all at target per live desk decisions)

| Symbol | Market | Side | Units | Value IDR | Unrealised PnL IDR | Strategy |
|---|---|---|---:|---:|---:|---|
| XLE (long) | etfs | buy | 0.118043 | 143,970.72 | -6,029.28 | XLE-trend-fast10-slow20 (promoted) |
| XOM (long) | equities | buy | 0.044141 | 143,832.73 | -6,167.27 | XOM-trend-fast10-slow30 + XOM-trend-fast15-slow20 (both promoted) |
| NVDA (long) | equities | buy | 0.040390 | 148,010.94 | -1,989.06 | NVDA-mean_reversion-entry1-period20 (promoted) |
| GLD (short) | etfs | sell | 0.022464 | 147,336.06 | 0.00 | GLD-momentum-lookback30-threshold0 (promoted) |

## What to close / no change

**XLE (long) — hold (no change).** Trend 10/20 promoted (in-sample Sharpe 1.55, held-out Sharpe 1.23); position is at target weight and signal has not flipped. Unrealised loss (-6.0k) is a mark-to-market drag, not a signal exit. Reassess on a fast/slow crossover turn.

**XOM (long) — hold (no change).** Both promoted XOM trend variants say at-target. **Flag:** two promoted trend strategies (10/30 and 15/20) both cover XOM with no consolidation — apparent double-weight / double-signal on one holding. Worth consolidating to one before adding size, but no close today.

**NVDA (long) — hold (no change).** Mean-reversion entry, at target. Smallest underwater position; exit rule is mean reversion exit (period 20), not P&L.

**GLD (short) — hold (no change).** Momentum target -1.00; intraday flip already executed (sell 0.02246 @ 6,558,884.40, then buy 0.02323 @ 6,558,884.40) leaving net short 0.02246 at flat unrealised PnL. No close.

**No closes recommended.** Desk decisions all `skipped: already at target`; nothing has changed at position level. Combined 3 longs losing ~14.2k IDR unrealised vs 1.84% account drawdown within the 25% max drawdown limit and 0.59 leverage well inside the 2.0 cap. Re-review on next signal flip or if drawdown breaches ~12% (half the limit).
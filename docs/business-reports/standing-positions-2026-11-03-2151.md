# Standing positions — 2026-11-03 21:51 (IDR)

Snapshot: `state/business-snapshot.json`. Live trading **OFF** — no orders placed.

## Account
- NAV 981,640.95 | cash 693,162.61 | gross 583,150.45 | net 288,478.34
- leverage 0.594 | drawdown 1.84% (limit 25%) | realized PnL -2,374.02 | fees 1,799.42
- open positions 4 | trades today 2 | kill switch off

## Open positions

| Symbol | Market | Side | Units | Price (IDR) | Value (IDR) | Unrealised PnL (IDR) | % of value |
|---|---|---|---|---|---|---|---|
| XLE | etfs | buy | 0.1180 | 1,219,646 | 143,970.72 | -6,029.28 | -4.19% |
| XOM | equities | buy | 0.0441 | 3,258,495 | 143,832.73 | -6,167.27 | -4.29% |
| NVDA | equities | buy | 0.0404 | 3,664,560 | 148,010.94 | -1,989.06 | -1.34% |
| GLD | etfs | sell | 0.0225 | 6,558,884 | 147,336.06 | 0.00 | 0.00% |

## Strategy / thesis mapping
- XLE — `XLE-trend-fast10-slow20` (promoted; OOS Sharpe 1.23)
- XOM — `XOM-trend-fast10-slow30` (promoted) plus newly promoted `XOM-trend-fast15-slow20`; position remains long
- NVDA — `NVDA-mean_reversion-entry1-period20` (promoted, hold)
- GLD — `GLD-momentum-lookback30-threshold0` (promoted; short aligns with -1.00 target)

## Action
- Close: **none.** All four positions sit at promoted-strategy targets; desk decisions for the 2026-11-03 run = "skipped / already at target" for each. No risk-limit breach, no kill-switch, no invalidation trigger.
- New promotions today (XLE-trend-fast10-slow20, XOM-trend-fast15-slow20) require no close/rebalance: same symbol target direction/weight already held.
- Cash 693,162.61 (~70.6% of NAV) undeployed; leverage 0.59x inside 2.0x cap.
- Watch: XLE and XOM unrealised losses (-4.2% / -4.3% single-name). Re-evaluate only if strategy exits trigger (crossover / threshold), not on mark-to-market alone.
- Netting the GLD round-trip earlier today: realised PnL -2,374.02, fees 1,799.42.

Nothing changed.

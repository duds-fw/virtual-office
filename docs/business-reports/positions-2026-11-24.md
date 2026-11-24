# Position and portfolio review — 2026-11-24

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1795480929716). Account NAV IDR 929,954.26; cash IDR 928,351.29; gross IDR 271,052.81; leverage 0.29; realised P&L IDR -63,738.22; drawdown 7.00%; 2 open positions. Capital is simulated and all limits are enforced in code. This is a review, not an order.

## AAPL — long 0.02179093985297899 units (equities)

Open because order `ord_mwd8hwod005` bought the exact current size at IDR 6,463,575.25 with reason `AAPL-trend-fast10-slow20: target weight 1.00`. The latest decision for that strategy is `skipped / already at target`, so the position is still its intended long. Backing strategy, exact ID: **`AAPL-trend-fast10-slow20`** (status `promoted`; promotedAt 1795480929381). Mark IDR 6,256,173.28; position value IDR 136,327.90; unrealised **IDR -4,519.48** (about -3.2% of the IDR 140,847.38 entry notional). I would close on a strategy reversal — the same `target weight changed sign` sell recorded in `ord_mwd8hwme003` — or via the orphan-exit path if the strategy is demoted and no longer promoted. A price stop is not specified in the snapshot; none is asserted here.

## GLD — short 0.022847996072243058 units (ETFs)

Open because order `ord_mwokutrj005` sold the exact current size at IDR 6,120,721.98 with reason `GLD-momentum-lookback30-threshold0: target weight -1.00`, placed just after that strategy's promotion (promotedAt 1795154863611). The latest decision is `skipped / already at target`. Backing strategy, exact ID: **`GLD-momentum-lookback30-threshold0`** (status `promoted`). Mark IDR 5,896,574.81; position value IDR 134,724.92; unrealised **IDR +5,121.31** (about +3.7% of the IDR 139,846.23 entry notional), favourable because the short is below its entry price. I would close when momentum flips the target weight back to positive — the `target weight changed sign` cover pattern in `ord_mw0eheuq001` — or on demotion/orphan exit, as previously executed in `ord_mwe95qfj003`.

## Orphan-strategy finding

None. Both open positions have a currently promoted strategy with a matching entry order and symbol. Historical orphan exits for IWM, XOM, NVDA and GLD are visible in the order log, so the desk already applies the rule that the risk engine will not open an unsupported position. No unsupported position is open in this snapshot.

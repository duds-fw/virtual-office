# Standing execution-book patrol — 2026-11-26 02:42

Source: `/home/stocks/state/business-snapshot.json` (date 2026-11-26, generatedAt 1795632129900). Account: NAV IDR 933,396.19; cash IDR 933,411.28; gross IDR 281,307.46; leverage 0.30; realised P&L IDR -63,738.22; drawdown 6.66%; 2 open positions. Capital is simulated and all limits are enforced in code. This is a review, not an order.

## Open positions

1. **AAPL — long 0.02179093985297899 units (equities).** Mark IDR 6,454,342.03; value IDR 140,646.18; unrealised P&L IDR -201.20 (about -0.14% of entry). Backing strategy `AAPL-trend-fast10-slow20` is `promoted` (promotedAt 1795632129532). Latest desk decision for it: `skipped / already at target`. Entry order `ord_mwd8hwod005` (buy at IDR 6,463,575.25, reason `target weight 1.00`). No exit signal present.

2. **GLD — short 0.023709775007278763 units (ETFs).** Mark IDR 5,932,628.05; value IDR 140,661.28; unrealised P&L IDR +4,255.09 (about +3.0% favourable, short below entry). Backing strategies `GLD-momentum-lookback30-threshold0` and `GLD-momentum-lookback30-threshold0-02` are both `promoted`. Latest desk decisions: `skipped / already at target` for both. Entry via `ord_mwokutrj005` (sell at IDR 6,120,721.98, `target weight -1.00`), topped up by `ord_mwu2xtwj001` (sell 0.00086 units, `target weight -1.00`).

## What I would close

Nothing. Both positions are at their intended target weights under currently promoted strategies; the desk's own decisions this run are `skipped / already at target` for AAPL and both GLD momentum variants, with no `target weight changed sign` or orphan-exit trigger recorded. Neither position is unsupported (no orphan exits needed), and no position breaches the risk limits (maxPositionPct 0.20, maxGrossExposurePct 1.00, maxLeverage 2.00, maxDrawdownPct 0.25). AAPL's small unrealised loss (-IDR 201) is inside normal noise and does not justify a discretionary close ahead of the strategy's own reversal signal. GLD's short is profitable and remains at target.

## Orphan-strategy check

None. Both symbols have a currently promoted strategy with a matching entry order. Historical orphan exits (IWM, XOM, NVDA, GLD) remain visible in the order log but none is open now.

Conclusion: no change to the execution book this patrol.
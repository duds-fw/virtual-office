# Standing compliance patrol — 2026-11-24 10:22

## Scope and standing notice

This office is an AI research and simulated-trading organisation. It is not a licensed broker, investment adviser or fund manager. All capital is simulated IDR; no client money, custody or live execution is involved.

## What was checked

Snapshot dated 2026-11-24 (generatedAt 1795486929714): account, 2 open positions, 27 orders and 27 matching fills, refusals/refusalCount, 6 decision records, promotion records and strategy promotion status.

No order or fill is recorded in the current intake window: the newest order is `ord_mwq1q9c9009` (IWM sell, filled at 1795243670217), an orphan exit for a non-promoted IWM mean-reversion strategy. It is marked `reduceOnly: true`, postPositionPctOfNav 0, with no risk warnings. Because it reduces risk, the absence of a promoted backing strategy is acceptable.

## Findings

- **Risk actually held:** AAPL long 0.02179093985297899 units, value IDR 136,327.90, unrealised −IDR 4,519.48; GLD short 0.022847996072243058 units, value IDR 134,724.92, unrealised +IDR 5,121.31. NAV IDR 929,954.26, cash IDR 928,351.29, gross IDR 271,052.81, net IDR 1,602.98, leverage 0.2915, open positions 2. Limits (gross 1.0, leverage 2, drawdown 0.25, positions 6) are not breached; drawdown 7.00%, kill switch off, tradesToday 0.
- **Promotions:** six strategies are promoted — XOM-trend-fast10-slow30, GLD-momentum-lookback30-threshold0, AAPL-trend-fast10-slow20, CL-mean_reversion-entry1-period10, XMRUSD-mean_reversion-entry2-period30, GLD-momentum-lookback30-threshold0-02. Only AAPL and GLD risk is held; the other four carry no position.
- **Promotion backing:** every risk-opening entry names a strategy in its reason; where the snapshot records a `backingStrategy` in risk approval it points to a promoted strategy. No unbacked risk-opening order was found.
- **Exit discipline:** every risk-reducing exit in the order history carries `reduceOnly: true` with no warnings; entries carry `reduceOnly` null/false as appropriate.
- **Cause citation:** all 27 orders and all 6 decisions state a reason.
- **Record hygiene:** `refusals` is empty and `refusalCount` is 0, but `decisions` records action `refused` for CL-mean_reversion-entry1-period10 with cause “data integrity: 30.2% of expected sessions missing”. This is a record-hygiene observation, not a cash mismatch. No CL order was placed.

## Conclusion

No compliance breach or unexplained cash movement found. One record-hygiene item is noted for follow-up.

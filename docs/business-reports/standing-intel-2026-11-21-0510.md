# Standing intelligence — 2026-11-21 05:10

Standing intelligence refresh for standing task task_elpcn8. This is a read-only
patrol: no limit was loosened and no order was placed by this patrol.

## Source used
- Snapshot: business-snapshot.json, date 2026-11-21, generatedAt **1795208830818**.
- Market feed: business-market.json, date 2026-11-21, generatedAt **1795208830799**.
- Bars run to 2026-11-19 (equities/ETFs/crypto) and 2026-11-20 (FX).

## Markets that moved most
These are **market returns from the feed's ret1d / ret5d / ret20d fields — NOT
book P&L.** They describe instrument price action, not this account's result.

- 1-day declines: AMZN -3.87%, GOOGL -3.46%, NVDA -3.30%, META -3.27%.
- 1-day gain: JPYUSD +0.84% (the largest positive 1d move across the feed).
- 5-day: NVDA -12.21% (largest decline); SOLUSDT +4.08% (largest gain).
- 20-day declines: NVDA -31.21%, SOLUSDT -24.10%, ETHUSDT -21.74%, BTCUSDT -19.88%.
- Broad risk tape was down: SPY ret1d -1.96%, QQQ -2.19%, IWM -2.18%.

NVDA is the standout on every horizon; the crypto complex is the weakest on the
20-day view. No instrument breached its maxMoveLimitPct, and the only non-tradable
entries remain CL (missing sessions) and GC (no cached series).

## Standing positions
NAV 931,748.83 IDR; 3 open positions; gross 418,651.63; leverage 0.45x.
Notional is the position value in IDR; % of NAV uses the snapshot NAV.

- AAPL — buy — notional 138,959.16 IDR — 14.91% of NAV.
- GLD — sell — notional 139,846.23 IDR — 15.01% of NAV.
- IWM — buy — notional 139,846.23 IDR — 15.01% of NAV.

## One thing that changed since the last report
The prior tick's source timestamp was ~1795192630756. Both files now carry a
fresh generatedAt (~1795208830xxx), about 4.5 hours later: the sources were
regenerated. Beyond that refresh, nothing material changed in the trading record:
no new orders or fills are present (latest order createdAt 1795154863696) and the
same three positions stand. So the change is the source timestamp refresh; the
book itself is unchanged.

## Boundaries
Live trading OFF. Real capital OFF. External publishing OFF. Simulated/paper
trading only. This desk is not a licensed broker, adviser or fund manager.

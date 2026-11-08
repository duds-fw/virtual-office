Standing liquidity patrol — 2026-11-09

Spread/liquidity inputs: source market feed contains tradability and session-integrity flags only; no quote-spread deltas or order-book depth.
Read: AAPL, MSFT, NVDA, AMZN, GOOGL, META, JPM, XOM, SPY, QQQ and the rest (26 of 28) remain tradable with 10 missing sessions, a longest hole of 1 day, and 3-day staleness; GLD also tradable with the same profile.
Exceptions worth notice: CL is non-tradable (6-day-old series, 45 missing sessions / 31% missing); GC has no cached series and is non-tradable.
Clear: no liquidity event, quote gap, or spread anomaly signaled in the sourced snapshots; do not trade CL or GC until their series recover.

Source
- /home/stocks/state/business-market.json
- /home/stocks/state/business-snapshot.json
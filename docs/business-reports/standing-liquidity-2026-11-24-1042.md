# Standing Liquidity Patrol — 2026-11-24 10:42

**Verdict: one-line clear — no spread or liquidity change was measurable; this is a control finding, not a market observation.** No trade is named in this patrol.

## What was checked

Sources (read-only): `/home/stocks/state/business-market.json` (date 2026-11-24, generatedAt 1795488129723) and `/home/stocks/state/business-snapshot.json` (date 2026-11-24, generatedAt 1795488129746).

- **Instruments present:** 29 symbols — equities 8 (AAPL, MSFT, NVDA, AMZN, GOOGL, META, JPM, XOM), ETFs 6 (SPY, QQQ, IWM, XLK, XLE, GLD), indices 2 (COMP, NDX), FX 5 (EURUSD, JPYUSD, GBPUSD, SGDUSD, AUDUSD), crypto 4 (BTCUSDT, ETHUSDT, SOLUSDT, XMRUSD), futures 4 (BTCUSDT-PERP, ETHUSDT-PERP, CL, GC).
- **Integrity verdicts:** 27 instruments `tradable: true` with empty `reasons`; the `gaps` array is empty. Two remain excluded as untradable: **CL** (futures/commodity, alphavantage — 114 bars, 2026-06-12 to 2026-11-23, 51 missing sessions, reason "30.9% of expected sessions missing") and **GC** (futures, alphavantage — 0 bars, reason "no cached series").
- **Ledger order types:** 28 orders, every one `type: market`, `status: filled`, `source: desk`; 28 matching fills, each with one `priceIdr` only. No bid, ask, depth, volume or spread is recorded anywhere in either file.
- **Account context:** NAV 929,940.53 simulated IDR, 2 open positions (AAPL long, GLD short), `risk.tradesToday` 1, kill switch off. Amounts are simulated IDR.

## Control finding

There is no simulation mechanism for market making. Every ledger order is a market order with one price per fill, and the market file exposes only `last`, `ret1d`/`ret5d`/`ret20d`, `maxMovePct` and data-gap counters. Neither source contains spread, bid, ask, depth or volume. A spread or liquidity change therefore **cannot be measured** from the available data; price returns were not used as a proxy and no number was invented. No instrument-level liquidity verdict beyond the recorded integrity verdicts is supportable.

**Action:** keep CL and GC excluded as untradable. This patrol will remain unmeasurable for spread/liquidity until a source supplies bid/ask or depth; no change merits notice.

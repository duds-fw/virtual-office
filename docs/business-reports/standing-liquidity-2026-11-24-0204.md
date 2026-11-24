# Standing liquidity patrol — 2026-11-24 02:04

**Result: clear, with a control limitation.** No spread or liquidity change is measurable from the two state files archived for this patrol. Nothing in the available data merits a notice of deterioration or improvement. All amounts in the snapshot are simulated capital denominated in IDR.

## What was checked

- **Instrument coverage.** `/home/stocks/state/business-market.json` (date 2026-11-24, generated at 1795485729715) lists 29 instruments: 8 equities (AAPL, MSFT, NVDA, AMZN, GOOGL, META, JPM, XOM), 6 ETFs (SPY, QQQ, IWM, XLK, XLE, GLD), 2 indices (COMP, NDX), 5 FX pairs (EURUSD, JPYUSD, GBPUSD, SGDUSD, AUDUSD), 4 spot crypto (BTCUSDT, ETHUSDT, SOLUSDT, XMRUSD) and 4 futures (BTCUSDT-PERP, ETHUSDT-PERP, CL, GC). The `gaps` array is empty.
- **Integrity verdicts.** 27 of 29 instruments carry `tradable: true` with empty `reasons`. Two are integrity failures and must be treated as untradable: **CL** (`bars` 113, `missingSessions` 49, reason "30.2% of expected sessions missing") and **GC** (`bars` 0, reason "no cached series"). These verdicts are unchanged in the archived files; they are recorded here as standing exclusions, not as a new liquidity event.
- **Ledger order types.** `/home/stocks/state/business-snapshot.json` (generated at 1795485729734) records 27 orders and 27 matching fills. Every order has `type: "market"` and `status: "filled"`; there are no open or working orders. Each fill carries one `priceIdr` and one `units` value. Account state: NAV 929,954.26 IDR, cash 928,351.29 IDR, gross 271,052.81 IDR, leverage 0.29, 2 open positions (AAPL buy, GLD sell), `tradesToday` 0, kill switch off.

## Control finding

There is no simulation mechanism for market making in this system. Neither source file contains a bid, an ask, a spread, quoted depth, volume or any order-book field: the market file carries last price and return statistics plus `bars` (bar counts, not volume), and the ledger carries only single-price market fills. A spread or liquidity change therefore **cannot be measured or compared** between intakes from this data. No proxy has been substituted and no number has been invented. Closing this finding requires a data source that publishes bid/ask or depth; until then this patrol can only confirm instrument coverage, integrity verdicts and ledger order types, and must report "not measurable" rather than "no change" on spread and liquidity.

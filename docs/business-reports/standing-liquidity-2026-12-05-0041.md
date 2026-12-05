# Standing liquidity patrol — 2026-12-05 00:41

Source: `/home/stocks/state/business-market.json` — `date` 2026-12-05, `generatedAt` 1796408225028 (2026-12-04T18:17:05Z = 2026-12-05 01:17:05 UTC+7, i.e. the file on disk was regenerated 36 min after this patrol's timestamp), 29 instruments, top-level `gaps: []`. Book side: `/home/stocks/state/business-snapshot.json` (`date` 2026-12-05, `generatedAt` 1796408225048). Previous patrol: `standing-liquidity-2026-12-03-0134.md`.

## 1. Finding

**There is no liquidity change to report.** The file still carries no quote, bid/ask, spread, depth, order-book or turnover field for any instrument, so nothing about liquidity can be measured from it, and no market-making quote can be priced from it.

What did move is coverage only:

- One more session of bars for most series (vs the 2026-12-03 01:34 patrol): nasdaq 306 → 308, frankfurter 311 → 314, binance 1022 → 1024, binance_perp 1022 → 1024, kraken XMRUSD 730 → 732, alphavantage CL 119 → 121.
- Last-bar dates: 16 nasdaq series to 2026-12-03, 5 frankfurter series to 2026-12-04, binance/perp/XMRUSD/CL to 2026-12-03.
- `ageDays`: 2 on the 23 series whose last bar is 2026-12-03 (16 nasdaq + 3 binance + 2 perp + 1 kraken + CL), 1 on the 5 frankfurter series.
- The same 2 instruments are excluded, for the same 2 reasons. CL's reason text moved from `"31.2% of expected sessions missing"` to `"30.9% of expected sessions missing"` — that is CL gaining 2 bars (119 → 121) while `missingSessions` stayed at 54, so the expected-session denominator grew (173 → 175) and the share fell. It is a coverage ratio, not a liquidity reading.
- The book drifted down: NAV 937,622 → 930,109 IDR, gross 284,443 → 282,468 IDR.

## 2. Coverage evidence

29 rows. **28 carry a usable price history** (`bars` > 0 together with `from`, `to`, `last` and `ageDays`); **1 row (GC) carries none** — it has `bars: 0` and no `from`, `to`, `last`, `ageDays`, `assetClass`, `missingSessions`, `longestHole` or `longestFlatRun`.

`tradable: true` on 27 rows, `tradable: false` on 2. Top-level `gaps: []`.

| provider: symbols | n | bars | missing | longestHole | ageDays |
|---|---|---|---|---|---|
| nasdaq: AAPL, MSFT, NVDA, AMZN, GOOGL, META, JPM, XOM, SPY, QQQ, IWM, XLK, XLE, GLD, COMP, NDX | 16 | 308 | 11 | 1 | 2 |
| frankfurter: EURUSD, JPYUSD, GBPUSD, SGDUSD, AUDUSD | 5 | 314 | 6 | 2 | 1 |
| binance: BTCUSDT, ETHUSDT, SOLUSDT | 3 | 1024 | 0 | 0 | 2 |
| kraken: XMRUSD | 1 | 732 | 0 | 0 | 2 |
| binance_perp: BTCUSDT-PERP, ETHUSDT-PERP | 2 | 1024 | 0 | 0 | 2 |
| alphavantage: CL, GC | 2 | 121 / 0 | 54 / absent | 3 / absent | 2 / absent |

- **Excluded — CL** (market futures, provider alphavantage, assetClass commodity): `tradable: false`, reason string exactly `"30.9% of expected sessions missing"`. It does carry `bars` 121, `from` 2026-06-12, `to` 2026-12-03, `last` 98.46, `ageDays` 2, `missingSessions` 54, `longestHole` 3.
- **Excluded — GC** (market futures, provider alphavantage): `tradable: false`, reason string exactly `"no cached series"`. It carries no `assetClass`, no `from`/`to`, no `last`, no `ageDays`, no `missingSessions`, no `longestHole`, no `longestFlatRun`, no return or max-move fields — only `bars: 0`. The cache directory agrees: `/home/stocks/state/market/` holds `alphavantage-CL.json` and `alphavantage-XAUUSD.json` (spot gold, not an instrument in this file) but no GC file.
- 11 rows carry a single flat bar (`longestFlatRun` 1): JPM, XOM, SPY, XLK, XLE, GLD, EURUSD, GBPUSD, SGDUSD, AUDUSD, SOLUSDT.
- One limit breach passes on corroboration: NVDA `maxMovePct` 0.3148 exceeds `maxMoveLimitPct` 0.3 (2026-11-23) but carries `moveCorroboration` (`rangeOk` true, `volumeMultiple` 6.576) and stays `tradable: true`.

## 3. What the file cannot evidence

- **No liquidity field exists at all.** A grep of `business-market.json` for `spread|bid|ask|depth|orderBook|quote|liquidity|volume|turnover|queue|maker|fill` hits only `maxMoveLimitPct` and NVDA's single `moveCorroboration` block (`volume` 782,593,300, `medianVolume` 119,001,150, `volumeMultiple` 6.576 — one bar, 2026-11-23). The same grep on `business-snapshot.json` for `spread|bid|ask|depth|quote|liquidity|maker|limitPrice|resting|volume` returns **no matches**. So for all 29 instruments there is no quoted bid or ask, no spread, no size at the top of book, no depth, no order book, no queue position, no fill probability, no adverse-selection measure and no per-bar turnover series.
- **Rows are not uniform.** 28 rows carry the full key set; GC's row is an 8-key stub. A "count of usable rows" is therefore only well defined once the schema is fixed — today it is 28 usable against 1 stub, and any consumer that reads `last` or `ageDays` unconditionally will fail on GC.
- **Exclusions carry no rule id and no timestamp.** `reasons` is an array of free-text strings — `"30.9% of expected sessions missing"`, `"no cached series"` — with no rule identifier, no severity, no evaluated threshold, no check name and no evaluation time. The `tradable: false` verdict cannot be dated, attributed to a rule, or re-derived by a later patrol except by string-matching prose.
- `ageDays` is calendar staleness of the last bar, not a quote-quality measure. `bars`, `missingSessions`, `longestHole` and `longestFlatRun` are history-quality measures. Coverage is not liquidity.
- The one thing the office already has per bar is OHLCV: `/home/stocks/state/market/nasdaq-AAPL.json` stores `o,h,l,c,v` per day. `business-market.json` drops the `v` column entirely, and a directory-wide grep for bid/ask/spread/depth/order-book keys across `/home/stocks/state/market/` returns nothing. Even the volume already cached does not reach the file a patrol reads.

## 4. What this means for the book

- Capital 1,000,000 IDR. NAV 930,108.74; cash 934,359.46; gross 282,467.60 = **30.37% of NAV**; the file's `leverage` field reads 0.3023 (30.23% — that is `committedNotional` 281,161.20 ÷ NAV, not gross ÷ NAV); net -4,250.72; realized PnL -57,037.74; fees 8,069.24; drawdown 6.99% against the 25% ceiling.
- Positions: **AAPL buy** 139,108.44 IDR = 14.96% of NAV (unrealised -1,738.94) and **GLD sell** 143,359.16 IDR = 15.41% of NAV (unrealised -3,045.34) — **2 open positions against `maxOpenPositions` 6**. `tradesToday` 0 of `maxDailyTrades` 20. `killSwitch` false. Both holdings sit under the 20%-of-NAV one-instrument limit; gross sits under the 100% whole-book limit; leverage sits under 2x.
- **The simulation has no market-making mechanism, so a liquidity constraint cannot be measured from this file and no fill-quality claim can be made from it.** The snapshot holds 30 orders, all `type: "market"`, all `status: "filled"`, all `source: "desk"` — there is no resting quote anywhere and no field able to hold one; the strategy records carry `trend`, `momentum` and `mean_reversion` types and no market-making type. Without a quote, a spread, a fill model and an inventory rule there is nothing to measure: spread paid, fill probability, queue position, adverse selection and inventory risk are all unobservable from this data.
- What the evidence does support is a statement about coverage, not liquidity. Both holdings are marked on 2026-12-03 closes (`last` AAPL 346.85, GLD 342.82), two calendar days old, with no quote behind the mark. AAPL and GLD are nasdaq series with `missingSessions` 11, and GLD's series carries one flat bar — thin *history*, which is not a claim about thin *trading*.
- **Nothing in these files licenses adding a market-making position, and none is proposed.** Simulated capital only: no live trading, no real capital, no live broker, nothing resting, no order placed.

## 5. What would have to change

For this patrol to measure liquidity instead of counting sessions, the office would need:

1. **A quote and depth source the office does not have.** The providers in use return daily bars; a market-making measure needs quoted bid and ask, spread, size at the top of book and depth. Until a provider that carries them is added, this patrol can only ever report coverage.
2. **Surface the volume already cached.** `/home/stocks/state/market/*.json` stores per-bar `v`; `business-market.json` would need a per-bar turnover series (with each provider's `v` semantics stated) and a declared spread proxy, so the summary carries a liquidity-bearing column rather than only bar counts.
3. **A uniform instrument row.** GC's stub should carry the same key set as every other row — explicit nulls, or a `hasSeries: false` flag — so "usable rows" is a well-defined count instead of a count of whichever keys happen to exist.
4. **A machine-readable exclusion record.** Each refusal needs a rule id, the threshold and the evaluated value, and an evaluation timestamp alongside the human-readable string, so a patrol can tell a rule from a note and can date a verdict.
5. **An order type that can rest.** The snapshot would need to hold a non-`market` order (a resting quote) plus a fill/queue model, otherwise there is no market-making mechanism for a patrol to monitor, and this file will keep reporting what it reports today.

This is an observation for the office. This patrol changed no file other than this report.

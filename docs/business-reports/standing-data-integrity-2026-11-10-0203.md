# Standing Data-Integrity Patrol — 2026-11-10 02:03

Source: `/home/stocks/state/business-market.json` (generatedAt 1794246806034, date 2026-11-10). Cross-check: `/home/stocks/state/business-snapshot.json` (generatedAt 1794246806066; NAV 942,086.59 IDR, 3 open positions, 0 trades today). Prior patrol for delta: `standing-data-integrity-2026-11-10-0121.md` (generatedAt 1794244495162). Universe size: 28 instruments.

## Verdict summary

- `data_ok=true`: 26 instruments (tradable=true, reasons=[]).
- `data_ok=false`: 2 instruments (CL, GC).

Passing instruments by group: equities 8 (AAPL, MSFT, NVDA, AMZN, GOOGL, META, JPM, XOM); ETFs 6 (SPY, QQQ, IWM, XLK, XLE, GLD); indices 2 (COMP, NDX); FX 5 (EURUSD, JPYUSD, GBPUSD, SGDUSD, AUDUSD); crypto spot 3 (BTCUSDT, ETHUSDT, SOLUSDT); crypto perpetuals 2 (BTCUSDT-PERP, ETHUSDT-PERP).

Failing instruments:
- CL (futures, alphavantage, USD): tradable=false; reasons=["last bar 2026-11-03 is 7 days old", "31.0% of expected sessions missing"]; last=95.62; bars=100; from=2026-06-12; to=2026-11-03; missingSessions=45; longestHole=3; longestFlatRun=0; ageDays=7.
- GC (futures, alphavantage, USD): tradable=false; reasons=["no cached series"]; bars=0; no from/to/last/max-move/missing-session fields.

No instrument is flagged mock in the current market snapshot. The only excluded/non-tradable symbols are CL and GC, both of which are blocked from trading by their own reasons strings.

## Excluded, mock, and non-tradable symbols

- CL is untradable but present in the universe; its last usable close (95.62, 2026-11-03) is 7 calendar days stale, and 31.0% of expected sessions are missing. Any strategy that could target CL is effectively excluded until the series refreshes.
- GC is untradable because it has no cached series at all (bars=0). It cannot be priced, valued, or traded, and it has no last price in `business-market.json`.
- All 26 passing instruments report `tradable=true` with empty reasons, so no other symbol is currently excluded or marked non-tradable.
- No symbol is explicitly marked mock. The only data-integrity exclusions are the two Alphavantage futures symbols above; nothing else in the universe resembles a placeholder or fixture series.
- Desk decisions in `business-snapshot.json` exclude some strategy executions for operational reasons (`below the notional floor` for XLE-trend-fast10-slow20, JPM-mean_reversion-entry1-period30, and IWM-mean_reversion-entry1-5-period10; `already at target` for XOM, GLD, NVDA, and XOM variants), but those are not data-integrity exclusions and all referenced symbols have passing market data.

## Stale prices

- Stale price detected: CL only, last=95.62 at 2026-11-03, ageDays=7. This is the only price older than the expected daily refresh boundary.
- All other daily assets have last bars dated 2026-11-06 and ageDays=4. Given the snapshot date 2026-11-10 (Tuesday) and the 2026-11-06 (Friday) close, this 4-day boundary is the expected weekend/holiday gap for NASDAQ and Frankfurter daily series; it is not treated as stale.
- Crypto spot and perpetuals have last bars dated 2026-11-09 with ageDays=1, consistent with a daily close through Monday.
- No price is available for GC, so it cannot be evaluated for staleness; it must be treated as unpriced rather than stale.
- Maximum single-session moves remain inside configured limits for every instrument with data: equities/ETFs/indices <=0.155 within 0.3; FX <=0.02562 within 0.05; crypto <=0.24398 within 0.5. No anomalous jump is indicated by `maxMovePct` or `maxMoveAt`.

## Source and resolution checks

- Provider routing is stable: nasdaq (16), frankfurter (5), binance (5: 3 spot + 2 perpetual), alphavantage (2).
- Market grouping matches provider/type expectations: equities, ETFs, and indices via nasdaq; FX via frankfurter; crypto spot via binance; crypto perpetuals via binance_perp; CL and GC via alphavantage.
- Bar counts and coverage: nasdaq 290 bars from 2025-09-15 to 2026-11-06 with 10 missing sessions and longestHole=1; frankfurter 294 bars from 2025-09-15 to 2026-11-06 with 6 missing sessions and longestHole=2; binance 1000 bars from 2024-02-14 to 2026-11-09 with 0 missing sessions and longestHole=0; binance_perp 1000 bars over the same range with 0 missing sessions; alphavantage CL 100 bars from 2026-06-12 to 2026-11-03; GC 0 bars.
- Resolution is daily for all series that have cached data; no hourly or intraday resolution discrepancies are present in the market file.
- Currency resolution is consistent: USD for all non-crypto instruments, including equities, ETFs, indices, FX quotes, and commodity futures; USDT for crypto spot and perpetuals. No mixed-currency instrument appears.
- Top-level `gaps` is empty, so no cross-instrument gap record is currently open.
- all 3 open positions and their traded symbols map to passing market rows: XOM (equities), NVDA (equities), GLD (ETFs). No position references a failing, excluded, or unpriced symbol.

## Anomalies

1. CL has assetClass="crypto" while its market is "futures" and its symbol is a crude-oil contract (CL) priced in USD via alphavantage. This is a metadata/classifier mismatch and should be corrected to a commodity/futures-underlying classification.
2. GC has no `assetClass` field at all, and also lacks from/to/last/max-move/missing-session fields because bars=0. Its metadata is therefore incomplete, not merely empty data.
3. CL has the largest integrity failure in the universe: 7-day age plus 31.0% missing expected sessions (45 of the expected cadence), while every other instrument has at most a 4-day age and no more than a 2-session hole.
4. Several instruments show longestFlatRun=1 (JPM, XOM, XLE, SPY, XLK, GLD, EURUSD, GBPUSD, SGDUSD, AUDUSD, SOLUSDT), indicating one repeated close in the recent series. These values are below any configured flat-run threshold and do not indicate locked prices, but they should remain monitored.
5. The alphavantage futures pair is the only provider with both a stale series (CL) and an empty series (GC); all other providers return full, recent, gap-free data.
6. No new failing instruments appeared versus the prior patrol. The generatedAt advanced by 2,310,872 ms, and the same 26-pass / 2-fail result holds. No new gaps, no new missing series, and no change in tradability were introduced.

## Next actions

1. Retry the CL daily series fetch from alphavantage before the next business session; if it remains 7+ days stale, mark CL inactive and remove it from strategy candidate generation until refreshed.
2. Fetch or initialise the GC cached series (bars=0, no last price). Keep GC non-tradable until at least one full cached bar set is available, and retain the metadata fields once fetched.
3. Correct CL assetClass from "crypto" to the appropriate commodity/futures-underlying label, and add assetClass (and from/to/last when populated) to the GC record so it matches the rest of the universe.
4. Continue treating CL and GC as non-tradable/excluded for all positioning and risk checks; the rest of the universe remains usable.
5. Re-run this patrol after the next provider refresh and confirm that the six 1-close flat runs and the CL/GC failures either resolve or are explicitly accepted as operational noise.
6. No code, board, or commit action is required from this report; it is a standing patrol note only.
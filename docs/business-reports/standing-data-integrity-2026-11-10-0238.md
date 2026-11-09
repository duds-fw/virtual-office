# Standing Data-Integrity Patrol — 2026-11-10 02:38

Source: `/home/stocks/state/business-market.json` (generatedAt 1794249186751, date 2026-11-10). Cross-check: `/home/stocks/state/business-snapshot.json` (generatedAt 1794249186775; NAV 942,086.59 IDR; 3 open positions; 0 trades today). Prior patrol: `standing-data-integrity-2026-11-10-0225.md` (generatedAt 1794248604610 / 1794248604652). Universe: 28 instruments.

## Verdict summary

- `tradable=true` with empty `reasons`: 26 instruments.
- Non-tradable: 2 instruments (CL, GC).
- Passing by group: equities 8 (AAPL, MSFT, NVDA, AMZN, GOOGL, META, JPM, XOM); ETFs 6 (SPY, QQQ, IWM, XLK, XLE, GLD); indices 2 (COMP, NDX); FX 5 (EURUSD, JPYUSD, GBPUSD, SGDUSD, AUDUSD); crypto spot 3 (BTCUSDT, ETHUSDT, SOLUSDT); crypto perpetuals 2 (BTCUSDT-PERP, ETHUSDT-PERP).
- Failing:
  - CL (futures, alphavantage, USD): untradable; last bar 2026-11-03 is 7 days old (last=95.62, ageDays=7); 31.0% of expected sessions missing (missingSessions=45); bars=100, from 2026-06-12 to 2026-11-03; longestHole=3; longestFlatRun=0.
  - GC (futures, alphavantage, USD): untradable; no cached series (bars=0); no from/to/last/max-move/missing-session fields; assetClass missing.

No symbol is marked mock or excluded beyond CL and GC. Desk skips ("below the notional floor" / "already at target") reference only passing symbols (XLE, XOM, GLD, NVDA, JPM, IWM), all backed by valid market rows.

## Stale prices

Only one stale price: CL, last=95.62 at 2026-11-03, ageDays=7, blocks all positioning. All other daily series base at 2026-11-06 (ageDays=4 on nasdaq/frankfurter rows), the expected weekend gap from Tuesday 2026-11-10, so not stale. Crypto spot/perpetuals base at 2026-11-09 (ageDays=1), consistent with a Monday close. GC has no price and is treated unpriced, not stale. Single-session moves remain inside configured limits everywhere (max 0.155 within 0.3 equities/ETFs; 0.0256 within 0.05 FX; 0.244 within 0.5 crypto; 0.0427 within 0.5 CL); no anomalous jump indicated by maxMovePct/maxMoveAt.

## Source and resolution checks

Provider routing stable: nasdaq 16, frankfurter 5, binance 3 spot, binance_perp 2, alphavantage 2. Market grouping matches provider/type: equities/ETFs/indices via nasdaq; FX via frankfurter; crypto spot via binance; perpetuals via binance_perp; CL/GC via alphavantage. Bar coverage: nasdaq 290 bars 2025-09-15→2026-11-06 (missingSessions=10, longestHole=1); frankfurter 294 2025-09-15→2026-11-06 (6, 2); binance 1000 2024-02-14→2026-11-09 (0, 0); binance_perp 1000 same range (0, 0); alphavantage CL 100 2026-06-12→2026-11-03 (45, 3); GC 0. Resolution is daily across all cached series; no intraday mismatch. Currency consistent: USD for all non-crypto (including FX quotes and commodity futures), USDT for crypto spot/perpetuals; no mixed-currency row. Top-level `gaps` empty. Open positions (XOM, NVDA, GLD) all map to passing rows; no position references a failing or unpriced symbol. Snapshot state consistent: NAV 942,086.59 IDR, gross 425,638.53, leverage 0.452, realized PnL -23,689.54, drawdown 5.79%, 14 filled orders, 0 trades today, kill switch off.

## Anomalies

1. CL carries assetClass="crypto" for a crude-oil futures contract fetched via alphavantage on USD commodity data — classifier mismatch; label should be commodity/futures-underlying.
2. GC has no assetClass and no from/to/last/max-move/missing-session fields (bars=0); incomplete metadata, not merely empty data.
3. CL is the largest integrity failure in the universe: 7-day age plus 31.0% missing expected sessions, while no other instrument exceeds 4 days or a 2-session hole.
4. Eleven instruments show longestFlatRun=1 (JPM, XOM, SPY, XLK, XLE, GLD, EURUSD, GBPUSD, SGDUSD, AUDUSD, SOLUSDT) — one repeated close each; below any flat-run threshold, no locked price, but monitor.
5. The alphavantage futures pair is the only provider with both a stale (CL) and an empty (GC) series; all other providers return full, recent, gap-free data.
6. No change versus the prior patrol: generatedAt advanced 582,141 ms; same 26/2 split, same two failures, no new gaps or tradability changes. Snapshot NAV, positions, and orders unchanged.

## Next actions

1. Retry the CL daily fetch from alphavantage before the next business session; if it remains 7+ days stale, mark CL inactive and exclude it from strategy candidate generation.
2. Fetch or initialise the GC cached series (bars=0, no last price); keep GC non-tradable until at least one full bar set exists and metadata fields are populated.
3. Correct CL assetClass from "crypto" to the appropriate commodity/futures-underlying label; add assetClass and from/to/last to the GC record once populated.
4. Continue treating CL and GC as non-tradable/excluded for positioning and risk; the remaining 26 instruments stay usable.
5. Re-run this patrol after the next provider refresh and confirm the 11 single-close flat runs and the CL/GC failures either resolve or are explicitly accepted as operational noise.
6. No code, board, or commit action required; this is a standing patrol note only.

# Standing Data-Integrity Patrol — 2026-11-10 03:15

Source: `/home/stocks/state/business-market.json` (generatedAt 1794251283919, date 2026-11-10). Cross-check: `/home/stocks/state/business-snapshot.json` (generatedAt 1794251283942; NAV 942,086.59 IDR; 3 open positions; 0 trades today). Prior patrol: `standing-data-integrity-2026-11-10-0255.md` (generatedAt 1794250385807). Universe: 28 instruments.

## Verdict summary

- `tradable=true` with empty `reasons`: 26 instruments.
- Non-tradable: 2 instruments (CL, GC).
- Passing by group: equities 8 (AAPL, MSFT, NVDA, AMZN, GOOGL, META, JPM, XOM); ETFs 6 (SPY, QQQ, IWM, XLK, XLE, GLD); indices 2 (COMP, NDX); FX 5 (EURUSD, JPYUSD, GBPUSD, SGDUSD, AUDUSD); crypto spot 3 (BTCUSDT, ETHUSDT, SOLUSDT); crypto perpetuals 2 (BTCUSDT-PERP, ETHUSDT-PERP).
- Failing:
  - CL (futures, alphavantage, USD): untradable; last bar 2026-11-03 is 7 days old (last=95.62, ageDays=7); 31.0% of expected sessions missing (missingSessions=45); bars=100, from 2026-06-12 to 2026-11-03; longestHole=3; longestFlatRun=0.
  - GC (futures, alphavantage, USD): untradable; no cached series (bars=0); no from/to/last/max-move/missing-session fields; assetClass missing.

No symbol is marked mock or excluded beyond CL and GC. Desk skips ("below the notional floor" / "already at target") reference only passing symbols (XLE, XOM, GLD, NVDA, JPM, IWM), all backed by valid market rows.

## Full instrument roll (28)

- AAPL 342.37 age4 bars290 | MSFT 530.61 age4 | NVDA 186.64 age4 | AMZN 259.30 age4 | GOOGL 284.78 age4 | META 610.15 age4 | JPM 334.49 age4 (flat1) | XOM 165.87 age4 (flat1)
- SPY 735.29 age4 (flat1) | QQQ 656.10 age4 | IWM 273.67 age4 | XLK 164.74 age4 (flat1) | XLE 61.62 age4 (flat1) | GLD 372.52 age4 (flat1)
- COMP 24579.42 age4 | NDX 26989.99 age4
- EURUSD 1.1165 age4 (flat1, hole2) | JPYUSD 0.0063161 age4 (hole2) | GBPUSD 1.3385 age4 (flat1, hole2) | SGDUSD 0.78028 age4 (flat1, hole2) | AUDUSD 0.68708 age4 (flat1, hole2)
- BTCUSDT 74754.01 age1 bars1000 | ETHUSDT 2124.29 age1 | SOLUSDT 86.61 age1 (flat1)
- BTCUSDT-PERP 74726.10 age1 | ETHUSDT-PERP 2123.52 age1
- CL 95.62 age7 bars100 (FAIL) | GC no price bars0 (FAIL)

## Stale prices

Only stale price: CL, last=95.62 at 2026-11-03, ageDays=7, blocks all positioning. All other daily series base at 2026-11-06 (ageDays=4 on nasdaq/frankfurter rows), the expected Monday-close gap from Tuesday 2026-11-10, so not stale. Crypto spot/perpetuals base at 2026-11-09 (ageDays=1). GC has no price and is treated unpriced, not stale. Single-session moves within configured limits everywhere (max 0.155 within 0.3 equities/ETFs; 0.0256 within 0.05 FX; 0.244 within 0.5 crypto; 0.0427 within 0.5 CL); no anomalous jump by maxMovePct/maxMoveAt.

## Source and resolution checks

Provider routing stable: nasdaq 16, frankfurter 5, binance 3, binance_perp 2, alphavantage 2. Grouping matches provider/type. Bar coverage: nasdaq 290 (2025-09-15 to 2026-11-06; missingSessions=10; longestHole=1); frankfurter 294 same window (6; 2); binance 1000 (2024-02-14 to 2026-11-09; 0; 0); binance_perp 1000 same (0; 0); alphavantage CL 100 (2026-06-12 to 2026-11-03; 45; 3); GC 0. Daily resolution across cached series; no intraday mismatch. Currency consistent: USD for all non-crypto, USDT for crypto spot/perpetuals; no mixed-currency row. Top-level `gaps` empty. Open positions (XOM, NVDA, GLD) map to passing rows; none reference failing/unpriced symbols. Snapshot consistent: NAV 942,086.59 IDR, gross 425,638.53, leverage 0.452, realized PnL -23,689.54, drawdown 5.79%, 14 filled orders, 0 trades today, kill switch off.

## Anomalies

1. CL carries assetClass="crypto" for a crude-oil futures contract via alphavantage on USD — classifier mismatch; expected commodity/futures-underlying.
2. GC missing assetClass and from/to/last/max-move/missing-session fields (bars=0); incomplete metadata, not merely empty data.
3. CL is largest failure: 7-day age plus 31.0% missing expected sessions; no other instrument exceeds 4 days or a 2-session hole.
4. Eleven instruments show longestFlatRun=1 (JPM, XOM, SPY, XLK, XLE, GLD, EURUSD, GBPUSD, SGDUSD, AUDUSD, SOLUSDT) — one repeated close each; below flat-run threshold and no locked price, but monitor.
5. Alphavantage futures pair is only provider with both stale (CL) and empty (GC) series; other providers return full/recent/gap-free data.
6. No material change since prior patrol besides generatedAt advancing ~15 minutes; same 26/2 split, same two failures; no new gaps or tradability changes. NAV, positions and orders unchanged.

## Next actions

1. Retry CL daily fetch from alphavantage before the next business session; if still 7+ days stale, mark CL inactive and exclude from strategy candidate generation.
2. Fetch/initialise GC cached series (bars=0, no last price); keep GC non-tradable until at least one full bar set exists and metadata fields populated.
3. Correct CL assetClass from "crypto" to appropriate commodity/futures-underlying label; add assetClass plus from/to/last to GC once populated.
4. Continue treating CL and GC as non-tradable/excluded for positioning and risk; remaining 26 instruments stay usable.
5. Re-run patrol after next provider refresh; confirm 11 single-close flat runs and CL/GC failures resolve or are accepted as operational noise.
6. No code, board or commit action required; this is a standing patrol note only.

# Standing liquidity patrol — 2026-11-25 23:02 UTC

- Scope: read-only patrol between scheduled intakes; sources `/home/stocks/state/business-market.json:4-663` and `/home/stocks/state/business-snapshot.json:4-17,19-37,1183-1195`.
- Measurement limit: `business-market.json` has no bid/ask, depth or volume fields, so quote spreads cannot be measured.
- Proxies used: session completeness (`bars`, `missingSessions`) and feed age (`ageDays`, `to`).
- Baseline: broad equities/ETFs/indices/crypto/futures show a shared 10-session gap; FX shows 6.
- Feed age: non-FX series end 2026-11-23 at `ageDays=2`; FX ends 2026-11-24 at `ageDays=1`.
- `gaps` is empty; no extra feed-level gap record was emitted.
- Material exception CL: 114 bars, 51 missing sessions / 30.9%, `ageDays=2`, `tradable=false`.
- Material exception GC: no cached series, 0 bars, `tradable=false`.
- Material exception NVDA: 301 bars, 31.5% move on 2026-11-23, `tradable=false`.
- Held AAPL: 301 bars, last 349.08, 10 missing, `ageDays=2`; `tradable=true`, verdict: hold eligible.
- Held GLD: 301 bars, last 333.02, 10 missing, `ageDays=2`; `tradable=true`, verdict: hold eligible.
- Snapshot positions: AAPL buy 138,610.77 IDR; GLD sell 143,877.80 IDR; 2 open positions.
- Account: cash 933,411.28 IDR, gross 282,488.57 IDR, NAV 928,144.25 IDR.
- Gross/NAV = 30.44%; cash exceeds NAV because the GLD short adds sale proceeds, so cash is not free deployable liquidity.
- Limits: 20% per order = 185,628.85 IDR; 20% single-instrument = 185,628.85 IDR.
- Held concentration: AAPL 14.93% NAV, GLD 15.50% NAV; both below the single-instrument cap.
- No spread, depth or volume assertion is made; stale 2-day non-FX feed argues against aggressive quote-taking.
- Verdict: Liquidity adequate for held tradable exposure; no market-making until live quote data is available.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

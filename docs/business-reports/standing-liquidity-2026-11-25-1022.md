# Standing liquidity patrol — 2026-11-25 10:22

Scope: `/home/stocks/state/business-market.json`, `/home/stocks/state/business-snapshot.json` only.

**Evidence limit:** no spread, depth, volume or quote data exists in these files, so market-making cannot be evidenced. Fields are daily-bar returns/last prices plus historical order fills, not a live book.

**Instrument integrity**
- File-level `gaps` is empty; no gap entries are reported.
- Feed age: snapshot date 2026-11-25; latest bars 2026-11-24 (`ageDays: 1`) for equities/ETFs/FX/crypto/futures — fresher than last tick, still daily bars rather than a live book.
- Baseline missing sessions: 10 for equities/ETFs, 6 for FX, 0 for crypto/perp; not exceptions.
- NVDA: persisted implausible 31.5% move on 2026-11-23; `tradable: false`. Its current 1d return is −5.86%, which is not a quoting signal.
- CL: 51 missing sessions (30.7%), `longestHole: 3`, 115 bars; `tradable: false`.
- GC: no cached series, 0 bars; `tradable: false`.

**Held book:** AAPL buy 0.02179093985297899 = 140,646.18 IDR (15.07% of NAV) and GLD sell 0.023709775007278763 = 140,661.28 IDR (15.07%). Both are marked `tradable: true` (302 bars, `ageDays: 1`); the latest desk decisions say "already at target", so no close is needed.

**Action:** no two-sided quoting and no aggressive execution. Historical fills are not live quotes and cannot support spread capture.

Verdict: Stand down — evidence supports monitoring only, not quoting or aggressive execution.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

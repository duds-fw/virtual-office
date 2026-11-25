# Standing liquidity patrol — 2026-11-25 02:32

Scope: `/home/stocks/state/business-market.json`, `/home/stocks/state/business-snapshot.json` only.

**Evidence limit:** no spread, depth, volume or quote data exists in these files, so market-making cannot be evidenced. Fields are daily-bar returns/last prices plus historical order fills, not a live book.

**Instrument integrity**
- File-level `gaps` is empty; no gap entries are reported.
- Feed age: snapshot date 2026-11-25; latest bars 2026-11-23 for equities/ETFs/crypto/futures (`ageDays: 2`), 2026-11-24 for FX (`ageDays: 1`) — stale for aggressive execution.
- Baseline missing sessions: 10 for equities/ETFs, 6 for FX, 0 for crypto/perp; not exceptions.
- NVDA: implausible 31.5% move on 2026-11-23 (`ret1d` 0.31482514140046214 vs 0.3 limit); `tradable: false`.
- CL: 51 missing sessions (30.9%), `longestHole: 3`, 114 bars from 2026-06-12 to 2026-11-23; `tradable: false`.
- GC: no cached series, 0 bars; `tradable: false`.

**Held book:** AAPL buy 0.02179093985297899 and GLD sell 0.023709775007278763. Both are marked `tradable: true` (301 bars, `ageDays: 2`); latest decisions say "already at target", so no close is needed.

**Action:** no two-sided quoting and no aggressive execution. Historical fills are not live quotes and cannot support spread capture.

Verdict: Stand down — evidence supports monitoring only, not quoting or aggressive execution.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

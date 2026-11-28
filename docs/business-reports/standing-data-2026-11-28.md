# Standing data-integrity patrol — 2026-11-28

Simulated capital only — no live orders, no real money.

## Coverage
- Instruments in `business-market.json`: 29 (8 equities, 6 ETFs, 2 indices, 5 FX, 4 crypto, 4 futures).
- Tradable: 26. Not tradable: 3 (NVDA, CL, GC).
- File `date`: "2026-11-28"; `generatedAt`: 1795859530325 (= 2026-11-28T09:52:10Z, matching the run stamped in the snapshot's refusal blocks).

## Excluded instruments
- **NVDA** (equities) — reason: "move of 31.5% on 2026-11-23 is beyond what a stocks can do"; measured: maxMovePct 0.31482514140046214 at maxMoveAt "2026-11-23" against maxMoveLimitPct 0.3.
- **CL** (futures) — reason: "30.8% of expected sessions missing"; measured: missingSessions 52 against bars 117 (52/169 = 30.8%), longestHole 3, series 2026-06-12 to 2026-11-27.
- **GC** (futures) — reason: "no cached series"; measured: bars 0; last, ret1d, ret5d, ret20d, maxMovePct, maxMoveLimitPct, missingSessions and ageDays are not present in the file.

## Gaps
- `gaps`: empty.

## Open positions against data
- **AAPL** buy 0.02179093985297899, valueIdr 142400.50673712543 — tradable: true; complete enough to mark: yes (bars 303, 2025-09-15 to 2026-11-25, missingSessions 10, longestHole 1, longestFlatRun 0, maxMovePct 0.07353867378460244 vs limit 0.3, ageDays 3).
- **GLD** sell 0.023709775007278763, valueIdr 142682.4883526802 — tradable: true; complete enough to mark: yes (bars 303, 2025-09-15 to 2026-11-25, missingSessions 10, longestHole 1, longestFlatRun 1, maxMovePct 0.10274248840492028 vs limit 0.3, ageDays 3).
- **XMRUSD** buy 0.018650093294184374, valueIdr 139969.39516407973 — tradable: true; complete enough to mark: yes (bars 726, 2024-12-02 to 2026-11-27, missingSessions 0, longestHole 0, longestFlatRun 0, maxMovePct 0.2334296218487395 vs limit 0.5, ageDays 1).
- No open position sits on an untradable instrument. Units reconcile exactly to fills: AAPL 0.022803830513232964 − 0.022803830513232964 + 0.02179093985297899 = 0.02179093985297899; GLD sells 0.090710124908393456 − buys 0.067000349901114692 = 0.023709775007278764; XMRUSD single buy 0.018650093294184374.

## Promoted strategies against data
- AAPL ← `AAPL-trend-fast10-slow20` (status "promoted", promotedAt 1795859530138) — AAPL tradable, so the desk can exit.
- GLD ← `GLD-momentum-lookback30-threshold0` (status "promoted", promotedAt 1795859530169) — GLD tradable, so the desk can exit.
- XMRUSD ← `XMRUSD-mean_reversion-entry2-period30` (status "promoted", promotedAt 1795376571514) — XMRUSD tradable, so the desk can exit.
- No promoted strategy in the snapshot is on an untradable instrument: every NVDA, CL and GC strategy is status "research", so no exit is blocked by today's data.

## Anomalies
- NVDA maxMovePct 0.31482514140046214 exceeds its own maxMoveLimitPct 0.3 — the only instrument beyond its stated limit; ret20d -0.30680657442659476 is about the size of that one bar, so a single session drives the 20-day figure.
- NVDA's 2026-11-23 bar has no counterpart in the series that should track it: same date SPY maxMovePct 0.04708542932111737, QQQ 0.0699810995151613, XLK 0.08972552177706206, COMP 0.0650741696890007. An index holding NVDA cannot move 4.7–9.0% while the constituent moves 31.5%; the NVDA bar is the outlier, not a market-wide event.
- GC is a zero-bar series (bars 0), so the GLD mark (last 327.45) has no gold-futures series to cross-check against.
- Staleness: equity and ETF series end 2026-11-25 (ageDays 3) while the file is dated 2026-11-28 and indices/FX/crypto/futures end 2026-11-27 (ageDays 1). No age threshold field is present in the file, and the file still marks the equities tradable.
- Two promoted GLD strategies share the symbol and both target weight -1.00 (`GLD-momentum-lookback30-threshold0` threshold 0; `GLD-momentum-lookback30-threshold0-02` threshold 0.02). The held 0.023709775007278763 units (15.3% of NAV 932849.3623035369) equal one strategy's target, so the position is not doubled — but `-02` has no fill in the orders array and still reports "already at target", so the files do not say which of the two owns it.

## Verdict
- The desk can trust today's market data for the instruments it holds: AAPL, GLD and XMRUSD are all tradable with complete series, and the three exclusions (NVDA, CL, GC) touch no open position — with the caveats that the AAPL/GLD marks are 3 days stale and the GLD mark has no GC cross-check.

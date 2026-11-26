# Standing market-making patrol — 2026-11-26 19:22 (office clock)

Verdict: clear — no spread or liquidity change merits notice; the three exclusions and the absence of a spread mechanism are unchanged from 19:13.

## Scope and method
- Sources (data only): `/home/stocks/state/business-market.json` (generatedAt 1795692129963) and targeted reads of `/home/stocks/state/business-snapshot.json` (generatedAt 1795692129976).
- Patrol between scheduled intakes; no orders placed and no state changed by this patrol.

## Spread and liquidity
- No spread or liquidity event: no instrument moved from tradable to untradable, and no quote/depth deterioration is observable — because none is published.
- No quote, bid, ask, depth or spread fields exist in either file. The market file carries bar-derived statistics only (`last`, `ret1d/5d/20d`, `maxMovePct`, `missingSessions`, `longestHole`, `longestFlatRun`, `ageDays`, `tradable`, `reasons`) — unchanged from prior patrols.
- Every ledger order inspected is `"type": "market"` with `"status": "filled"`; no limit, stop or post-only order and no quote-like field appears in the snapshot. This simulation has no spread mechanism; none is claimed.

## Data integrity (all 29 instruments)
- 26 tradable with `reasons: []`. Three exclusions, exactly as at 19:13: NVDA (31.5% move on 2026-11-23 against a 30% stocks cap), CL (51 of 167 expected sessions missing = 30.5%, longest hole 3), GC (no cached series, 0 bars).
- Nothing newly untradable or suspicious this tick. Unchanged watch items: COMP and NDX bars end 2026-11-24 (`ageDays: 2`); equity/ETF series carry 10 missing sessions and FX 6, with longest holes 1/2 — long-standing gaps, not new exclusions.

## Book headroom against enforced limits
- NAV 933,129.87 IDR; cash 933,411.28; gross 284,509.04; leverage 0.30x; 2 open positions; drawdown 6.69%; realized PnL -63,738.22; fees 6,919.48.
- Within limits: AAPL long 142,113.82 (15.2% of NAV) and GLD short 142,395.23 (15.3%) vs 20% per instrument; gross 30.5% vs 100% whole book; 0.30x vs 2x leverage; 6.69% vs 25% drawdown; 2 vs 6 open positions.
- Code-enforced limits only: one instrument 20% of NAV, whole book 100% of NAV, leverage 2x, drawdown 25%, max day loss 5%, at most 6 open positions, 20 trades/day, one order 20% of NAV.
- Not verified this tick: day-loss (5%) and daily trade-count (20) counters are absent from the snapshot fields read; no breach is asserted.

## Boundaries
- Live trading OFF; real capital OFF; external publishing OFF. Internal record only.

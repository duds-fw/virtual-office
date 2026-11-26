# Standing Liquidity / Market-Making Patrol — 2026-11-27 02:30

**Verdict: UNCHANGED** — Market structure, exclusions, account posture, and activity counters match the prior baseline; no new liquidity/spread anomaly is observable from available data.

## Market (`/home/stocks/state/business-market.json`)
- `generatedAt`: `1795714929974` (date `2026-11-27`, lines 2-3). **Material change vs baseline**: timestamp advanced from `1795714329984`.
- Instruments: **29 total**, **26 tradable** (counted from `instruments[]`, lines 4-663).
- Excluded (3): `NVDA` — tradable false, `move of 31.5% on 2026-11-23 is beyond what a stocks can do` (l.51-74); `CL` — tradable false, `30.5% of expected sessions missing` (l.628-651); `GC` — tradable false, `no cached series`, `bars: 0` (l.653-662). Matches baseline.
- `gaps`: empty (`[]`, l.665). Matches baseline.
- **Quote/liquidity fields check**: inspected instrument records; fields present include bars/from/to/last/returns/maxMove/missingSessions/longestHole/longestFlatRun/ageDays/tradable/reasons only. **DATA LIMITATION — no bid/ask/spread/depth fields exist; this is not a passed spread check.** Do not infer spread/depth.

## Snapshot (`/home/stocks/state/business-snapshot.json`)
- `generatedAt`: `1795714929991` (date `2026-11-27`, l.2-3). **Material change vs baseline**: timestamp advanced from `1795714329996`.
- Account (l.8-18): NAV `933,129.87` IDR; cash `933,411.28`; gross `284,509.04`; net `-281.41`; leverage `0.30490`; realizedPnl `-63,738.22`; feesPaid `6,919.48`; drawdown `6.687%`; openPositions `2`.
- Open positions (l.19-38): `AAPL` buy `0.02179094`, value `142,113.82`, unrealised `+1,266.44`; `GLD` sell `0.02370978`, value `142,395.23`, unrealised `+2,521.14`.
- Activity: `orders` **28** entries (l.39-872), all `filled`; `fills` **28** (l.873-1182); `refusals` empty, `refusalCount: 0` (l.2726-2727); `risk.tradesToday: 0`, `killSwitch: false` (l.1183-1198). Matches baseline counts (28/0/0).

## Liquidity/Spread Concerns (observable only)
- **DATA LIMITATION**: no bid/ask/spread/depth data; cannot assess quoted spread, market depth, or MM inventory stress.
- Observable proxy: excluded/untradable instruments remain `NVDA` (extreme move), `CL` (missing sessions), `GC` (no series) — liquidity/availability constraints, not spread evidence. No gaps reported. No refusals or kill-switch.

## Baseline Comparison
| Field | Baseline | Current | Change |
|---|---:|---:|---|
| Market generatedAt | 1795714329984 | 1795714929974 | Advanced |
| Instruments/tradable | 29/26 | 29/26 | None |
| Excluded | NVDA, CL, GC | NVDA, CL, GC | None |
| Gaps | empty | empty | None |
| Quote fields | absent | absent | None (DATA LIMITATION) |
| Snapshot generatedAt | 1795714329996 | 1795714929991 | Advanced |
| Orders/refusals/tradesToday | 28/0/0 | 28/0/0 | None |
| Open positions | 2 | 2 (AAPL, GLD) | None |

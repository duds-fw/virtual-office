# Standing Liquidity & Spread Patrol — 2026-11-17 15:34

**Verdict: UNCHANGED, one caveat persists — 26 of 28 instruments are tradable and exactly the same two as at 15:03, COMP and NDX, still carry a 4-day stale series despite `tradable: true`. No new liquidity finding since 15:03.**

## Method

This office holds **no order-book depth, bid/ask, spread or volume data** — neither `business-market.json` nor `business-snapshot.json` contains bid/ask, size, depth or turnover fields. Liquidity was therefore judged from recorded fields only: **bar count (`bars`), series span (`from`/`to`), freshness (`ageDays`), observed move sizes (`ret1d`/`ret5d`/`ret20d`), `maxMovePct`, and the `tradable` flag with its `reasons`**. No spread, depth or volume figure is estimated, modelled or implied. `business-market.json` was regenerated at `generatedAt` 1794900883190 (2026-11-17 15:34 local), so these are fresh values, not a stale cache. Simulated capital only — no live trading, no real capital, no real-money credentials.

## Instruments worth noticing

Nothing changed since the 15:03 patrol on any tradable instrument: every fresh series still ends at `to` 2026-11-16 with `ageDays` 1, and every return, `maxMovePct` and bar count is identical to the 15:03 readings. The full 26-row tradable table is therefore unchanged from `standing-liquidity-2026-11-17-1503.md` and is not repeated here. The two series worth naming are the ones that persist:

| symbol | market | last | ret1d | ret5d | ret20d | maxMovePct | ageDays | liquidity note |
|---|---|---|---|---|---|---|---|---|
| COMP | indices | 25136.27 | -0.91% | +2.27% | -3.84% | 5.52% | 4 | **Stale 4d — unresolved**; last bar 2026-11-13, 295 bars (one short of the 296 of the other nasdaq series) |
| NDX | indices | 27943.74 | -1.22% | +3.53% | -4.26% | 6.36% | 4 | **Stale 4d — unresolved**; last bar 2026-11-13, 295 bars (one short of the 296 of the other nasdaq series) |

## COMP/NDX staleness: persists, not resolved, not changed

The 15:03 caveat **persists and is unchanged**. Both indices still report `ageDays: 4`, `to: 2026-11-13`, `bars: 295`, `tradable: true`, `reasons: []` — identical in every field to the 15:03 read, after a fresh regeneration of the market file 31 minutes later. The gap is therefore a provider-side lag on the two index series, not a market-data outage and not a cached artefact of my read. It remains a live finding: an instrument flagged tradable that will price and fill off a four-session-old bar carries an exit risk that the `tradable` flag does not disclose. Any order routed to COMP or NDX should be treated as unquoted until the series catches up.

## Non-tradable, unchanged

- **CL** (futures, alphavantage) — `tradable: false`, "31.0% of expected sessions missing"; 109 bars from 2026-06-12, `longestHole` 3, `ageDays` 1.
- **GC** (futures, alphavantage) — `tradable: false`, "no cached series"; 0 bars, no price at all.
- The nasdaq series still show `missingSessions: 10` over 296 bars with `longestHole` 1; FX show 6 missing with `longestHole` 2 (weekends). `gaps: []` at file level.

## Open position (1 of max 6) — exit liquidity still acceptable

**AAPL** buy, 0.021791 units @ 6,441,410.02 IDR, value 140,364.38 IDR, unrealised **-483.00 IDR**. The series is fresh (`ageDays` 1, last bar 2026-11-16), 296 bars, `ret1d` -0.98%, `maxMovePct` 7.35% — exit liquidity remains acceptable. Account context at this patrol: NAV 933,848.32 IDR, cash 793,483.94 IDR, gross 140,364.38 IDR (15.03% of NAV), drawdown 6.62%, trades today 1/20, kill switch off — inside every office limit.

No order is placed by this patrol; the risk engine approves every order.

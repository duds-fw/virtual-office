# Standing Liquidity Patrol — 2026-11-27 02:20

## Verdict
**WATCH** — No material structural change from baseline, but liquidity/spread cannot be verified from available market data (no quote depth fields).

## Market (`/home/stocks/state/business-market.json`)
- **generatedAt**: 1795714329984 (baseline 1795713729956; +600028 ms)
- **Instruments**: 29 total, **26 tradable**
- **Excluded**: `NVDA` (equities/nasdaq, tradable=false) — "move of 31.5% on 2026-11-23 is beyond what a stocks can do"; `CL` (futures/alphavantage) — "30.5% of expected sessions missing"; `GC` (futures/alphavantage) — "no cached series"
- **Gaps**: empty (`[]`)
- **Quote fields**: No `bid`, `ask`, `spread`, or `depth` fields present in instrument records (observed fields include `last`, returns, bars, age/missing-session metrics). **DATA LIMITATION - not a passed spread check.**

## Snapshot (`/home/stocks/state/business-snapshot.json`)
- **generatedAt**: 1795714329996 (baseline 1795713729967)
- **Account**: NAV 933,129.87 IDR; cash 933,411.28 IDR; gross 284,509.04 IDR; net -281.41 IDR; leverage 0.3049; realized PnL -63,738.22 IDR; fees 6,919.48 IDR; drawdown 6.6870%; open positions 2
- **Activity/risk**: orders 28, fills 28, refusals 0 (`refusals=[]`, `refusalCount=0`), tradesToday 0, killSwitch false
- **Open positions**: AAPL equities buy 0.02179094 @ 6,521,692.78 IDR (142,113.82 IDR, unrealised +1,266.44 IDR); GLD etfs sell 0.02370978 @ 6,005,760.45 IDR (142,395.23 IDR, unrealised +2,521.14 IDR)

## Liquidity/Spread Concerns (observable data only)
- **DATA LIMITATION**: No bid/ask/spread/depth; cannot assess quoted spread, book depth, or slippage risk.
- NVDA remains excluded due to extreme move (31.5% on 2026-11-23), indicating abnormal price behavior/liquidity-risk signal in source series.
- CL excluded for missing-session data quality (30.5% expected sessions missing); GC has no cached series. These reduce tradable universe but are unchanged from baseline.

## Baseline Comparison
| Field | Baseline | Current | Change |
|---|---:|---:|---|
| Market generatedAt | 1795713729956 | 1795714329984 | +600028 ms |
| Instruments / tradable | 29 / 26 | 29 / 26 | None |
| Excluded | NVDA, CL, GC | NVDA, CL, GC | None |
| Gaps | empty | empty | None |
| Quote fields | none | none | None (DATA LIMITATION) |
| Snapshot generatedAt | 1795713729967 | 1795714329996 | +600029 ms |
| Orders / refusals / tradesToday | 28 / 0 / 0 | 28 / 0 / 0 | None |

**Material change:** timestamps advanced only; no material change in instrument eligibility, exclusions, gaps, quote-field availability, order/refusal/trade counts.
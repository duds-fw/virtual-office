# Standing liquidity watch — 2026-10-30 20:51 (task_veokwu)

Source: `state/business-market.json` (626 lines), `state/business-snapshot.json` account block.

## Tradability
- 16 of 18 listed instruments `tradable: true`, `ageDays: 1`, `bars: 290`, no `gaps`.
- COMP and NDX: `tradable: true`, `ageDays: 2`, `bars: 289` — one day stale, still quotable.
- **CL and GC are `tradable: false`, `bars: 0`, reason "no cached series".** Only real liquidity gap.

## Max-move headroom (limit 0.3% per bar, all instruments)
Largest observed moves, still inside limit:

| Symbol | Max move |
|---|---|
| MSFT | 15.51% |
| AMZN | 15.32% |
| GOOGL | 12.64% |
| META | 11.34% |
| GLD | 10.27% |

## Read
- No spread or depth fields exist in the market file; this watch cannot assess book depth and does not claim to.
- Equity/ETF liquidity is intact: every tradable name is fresh and gap-free.
- CL and GC cannot be traded this tick — no cached series to price against. Not a risk event, a data-coverage gap.
- Nothing else merits notice.

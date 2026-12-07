# Market Data Integrity Check — 2026-12-07

Source: `/home/stocks/state/business-market.json` (generated 2026-12-07, 29 instruments).

## Failed instruments (tradable: false) — must not be traded

| Symbol | Market | Provider | Why it fails | May be traded today? |
|---|---|---|---|---|
| CL | futures | alphavantage | 30.7% of expected sessions missing (54 missing, longest hole 3) | No |
| GC | futures | alphavantage | No cached series (0 bars) | No |

Both are commodity futures on alphavantage. CL has partial but incomplete data; GC has no data at all. Neither may be traded until data is restored and re-validated.

## Counts by market family

| Market family | Instruments | Tradable | Failed |
|---|---|---|---|
| equities | 8 | 8 | 0 |
| etfs | 6 | 6 | 0 |
| indices | 2 | 2 | 0 |
| fx | 5 | 5 | 0 |
| crypto | 3 | 3 | 0 |
| xmr | 1 | 1 | 0 |
| futures | 4 | 2 | 2 |

Total: 29 instruments; 27 tradable, 2 failed (both futures). No configuration changed.
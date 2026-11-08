# Standing Liquidity Report — 2026-11-09 02:05

Sources: `state/business-market.json`, `state/business-snapshot.json` (dated 2026-11-09). No bid/ask spread fields present in either file.

## Notices

- **CL (futures, alphavantage): non-tradable.** last bar 2026-11-03 (6 days stale); 45 missing sessions (31.0%). Market data stale; treat as illiquid/unusable for sizing.
- **GC (futures, alphavantage): no cached series.** bars=0, non-tradable; no market/liquidity data available.
- **Equities/ETFs/indices:** uniformly 10 missing sessions, longest hole 1 (2 for FX, 3 for CL); all marked tradable. Minor data gaps, no liquidity action needed.
- **Account liquidity:** NAV 942,086.59 IDR; cash 803,751.66; gross 425,638.53; leverage 0.452; open positions 3; drawdown 5.79%. Realized PnL -23,689.54; fees 3,275.90.
- **Position marks (unrealised PnL):** XOM -17,840.14; NVDA -13,326.41; GLD short +218.57 (IDR). Two longs underwater; no liquidation threshold breached (maxPositionPct 0.2, maxDrawdown 0.25).

## Clear status

Core universe tradable; only CL and GC lack usable market data. No spread/liquidity change requiring action beyond excluding CL/GC from new sizing.
# Standing Intelligence Refresh — 2026-12-11 05:10

Scope: routine intelligence refresh between scheduled intakes. Read business-snapshot.json and business-market.json. Simulated capital only.

## Markets / data state
- Market date: 2026-12-11, 29 instruments, gaps: none. No instrument flagged untradable/stale/error.
- Missing-session counts present in schema (11 per instrument, consistent across equities/ETFs/FX/crypto/XMR/futures) — consistent with calendar gaps; not a new data outage (no gap entries, no ok=false).
- No price-move ranking computed in this patrol (bars present: 312 each for sampled names); desk saw no actionable entry/exit signal.

## Standing positions
- 1 open position: GLD (etfs) short 0.02098774909824573 @ 6,481,046.25 IDR, value 136,022.57 IDR (~15.01% NAV), unrealised P&L 0 IDR. Strategy: GLD-momentum-lookback30-threshold0 (promoted).
- NAV 905,991 IDR | cash 1,042,014 IDR | gross 136,023 IDR | drawdown 9.4% | trades today 0/20 | kill switch off.

## One thing that changed since the last report
- Desk decisions remain all-skip for the 4 promoted strategies (GLD already at target; IWM/AAPL/XMRUSD no entry signal). No new fills, no refusals, no limit breaches; book unchanged (GLD short only). The only material change is the calendar roll to 2026-12-11 with market data refreshed and gaps still empty.

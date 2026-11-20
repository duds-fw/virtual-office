# Standing Portfolio Patrol — 2026-11-20 (09:37)

Evidence: business-snapshot.json and business-market.json only.

- CAPITAL: NAV 933,543.73 IDR; cash 793,349.05 IDR (`account.nav`, `account.cash`).
- EXPOSURE: gross = net = 140,194.68 IDR (long-only; leverage 0.1502); 1 open position — AAPL buy, value 140,194.68 IDR, unrealised -652.70 IDR.
- ONE RISK: `maxPositionPct` = 0.2 (20% of NAV) — the nearest hard limit. AAPL at 140,194.68 IDR = 15.02% of NAV, so 75.1% of that 20% cap is used (~4.98pp headroom). No limit is closer: drawdown 6.65% of 25%, leverage 0.15 of 2.
- ONE OPPORTUNITY: 26 of 28 instruments pass integrity (tradable, no reasons). GC has 0 bars ("no cached series") and CL is non-tradable with 49 missing sessions / 30.4% — a concrete data-quality gap, not a market signal.
- ONE ACTION: At the next intake, refresh the GC and CL cached series and re-run integrity checks before treating either as eligible; verify the single position stays under the exact 20%-of-NAV cap.

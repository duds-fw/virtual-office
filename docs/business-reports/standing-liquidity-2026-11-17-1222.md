# Standing Liquidity Patrol — 2026-11-17 12:22

Market data: 28 instruments, generated 2026-11-17 04:13 UTC. No spread/bid-ask fields are carried; liquidity assessed via tradability and data-integrity flags.

## Notice
- CL (futures, alphavantage): untradable — missing sessions rose from 47 to 49 (30.3% → 31.0%), longest hole 3. Bars now 109; series gap is worsening.
- GC (futures, alphavantage): untradable — no cached series (unchanged).

## Clear
- All other 26 instruments remain tradable; no change in tradability flags.
- Book context (snapshot 04:13 UTC): NAV 938,368.55 IDR, 2 open positions (AAPL, XOM), leverage 0.301, drawdown 6.16%; 4 promoted strategies, all 4 decisions skipped (no entry / already at target).

Action: keep CL and GC excluded from routing until their series are refreshed; watch CL gap for further deterioration. No other action required.
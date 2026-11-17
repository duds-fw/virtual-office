# Standing Liquidity Patrol — 2026-11-17 12:32

Market data: 28 instruments, generated 2026-11-17 04:13 UTC. No spread/bid-ask fields are carried; liquidity assessed via tradability and data-integrity flags.

## Notice
- XOM exited via orphan-exit fill (strategy "XOM-trend-fast30-slow40" not promoted): open positions 2 → 1 (AAPL only), leverage 0.301 → 0.150, NAV 938,368.55 → 933,848.32 IDR, drawdown 6.16% → 6.62%. Realized PnL -60,151.40 IDR.
- Promoted strategies 4 → 3 (XOM-trend-fast30-slow40 no longer promoted); IWM, JPM, AAPL remain promoted, all 3 decisions skipped (no entry / already at target).
- CL (futures, alphavantage): untradable — missing sessions 49 (31.0%), longest hole 3 (unchanged since last patrol).
- GC (futures, alphavantage): untradable — no cached series (unchanged).

## Clear
- All other 26 instruments remain tradable; no change in tradability flags.
- Book context: NAV 933,848.32 IDR, cash 793,483.94, gross 140,364.38, 1 open position (AAPL, unrealised -483.00), leverage 0.150, drawdown 6.62%.

Action: keep CL and GC excluded from routing until their series are refreshed; XOM now flat — no re-entry while its strategy remains non-promoted. No other action required.
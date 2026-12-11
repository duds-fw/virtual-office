# Standing Portfolio Patrol — 2026-12-11 12:01 UTC

- Task: `task_g0950s` (role: po, phase: Review)
- Source: `/home/stocks/state/business-snapshot.json`, `/home/stocks/state/business-market.json` (facts from orchestrator tick context; read-only)

## Capital
- NAV 911,274.16 IDR (cash 911,274.16, net 0). Realised -83,470.68 IDR, fees 10,824.40 IDR. Drawdown 8.87% (limit 25%).

## Exposure
- Gross 273,468.06 IDR (30.0% NAV, cap 100%). 2/6 positions open: GLD short 136,734 IDR (+5,569 unrealised), IWM long 136,734 IDR (flat). Hedged net.

## One risk
- Realised PnL remains negative (-83.5k IDR) and drawdown, while within limit (8.87% < 25%), shows the book has taken losses; per-instrument concentration at 15% is the tightest limit headroom.

## One opportunity
- IWM-mean_reversion-entry1-5-period10 is the strongest risk-adjusted candidate (Sharpe 1.482, DD 4.37%, 70 trades) and is already promoted/live; CL mean reversion is promising (Sharpe 1.295) but blocked until futures data integrity is repaired.

## One action
- Keep CL/GC blocked until data is clean (CL 30.8% missing sessions, GC no series); do not promote or loosen limits. Continue standing patrols and let promoted strategies run within risk engine.

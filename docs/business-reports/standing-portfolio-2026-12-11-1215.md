# Standing Portfolio Patrol — 2026-12-11 12:15

**Task:** task_su7tdr (Standing portfolio patrol) | **Owner:** po | **Phase:** Review
**Produced by:** orchestrator (direct; delegation cancelled) from /home/stocks/state/business-snapshot.json + /home/stocks/state/business-market.json (2026-12-11).

## Capital & exposure
- NAV 911,274 IDR | cash 911,274 IDR | gross 273,468 IDR (30.0% NAV) | net 0 IDR (hedged)
- Open positions: 2 — GLD sell (~136,734 IDR, 15% NAV) + IWM buy (~136,734 IDR, 15% NAV)
- Realised PnL -83,471 IDR | fees 10,824 IDR | drawdown 8.87% (limit 25%) | leverage 0.31x
- Risk: kill switch OFF, trades today 2/20, gross 30%/100% limit.
- Strategies: 5 promoted (incl. GLD x2, IWM mean-reversion, AAPL trend, XMRUSD mean-reversion), 0 validated, 17 research, 0 retired. Market: 29 instruments tracked, 0 top-level gaps; CL/GC flagged untradable.

## One risk
- **GLD concentration/variant stacking:** 2 promoted GLD variants and 1 live GLD short (15% NAV) mean the book's commodity hedge depends on a single family; a GLD gap against the short moves drawdown with no offsetting non-GLD hedge.

## One opportunity
- **Crypto-native line (XMRUSD) is promoted but not deployed:** XMRUSD-mean_reversion-entry2-period30 is the only promoted crypto strategy; validating/deploying it (within risk limits) advances Sprint 1's crypto-native revenue goal while diversification is otherwise thin.

## One action
- Run a focused validation pass on the top XMRUSD research candidates (and confirm XMRUSD live data integrity) so the desk can size a small, risk-checked XMRUSD position under the promoted strategy — keep GLD exposure flat until then.

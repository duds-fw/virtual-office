# Standing portfolio patrol — 2026-11-25 07:32

Source: business-snapshot.json, business-market.json (generatedAt 1795591929863 / 1795591929843). Simulated IDR book.

## Book
- Start 1,000,000.00 IDR; NAV 933,396.19; cash 933,411.28; net -15.10.
- Gross 281,307.46 (30.14% NAV); leverage 0.30x; realised -63,738.22; fees 6,919.48; drawdown 6.66% (cap 25.00%); 2 positions.
- Equities: AAPL buy 140,646.18 = 15.07% NAV, unrealised -201.20.
- ETFs: GLD sell 140,661.28 = 15.07% NAV, unrealised +4,255.09.
- Percentages freshly computed as valueIdr / account.nav; no prior-tick values copied.

## Risk
- Tightest limit: 15.07% per position vs maxPositionPct 20.00% (4.93 pp headroom); gross 30.14%/100.00% cap, leverage 0.30/2.00, positions 2/6, tradesToday 0/20, kill switch off.
- Integrity: four `validation.result: "pass"` records carry nested `validation.refused` and `demotedAt`, while top-level `demotions: []` / `refusalCount: 0` disagree.

## Recorded failures (refused 2026-11-25T07:32:09Z; exact ids)
- JPM-mean_reversion-entry1-5-period10: refused .563Z "sharpe 0.55 is below 1", demotedAt 1794977870840.
- XLE-trend-fast10-slow20: refused .577Z "out-of-sample sharpe -0.97 is below 0.5", demotedAt 1794261521858.
- XOM-trend-fast15-slow20: refused .616Z "out-of-sample sharpe -0.24 is below 0.5", demotedAt 1794468977279; not XLE.
- XOM-trend-fast10-slow40: refused .602Z "out-of-sample sharpe 0.40 is below 0.5; 24 trades is below 30", demotedAt 1794261521872.
- AAPL-trend-fast10-slow20: pass, demotedAt null; not the 0.55 case.

## Opportunity (research only, not a trade)
- AAPL-trend-fast10-slow20 promoted: Sharpe 1.16, OOS 1.67 / 11 trades, 40 trades, DD 12.4%; AAPL 354.07, +1.43% 1d, +2.01% 20d, tradable.
- CL-mean_reversion-entry1-period10 promoted (OOS 4.87 / 10) but CL non-tradable: 30.7% sessions missing. Research only, no trade.

## Action inside mandate
- Keep both positions at target, place no order (decisions skipped/refused, tradesToday 0); reconcile the four stale pass records before trusting promotions.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

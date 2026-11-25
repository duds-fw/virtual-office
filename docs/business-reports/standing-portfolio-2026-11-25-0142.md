# Standing portfolio patrol — 2026-11-25 01:42

Simulated IDR book; start capital 1,000,000 IDR.
- NAV 928,144.25; cash 933,411.28; gross 282,488.57 (30.44% NAV); net -5,267.03.
- Realised P&L -63,738.22; fees 6,919.48; drawdown 7.19% (cap 25%); leverage 0.30 (cap 2).
- 2 open positions; 0 trades today; kill switch off.

## Exposure by family
- Equities: AAPL 138,610.77 = 14.93% NAV (trend, long).
- ETFs: GLD 143,877.80 = 15.50% NAV (momentum, short).
- Percentages use valueIdr / account.nav with NAV 928,144.25, rounded to two decimals.

## Open positions
- AAPL (equities, buy): 0.02179094 units @ 6,360,935.76; value 138,610.77; 14.93% NAV; unrealised -2,236.61.
- GLD (etfs, sell): 0.02370978 units @ 6,068,290.44; value 143,877.80; 15.50% NAV; unrealised +1,038.57.

## Risk — integrity threat (one)
- Four records carry validation.result "pass" plus nested validation.refused and demotedAt: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10.
- XLE-trend-fast10-slow20: refused 2026-11-25T01:42:09.565Z, "out-of-sample sharpe -0.75 is below 0.5", demotedAt 1794261521858.
- XOM-trend-fast15-slow20: refused 01:42:09.601Z, "out-of-sample sharpe -0.10 is below 0.5", demotedAt 1794468977279.
- XOM-trend-fast10-slow40: refused 01:42:09.589Z, OOS sharpe 0.32 < 0.5 and 24 trades < 30, demotedAt 1794261521872.
- JPM-mean_reversion-entry1-5-period10: refused 01:42:09.553Z, sharpe 0.55 < 1, demotedAt 1794977870840.
- Top-level demotions: [] and refusalCount: 0 disagree with those refusals and demotions.
- XOM-trend-fast15-slow20 is an XOM equities 15/20 trend rule, not XLE; AAPL is 14.93%, not 14.94%.

## Opportunity — research only, not a trade
- XLK: 1-day +8.97% with 20-day -12.85%; max move 8.97% vs 30% cap; tradable=true. Research only, not a trade.

## Action inside mandate
- Report the contradictory validation ledger for reconciliation before any promotion; hold both positions and place no order.

## Data failures
- NVDA 1-day +31.48% exceeds the 30% stock-move cap: tradable=false.
- CL has 30.9% of expected sessions missing: tradable=false; CL-mean_reversion-entry1-period10 decision refused for data integrity.
- GC has no cached series: tradable=false.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

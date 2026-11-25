# Standing portfolio patrol — 2026-11-25 01:12

Paper book; sources: business-snapshot.json (1795569129842), business-market.json (1795569129824).

## Book
- Start capital: 1,000,000 simulated IDR.
- NAV 928,144.25; cash 933,411.28; gross 282,488.57; net -5,267.03.
- Realised P&L -63,738.22; fees 6,919.48; drawdown 7.19% (cap 25.00%).
- Leverage 0.3044 (cap 2.00); positions 2 (cap 6); trades today 0 (cap 20).

## Exposure by family (market / strategy)
- equities / trend: AAPL long 138,610.77 = 14.93% of NAV.
- etfs / momentum: GLD short 143,877.80 = 15.50% of NAV.
- Gross 30.44% NAV; net -0.57% NAV; position cap 20.00% clear.

## Open positions (% = valueIdr / account.nav)
- AAPL buy 0.02179093985297899 @ 6,360,935.76: 138,610.77 IDR = 14.93%; unrealised -2,236.61.
- GLD sell 0.023709775007278763 @ 6,068,290.44: 143,877.80 IDR = 15.50%; unrealised +1,038.57.

## Risk — promotion-record integrity (one threat)
Four records keep `validation.result: "pass"` plus nested `validation.refused` and a `demotedAt`, while top-level `refusalCount: 0` and `demotions: []` disagree:
- `XLE-trend-fast10-slow20` (XLE/etfs): OOS Sharpe -0.75 < 0.50 floor; demotedAt 1794261521858.
- `XOM-trend-fast15-slow20` (XOM/equities, not XLE): OOS Sharpe -0.10 < 0.50; demotedAt 1794468977279.
- `XOM-trend-fast10-slow40` (XOM/equities): OOS Sharpe 0.32 < 0.50 and 24 trades < 30; demotedAt 1794261521872.
- `JPM-mean_reversion-entry1-5-period10` (JPM/equities): Sharpe 0.55 < 1.00; demotedAt 1794977870840.

## Opportunity — research only, not a trade
- `XMRUSD-mean_reversion-entry2-period30`: pass on 722 bars; Sharpe 1.07 >=1.00, held-out 1.44 >=0.50, 81/29 trades >=30/10, DD 23.6% <=25.00%; market ret1d -1.49%, ret20d -22.78%, tradable true; desk decision "skipped" (no entry signal). Watch only.

## Action inside mandate
- Place no order; desk should reconcile the four pass/refused records before any promotion.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

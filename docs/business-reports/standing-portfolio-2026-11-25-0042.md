# Standing portfolio patrol — 2026-11-25 00:42

Source: `/home/stocks/state/business-snapshot.json` and `business-market.json` (generatedAt 1795567329878 / 1795567329857). Simulated book only.

## Book
- Start capital: 1,000,000 simulated IDR.
- NAV 928,144.25; cash 933,411.28; gross 282,488.57; net -5,267.03 IDR.
- Realised P&L -63,738.22; fees paid 6,919.48; drawdown 7.19% (cap 25%).
- Leverage 0.3044 (cap 2.0); 2 open positions; 0 trades today (cap 20).

## Exposure by family (% NAV = valueIdr / account.nav)
- Equities: 138,610.77 IDR = 14.93% of NAV.
- ETFs: 143,877.80 IDR = 15.50% of NAV.
- Gross 30.44% of NAV; net -0.57% of NAV.

## Open positions
- AAPL (equities, buy): 0.02179094 units @ 6,360,935.76 = 138,610.77 IDR = 14.93% NAV; unrealised -2,236.61.
- GLD (ETFs, sell): 0.02370978 units @ 6,068,290.44 = 143,877.80 IDR = 15.50% NAV; unrealised +1,038.57.
- ID check: `XOM-trend-fast15-slow20` is XOM/equities; `XLE-trend-fast10-slow20` is XLE/ETFs. AAPL is 14.93%, not 14.94%.

## Risk — integrity, not exposure
- Four records have `validation.result: "pass"` with nested `validation.refused` and non-null `demotedAt`; top-level `refusalCount: 0` and `demotions: []` disagree. Ten records have non-null `demotedAt`.
- `XLE-trend-fast10-slow20` (XLE): OOS Sharpe -0.75 vs 0.50 floor; refused 2026-11-25T00:42:09.589Z.
- `XOM-trend-fast15-slow20` (XOM): OOS Sharpe -0.10 vs 0.50; refused 2026-11-25T00:42:09.634Z.
- `XOM-trend-fast10-slow40` (XOM): OOS Sharpe 0.32 vs 0.50; 24 trades vs 30 floor.
- `JPM-mean_reversion-entry1-5-period10` (JPM): Sharpe 0.55 vs 1.00 floor.
- Exposure caps hold: GLD 15.50% < 20% maxPositionPct; drawdown 7.19% < 25% maxDrawdownPct.

## Opportunity — research only, not a trade
- `IWM-mean_reversion-entry1-5-period10` (promoted): Sharpe 1.53 (floor 1), OOS 0.81 (floor 0.5), 70 trades (floor 30), 22 OOS trades (floor 10), DD 4.4% (ceiling 25%); no IWM position open. Caveat: ~110% turnover.

## Action inside mandate
- Keep AAPL and GLD unchanged, place no order, and surface the four pass+refused records and counter mismatch for desk/QA reconciliation.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

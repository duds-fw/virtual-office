# Standing portfolio patrol — 2026-11-25 02:02

Start capital 1,000,000 simulated IDR. Sources: `state/business-snapshot.json`, `state/business-market.json` (both 2026-11-25).

## Book

- NAV 928,144.25 IDR (−7.19% vs start); cash 933,411.28 IDR (100.57% of NAV).
- Gross 282,488.57 IDR (30.44% NAV); net −5,267.03 IDR (−0.57% NAV); leverage 0.30 (cap 2.00).
- Realised P&L −63,738.22 IDR; fees 6,919.48 IDR; unrealised −1,198.04 IDR; drawdown 7.19% (cap 25%).
- 2 open positions; 0 trades today; kill switch off.

Exposure by family (`valueIdr / account.nav`, two decimals):

- Equities: AAPL buy 138,610.77 IDR = 14.93% NAV — `AAPL-trend-fast10-slow20` (promoted).
- ETFs: GLD sell 143,877.80 IDR = 15.50% NAV short — `GLD-momentum-lookback30-threshold0` (promoted).

## Risk — validation integrity (biggest threat)

- Four research records show `validation.result: "pass"` with a nested `validation.refused` and `demotedAt`: `XLE-trend-fast10-slow20` (OOS Sharpe −0.75 vs 0.5 floor; demotedAt 1794261521858); `XOM-trend-fast15-slow20` (an XOM rule, not XLE; OOS −0.10; 1794468977279); `XOM-trend-fast10-slow40` (OOS 0.32 vs 0.5, 24 trades vs 30; 1794261521872); `JPM-mean_reversion-entry1-5-period10` (Sharpe 0.55 vs 1 floor; 1794977870840).
- Top-level `demotions: []` and `refusalCount: 0` disagree with those refusals and with `decisions` recording `CL-mean_reversion-entry1-period10` as "refused" (30.9% sessions missing). Pass flags on these four are unreliable.
- Tightest live limit: `maxPositionPct` 20% vs GLD 15.50% (4.50pp headroom); drawdown 7.19% vs 25% cap.

## Opportunity — research only, not a trade

- `XMRUSD-mean_reversion-entry2-period30` promoted, validation pass: Sharpe 1.07, held-out Sharpe 1.44 over 29 OOS trades, max DD 23.6% vs 25% cap. No entry signal this tick; research only, no trade.

## Action

- Hold both positions and place no order; keep `CL-mean_reversion-entry1-period10` quarantined (CL untradable: 30.9% sessions missing) and flag the four pass+refused records for desk reconciliation.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

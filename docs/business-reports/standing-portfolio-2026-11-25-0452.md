# Standing portfolio patrol — 2026-11-25 04:52 UTC

Sources: `state/business-snapshot.json`, `state/business-market.json` (both 2026-11-25). Simulated IDR book; no live capital.

## Book

- Start capital 1,000,000 IDR; NAV 933,396.19 (-66,603.81, -6.66%).
- Cash 933,411.28 (100.00% of NAV); gross 281,307.46 (30.14%); net -15.10 (~0.00%); leverage 0.30.
- Realised P&L -63,738.22; fees 6,919.48; drawdown 6.66% (cap 25%); 2 open positions; 0 trades today (cap 20).

## Exposure by family (fresh: valueIdr / account.nav)

- Equities: AAPL long 140,646.18 = 15.07% of NAV; unrealised -201.20.
- ETFs: GLD short 140,661.28 = 15.07% of NAV; unrealised +4,255.09.
- Gross 30.14% (cap 100%); largest position 15.07% (cap 20%); leverage 0.30 (cap 2); kill switch off.

## Risk — integrity threat

- Four records have `validation.result: "pass"` **and** nested `validation.refused` (2026-11-25T04:52:09Z) plus `demotedAt`: XLE-trend-fast10-slow20 (OOS Sharpe -0.97), XOM-trend-fast15-slow20 (-0.24), XOM-trend-fast10-slow40 (0.40; 24 trades < 30), JPM-mean_reversion-entry1-5-period10 (Sharpe 0.55).
- Top-level `refusals: []`, `refusalCount: 0`, `demotions: []` disagree: pass must not coexist with refusal/demotion. No exposure cap breached.

## Opportunity — research only, not a trade

- GLD-momentum-lookback30-threshold0-02: Sharpe 1.41, OOS 1.06, 92/23 trades, maxDD 13.9%; research only.
- CL +7.67% over 20d (last 99.24) is **non-tradable**: 51/182 sessions missing (30.7%); desk refused its rule. No trade.

## Strategy IDs verified against file

- XLE-trend-fast10-slow20, XLE-trend-fast10-slow30, XOM-trend-fast10-slow30, GLD-momentum-lookback30-threshold0, NVDA-mean_reversion-entry1-period20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-period30, IWM-mean_reversion-entry1-5-period10, JPM-mean_reversion-entry1-5-period10, AAPL-trend-fast10-slow20, XOM-trend-fast30-slow40, CL-mean_reversion-entry1-period10, CL-mean_reversion-entry1-5-period10, XMRUSD-mean_reversion-entry2-period30, GLD-momentum-lookback30-threshold0-02.
- `XOM-trend-fast15-slow20` is an XOM 15/20 rule, not XLE; only the two `XLE-trend-*` IDs are XLE. Prior-tick label was wrong.

## Action inside mandate

- Hold both positions, keep kill switch off, place no order, and flag the four pass/refused/demoted records for QA reconciliation next tick.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

# Standing portfolio patrol — 2026-11-25 11:02

Sources: `state/business-snapshot.json`, `state/business-market.json`. Simulated book, IDR.

## Book
- Start capital 1,000,000; NAV 933,396.19; cash 933,411.28; gross 281,307.46; net -15.10.
- Realised P&L -63,738.22; fees paid 6,919.48; drawdown 6.66% (cap 25%).
- Exposure by family, value / current NAV recalculated: equities 140,646.18 (15.07%); ETFs 140,661.28 (15.07%). Gross 30.14% of NAV; leverage 0.30; 2 open positions; 0 trades today; kill switch false.

## Open positions (fresh % of NAV)
- AAPL long 0.02179094 units @ 6,454,342.03; value 140,646.18 = 15.07% of NAV; unrealised P&L -201.20.
- GLD short 0.02370978 units @ 5,932,628.05; value 140,661.28 = 15.07% of NAV; unrealised P&L +4,255.09.

## Risk (one)
- Tightest limit is single-position concentration: 15.07% observed (GLD) versus unchanged 20% cap, leaving 4.93 pp headroom. Gross 30.14% vs 100% cap, leverage 0.30 vs 2, drawdown 6.66% vs 25%, positions 2 vs 6, daily trades 0 vs 20; no limit breached.

## Opportunity (research only, not a trade)
- GLD short thesis remains measured: GLD ret1d -2.27%, ret5d -7.67%, ret20d -12.58%; promoted `GLD-momentum-lookback30-threshold0` has out-of-sample Sharpe 1.30 on 25 held-out trades. No order follows from this note.
- CL is non-tradable: 51 missing sessions (30.7% of expected) despite +7.67% 20d move and a pass on `CL-mean_reversion-entry1-period10`; unusable for execution.

## Failures reported honestly
- Four records show `validation.result: "pass"` while carrying both nested `validation.refused` and `demotedAt`: `XLE-trend-fast10-slow20` (OOS Sharpe -0.97), `XOM-trend-fast15-slow20` (-0.24), `XOM-trend-fast10-slow40` (0.40 and 24 trades), `JPM-mean_reversion-entry1-5-period10` (Sharpe 0.55).
- Top-level `demotions: []` and `refusalCount: 0` disagree with those records. The 0.55 refusal belongs to `JPM-mean_reversion-entry1-5-period10`, not `AAPL-trend-fast10-slow20`; `XOM-trend-fast15-slow20` is XOM, not XLE.

## Action (one)
- Hold the two existing positions at target weights, place no order, and flag the four pass/refused/demoted records for desk correction before any promotion-based sizing.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

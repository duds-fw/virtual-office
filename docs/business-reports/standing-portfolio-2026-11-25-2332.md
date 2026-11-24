# Standing portfolio patrol — 2026-11-25 23:32

Source: `state/business-snapshot.json`, `state/business-market.json`. Simulated IDR; start 1,000,000.

## Book
- NAV 928,144.25; cash 933,411.28; gross 282,488.57 (30.44% NAV); net -5,267.03.
- Realised -63,738.22; fees 6,919.48; drawdown 7.19%; leverage 0.30x; 2 positions; 0 trades today.
- Families: equities 138,610.77 (14.93% NAV); ETFs 143,877.80 (15.50% NAV, short).
- Open: AAPL long 0.02179094 @6,360,935.76 = 138,610.77 (14.93%); GLD short 0.02370978 @6,068,290.44 = 143,877.80 (15.50%).

## Risk
- Tightest live limit: GLD 15.50% NAV vs `maxPositionPct` 0.20 — 4.50 pp headroom, 77.5% of cap. Gross 30.44% vs 100%; drawdown 7.19% vs 25%; positions 2/6; trades 0/20.

## Opportunity (research only, not a trade)
- `GLD-momentum-lookback30-threshold0-02` (promoted): Sharpe 1.35 vs 1; OOS 0.74 vs 0.5; 92 trades vs 30, 23 OOS vs 10; DD 13.87% vs 25%. Research only; no order implied.

## Action inside mandate
- Hold both positions, place no order; escalate the validation/integrity mismatch below; keep CL and NVDA untradable this tick.

## Failures / integrity
- Four research records carry `validation.result: "pass"` plus nested `validation.refused` and `demotedAt`: `XLE-trend-fast10-slow20` (OOS -0.75 < 0.5), `XOM-trend-fast15-slow20` (-0.10 < 0.5), `XOM-trend-fast10-slow40` (0.32 < 0.5; 24 < 30 trades), `JPM-mean_reversion-entry1-5-period10` (Sharpe 0.55 < 1). Pass flags are stale.
- Top-level `demotions: []` and `refusalCount: 0` contradict those nested refusals/demotions and the `decisions` entry with `action: "refused"` for CL.
- `CL-mean_reversion-entry1-period10` is promoted although CL has 51 missing sessions (30.9%) and `tradable: false`; NVDA is `tradable: false` after a 31.48% move on 2026-11-23 above the 0.30 stocks limit.
- Id check: `XOM-trend-fast15-slow20` / `XOM-trend-fast30-slow40` are XOM (equities), not XLE; XLE ids are `XLE-trend-fast10-slow20` / `XLE-trend-fast10-slow30`. AAPL = 14.93%, not 14.94%.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

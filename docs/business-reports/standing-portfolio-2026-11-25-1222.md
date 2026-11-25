# Standing portfolio patrol — 2026-11-25 12:22

Source: `business-snapshot.json` (1795609329878) and `business-market.json` (1795609329866). Simulated book only.

## Book
- Start capital 1,000,000 simulated IDR; NAV 933,396.19; cash 933,411.28; gross 281,307.46 (30.14% of NAV); net -15.10; leverage 0.30.
- Realised P&L -63,738.22; fees paid 6,919.48; drawdown 6.66% (cap 25%); 2 open positions; kill switch off; 0 trades today.
- Exposure by family: equities 140,646.18 (15.07% of NAV); ETFs 140,661.28 (15.07% of NAV); no futures, crypto or FX exposure.
- AAPL long 0.02179094 units: 140,646.18 IDR = 15.07% of NAV; unrealised -201.20.
- GLD short 0.02370978 units: 140,661.28 IDR = 15.07% of NAV; unrealised +4,255.09.

Percentages recomputed fresh as `valueIdr / account.nav` (933,396.1854083331); none copied from prior ticks.

## Risk
- Tightest observed limit: latest GLD sell notional 5,070.14 IDR vs `minNotionalIdr` 5,000 — 70.14 IDR (1.40%) headroom; cap unchanged, no breach.

## Opportunity (research only, not a trade)
- `XMRUSD-mean_reversion-entry2-period30` is promoted: Sharpe 1.07, OOS 1.44 on 29 OOS trades; decision "no entry signal". Research only, no order.
- CL is +7.67% over 20 days and `CL-mean_reversion-entry1-period10` has OOS Sharpe 4.87 (10 OOS trades), but CL is non-tradable (30.7% of expected sessions missing); desk decision refused.

## Failures / integrity
- Four records have `validation.result: "pass"` with nested `validation.refused` and `demotedAt`: `XLE-trend-fast10-slow20` (OOS -0.97), `XOM-trend-fast15-slow20` (OOS -0.24), `XOM-trend-fast10-slow40` (OOS 0.40; 24 trades), `JPM-mean_reversion-entry1-5-period10` (Sharpe 0.55).
- The 0.55-Sharpe refusal belongs to the JPM id, not `AAPL-trend-fast10-slow20`, which passes cleanly. The 15/20 record is `XOM-trend-fast15-slow20`, not XLE.
- Top-level `demotions: []` and `refusalCount: 0` contradict those nested refusals and non-null `demotedAt`; treat the summary counters as unreliable.

## Action
- Keep both positions at their promoted targets, place no orders this tick, and carry the four pass+refused ids into the next desk integrity review.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

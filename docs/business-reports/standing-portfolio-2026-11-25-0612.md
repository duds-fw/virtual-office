# Standing portfolio patrol — 2026-11-25 06:12

Source: state/business-snapshot.json + business-market.json (generatedAt 1795587129871 / 1795587129859). Simulated IDR only.

## Book
- Start capital 1,000,000 IDR; NAV 933,396.19; cash 933,411.28.
- Gross 281,307.46 (30.14% NAV); net -15.10; leverage 0.30x.
- Realised P&L -63,738.22; fees paid 6,919.48; drawdown 6.66%.
- 2 open positions; tradesToday 0; killSwitch false.

## Exposure (fresh: valueIdr / account.nav)
- Equities: AAPL long 140,646.18 = 15.07% NAV; unrealised -201.20; price 6,454,342.03.
- ETFs: GLD short 140,661.28 = 15.07% NAV; unrealised +4,255.09; price 5,932,628.05.
- Family totals: equities 15.07%, ETFs 15.07%; gross 30.14% NAV.

## Risk (one)
- Integrity threat: 4 records keep validation.result "pass" with nested validation.refused + demotedAt. JPM-mean_reversion-entry1-5-period10: refused 2026-11-25T06:12:09.576Z, "sharpe 0.55 is below 1", demotedAt 1794977870840. Same pattern: XLE-trend-fast10-slow20 (OOS -0.97), XOM-trend-fast15-slow20 (OOS -0.24), XOM-trend-fast10-slow40 (OOS 0.40 / 24 trades). Top-level refusals [] / refusalCount 0 / demotions [] disagree.
- Hard caps clear: position 15.07% < 20%, gross 30.14% < 100%, leverage 0.30x < 2x, drawdown 6.66% < 25%, daily-loss cap 5%, positions 2 < 6, tradesToday 0 < 20, order cap 20% NAV, min notional 5,000.

## Opportunity (research only, not a trade)
- CL-mean_reversion-entry1-5-period10: Sharpe 2.36, OOS 2.55, max DD 1.85% on 115 bars; fails 22 < 30 trades and 5 < 10 OOS trades. CL is non-tradable: 51 missing sessions (30.7%). No order.

## Action inside mandate
- Hold both positions; do not trade CL. Flag the validation mismatch for QA/desk reconciliation before any promotion-driven sizing; keep 0 orders this tick.

## Corrections
- Prior mislabels fixed: 0.55 refusal = JPM-mean_reversion-entry1-5-period10, not AAPL-trend-fast10-slow20 (clean pass, demotedAt null). XOM-trend-fast15-slow20 is XOM equities, not XLE. All ids verified against snapshot.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

# Standing portfolio patrol — 2026-11-25 11:52

## Book (simulated IDR)
- Start capital: 1,000,000 IDR. NAV: 933,396.19 (snapshot 1795607529910).
- Cash: 933,411.28; gross: 281,307.46 (30.14% NAV); net: -15.10.
- Realised P&L: -63,738.22; fees paid: 6,919.48; drawdown: 6.66% (cap 25.00%).
- Open positions: 2; trades today: 0; kill switch: off.

## Exposure by family (value / NAV)
- Equities: AAPL 140,646.18 = 15.07% NAV; unrealised -201.20.
- ETFs: GLD 140,661.28 = 15.07% NAV; unrealised +4,255.09 (short).
- Futures, crypto, xmr, fx, indices: 0.00 = 0.00% NAV. Cash 933,411.28 = 100.00% NAV.

## Risk (one: integrity threat)
- Four records carry `validation.result: "pass"` beside nested `validation.refused` and `demotedAt`; top-level `demotions: []` / `refusalCount: 0` disagree.
- `JPM-mean_reversion-entry1-5-period10`: refused 2026-11-25T11:52:09.590Z, "sharpe 0.55 is below 1" (floor 1), demotedAt 1794977870840.
- `XLE-trend-fast10-slow20`: OOS -0.97 vs 0.5 floor. `XOM-trend-fast15-slow20`: OOS -0.24. `XOM-trend-fast10-slow40`: OOS 0.40 and 24 trades vs 30.
- Prior mislabels corrected: the 0.55 refusal is JPM, not `AAPL-trend-fast10-slow20`; `XOM-trend-fast15-slow20` is XOM, not XLE.
- Observed vs unchanged caps: position 15.07% vs 20%, gross 30.14% vs 100%, leverage 0.30 vs 2, positions 2 vs 6, daily trades 0 vs 20.

## Opportunity (research only, not a trade)
- `CL-mean_reversion-entry1-period10` measured Sharpe 1.19 (floor 1), OOS 4.87 (floor 0.5) on 10 trades, 46 total, DD 9.17% (ceiling 25%); CL last 99.24, 20d +7.67%.
- CL is non-tradable: 51/115 sessions missing (30.7%), longest hole 3; desk decision refused. No order.

## Action (inside mandate)
- Record those four IDs for QA reconciliation; leave both targets and the book unchanged.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

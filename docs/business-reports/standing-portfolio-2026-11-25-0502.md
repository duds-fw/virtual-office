# Standing portfolio patrol — 2026-11-25 05:02

Simulated IDR book from `state/business-snapshot.json` (generatedAt 1795582929863); market from `state/business-market.json` (1795582929844).

## Account
- Start capital 1,000,000 IDR; NAV 933,396.19; cash 933,411.28; net -15.10.
- Gross 281,307.46 (30.14% NAV); leverage 0.30; 2 open positions.
- Realised P&L -63,738.22; fees paid 6,919.48; drawdown 6.66%.

## Exposure (fresh: valueIdr / account.nav)
- Equities: AAPL 140,646.18 / 933,396.19 = 15.07% NAV (long; unrealised -201.20).
- ETFs: GLD 140,661.28 / 933,396.19 = 15.07% NAV (short; unrealised +4,255.09).
- Total 281,307.46 = 30.14% NAV; no other families open.

## Risk (one)
- Tightest limit: maxPositionPct 20% vs 15.07% per name — 4.93 pp headroom, ~75% of cap used. Gross 30.14% vs 100% cap; leverage 0.30 vs 2; drawdown 6.66% vs 25% cap; killSwitch false; tradesToday 0 vs 20.

## Opportunity (research only — not a trade)
- CL +7.67% over 20d to 99.24; `CL-mean_reversion-entry1-period10` promoted with OOS Sharpe 4.87 on 10 held-out trades (115 bars). CL is non-tradable: 51 missing sessions (30.7%); this tick's decision was "refused". No order.

## Integrity failures
- Four records hold `validation.result: "pass"` while carrying nested `validation.refused` and `demotedAt`:
  - `XLE-trend-fast10-slow20` (XLE, ETFs): refused 2026-11-25T05:02:09.581Z — OOS Sharpe -0.97 < 0.5; demotedAt 1794261521858.
  - `XOM-trend-fast15-slow20` (XOM, equities — not an XLE rule): refused 05:02:09.623Z — OOS Sharpe -0.24 < 0.5; demotedAt 1794468977279.
  - `XOM-trend-fast10-slow40` (XOM): refused 05:02:09.605Z — OOS Sharpe 0.40 < 0.5 and 24 trades < 30; demotedAt 1794261521872.
  - `JPM-mean_reversion-entry1-5-period10` (JPM): refused 05:02:09.567Z — Sharpe 0.55 < 1; demotedAt 1794977870840.
- Top-level `demotions: []`, `refusals: []`, `refusalCount: 0` disagree with those records and with the CL "refused" decision. Treat these passes as stale until re-measured.
- Ids verified: the XLE rule is `XLE-trend-fast10-slow20`; the XOM equities rule is `XOM-trend-fast15-slow20`.

## Action (inside mandate)
- Flag the four pass+refused records for desk re-measurement; retain the two target-weight positions and the CL refusal. No order placed.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

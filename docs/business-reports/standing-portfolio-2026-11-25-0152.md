# Standing portfolio patrol — 2026-11-25 01:52

Source: `state/business-snapshot.json`, `state/business-market.json` (2026-11-25). Simulated IDR book.

## Book
- Start 1,000,000 IDR; NAV 928,144.25 (−7.19%); cash 933,411.28.
- Gross 282,488.57 (30.44% NAV); net −5,267.03 (−0.57%); leverage 0.30x.
- Realised −63,738.22; fees 6,919.48; drawdown 7.19% (cap 25%); 2 positions; 0 trades today.

## Exposure (% NAV = valueIdr / nav)
- Equities: AAPL long 0.02179094 units @ 6,360,935.76 = 138,610.77 IDR = **14.93%**; unrealised −2,236.61.
- ETFs: GLD short 0.02370978 units @ 6,068,290.44 = 143,877.80 IDR = **15.50%**; unrealised +1,038.57.

## Risk — one integrity threat
- Four records carry `validation.result: "pass"` **and** nested `validation.refused` plus `demotedAt`:
  - `XLE-trend-fast10-slow20` (XLE/etfs): OOS Sharpe −0.75 < 0.5, refused 01:52:09.599Z, demotedAt 1794261521858, research.
  - `XOM-trend-fast15-slow20` (XOM/equities, not an XLE rule): OOS −0.10 < 0.5, refused 01:52:09.644Z, demotedAt 1794468977279, research.
  - `XOM-trend-fast10-slow40` (XOM/equities): OOS 0.32 < 0.5, 24 trades < 30, demotedAt 1794261521872, research.
  - `JPM-mean_reversion-entry1-5-period10`: Sharpe 0.55 < 1, demotedAt 1794977870840, research.
- Floors Sharpe 1 / OOS 0.5 / trades 30, DD cap 25%; top-level `demotions: []`, `refusalCount: 0`, `refusals: []` contradict all four; decisions logs a CL refusal too.
- Tightest live cap `maxPositionPct` 0.20 vs GLD 15.50% (4.50 pp headroom); kill switch off.

## Opportunity — research only, not a trade
- `JPM-mean_reversion-entry1-period30`: validation fail (Sharpe 0.89 < 1), status research; held-out Sharpe 1.86, 17 OOS trades, DD 8.88% clear floors 0.5/10/25%.
- JPM market tradable: ret1d +1.97%, ret5d −6.37%, max move 4.66% < 30% cap. Research only; no order.

## Action inside the mandate
- Hold both positions; no order. Escalate the four mismatched validation records and the top-level demotion/refusal mismatch to desk/QA; keep CL out (30.9% sessions missing, untradable).

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

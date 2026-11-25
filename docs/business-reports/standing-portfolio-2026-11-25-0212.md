# Standing portfolio patrol — 2026-11-25 02:12

Sources: `state/business-snapshot.json`, `state/business-market.json`. Simulated IDR book; start capital 1,000,000 IDR.

## Book
- NAV 928,144.25 IDR (−7.19% vs start); cash 933,411.28 (100.57% of NAV); net −5,267.03 (−0.57%).
- Gross 282,488.57 (30.44% of NAV); leverage 0.30x; realised P&L −63,738.22; fees 6,919.48; drawdown 7.19%.
- 2 open positions; 0 trades today; kill-switch off.

## Exposure (valueIdr / account.nav, NAV 928,144.25)
- Equities: AAPL buy 0.02179094 units @ 6,360,935.76 = 138,610.77 / NAV = 14.93%; unrealised −2,236.61.
- ETFs: GLD sell 0.02370978 units @ 6,068,290.44 = 143,877.80 / NAV = 15.50%; unrealised +1,038.57.
- Family totals: equities 14.93% long; ETFs 15.50% short; gross 30.44%; net −0.57%.

## Risk — tightest live cap
- `maxPositionPct` 20.00% vs GLD short 15.50%: 4.50pp headroom, 77.5% of cap used. Other caps: gross 30.44%/100.00%, leverage 0.30/2.00, drawdown 7.19%/25.00%, positions 2/6, trades 0/20, min notional 5,000 IDR, max order 20.00% of NAV.

## Failure — validation metadata disagrees
- Four `validation.result: "pass"` records carry nested `validation.refused` plus `demotedAt`: `XLE-trend-fast10-slow20` (OOS Sharpe −0.75, demoted 1794261521858), `XOM-trend-fast15-slow20` (OOS −0.10, 1794468977279), `XOM-trend-fast10-slow40` (OOS 0.32, 24<30 trades, 1794261521872), `JPM-mean_reversion-entry1-5-period10` (Sharpe 0.55, 1794977870840).
- `XOM-trend-fast15-slow20` is an XOM equities trend rule, not an XLE rule. Top-level `demotions: []`, `refusals: []`, `refusalCount: 0` contradict those four records; do not read `pass` as promotion-grade.

## Opportunity — research only, not a trade
- `XMRUSD-mean_reversion-entry2-period30` (promoted, xmr): 722 bars, OOS Sharpe 1.4374 on 29 trades, total return +100.99%, max DD 23.58% vs 25% cap; this tick: no entry signal. Research only.

## Action inside mandate
- Hold the two-position book, place no order; re-check the XMRUSD signal and correct the four stale `pass` records before any new promotion.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

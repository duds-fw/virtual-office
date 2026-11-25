# Standing Portfolio Patrol — 2026-11-25 02:42

Source: `state/business-snapshot.json`, `state/business-market.json`. Simulated IDR book only.

## Book
- Start capital: 1,000,000 IDR.
- NAV: 928,144.25 | Cash: 933,411.28 | Gross: 282,488.57 | Net: -5,267.03.
- Realised P&L: -63,738.22 | Fees paid: 6,919.48 | Drawdown: 7.19% (0.0718557497469777).
- Open positions: 2. Kill switch: false. Trades today: 0.

## Exposure
- By family: equities 14.93% (AAPL); ETFs 15.50% (GLD). Gross 30.44% of NAV; cash 100.57% of NAV.
- AAPL buy 0.02179093985297899 @ 6,360,935.76 = 138,610.77 IDR = 14.93% of NAV (14.9342%, not 14.94%).
- GLD sell 0.023709775007278763 @ 6,068,290.44 = 143,877.80 IDR = 15.50% of NAV.

## Risk — integrity failure (one risk)
- Four records have `validation.result: "pass"` plus nested `validation.refused` and `demotedAt`: `XLE-trend-fast10-slow20` (OOS Sharpe -0.75, demoted 1794261521858), `XOM-trend-fast15-slow20` (-0.10, 1794468977279), `XOM-trend-fast10-slow40` (0.32 and 24 trades, 1794261521872), `JPM-mean_reversion-entry1-5-period10` (Sharpe 0.55, 1794977870840).
- Top-level `demotions: []` and `refusalCount: 0` disagree with those records and with `decisions`: `CL-mean_reversion-entry1-period10` was refused for 30.9% missing sessions (51), yet `refusals: []`.
- Live limits hold: GLD 15.50% vs 20% `maxPositionPct`; gross 30.44% vs 100%; drawdown 7.19% vs 25%; 2 vs 6 positions; 0 vs 20 daily trades.
- ID check: `XOM-trend-fast15-slow20` is XOM equities research, not an XLE rule.

## Opportunity — research only, not a trade
- `XMRUSD-mean_reversion-entry2-period30`: Sharpe 1.07, OOS 1.44 on 29 OOS trades, max drawdown 23.6% vs 25% ceiling; XMRUSD 20d -22.78%. Candidate only.

## Action
- Escalate the four pass/refused records for desk reconciliation; leave both positions and zero daily trades unchanged.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

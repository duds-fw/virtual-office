# Standing portfolio patrol — 2026-11-25 00:12

Sources: `state/business-snapshot.json`, `state/business-market.json` (generatedAt 1795565529859 / 1795565529839).

## Book

- Start capital: 1,000,000 simulated IDR.
- NAV 928,144.25; cash 933,411.28; gross 282,488.57 (30.44% of NAV); net -5,267.03 (-0.57% of NAV).
- Realised P&L -63,738.22; fees paid 6,919.48; drawdown 7.19% (cap 25%); leverage 0.30 (cap 2).
- 2 open positions (cap 6); tradesToday 0 (cap 20); killSwitch false.

## Exposure (valueIdr / account.nav)

- Equities: 138,610.77 = 14.93% of NAV.
  - AAPL long 0.02179094 units @ 6,360,935.76 = 138,610.77 (14.93%); unrealised -2,236.61.
- ETFs: 143,877.80 = 15.50% of NAV.
  - GLD short 0.02370978 units @ 6,068,290.44 = 143,877.80 (15.50%); unrealised +1,038.57.

## Risk — strategy-record integrity

- `XLE-trend-fast10-slow20` carries `validation.result: "pass"` and a nested `validation.refused` at 2026-11-25T00:12:09.566Z ("out-of-sample sharpe -0.75 is below 0.5") plus `demotedAt` 1794261521858. Caps: OOS Sharpe floor 0.5.
- Same contradiction: `XOM-trend-fast15-slow20` (pass, refused 00:12:09.603Z, OOS Sharpe -0.10, `demotedAt` 1794468977279), `XOM-trend-fast10-slow40` (pass, refused 00:12:09.590Z, OOS 0.32 and 24 trades vs floor 0.5 / minimum 30), `JPM-mean_reversion-entry1-5-period10` (pass, refused 00:12:09.554Z, Sharpe 0.55 vs floor 1).
- Top-level `demotions: []` and `refusalCount: 0` disagree with those nested refusals and demotions. Treat all four records as unresolved until reconciled.

## Opportunity — research only, not a trade

- `XMRUSD-mean_reversion-entry2-period30` (promoted): Sharpe 1.07 (floor 1), OOS Sharpe 1.44 on 29 trades, 81 trades, max drawdown 23.6% vs 25% cap; market last 486.36, ret20d -22.78%. Research only — no order; desk decision was "no entry signal".

## Action inside the mandate

- Keep `CL-mean_reversion-entry1-period10` refused: CL has 30.9% of expected sessions missing and `tradable: false`; do not enable until coverage recovers. No order placed.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

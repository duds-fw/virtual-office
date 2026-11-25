# Standing portfolio patrol — 2026-11-25 01:22

- Start capital 1,000,000 IDR (simulated). NAV 928,144.25; cash 933,411.28 (100.57% of NAV).
- Gross 282,488.57 (30.44% of NAV); net -5,267.03 (-0.57% of NAV); leverage 0.30 (cap 2).
- Realised P&L -63,738.22; fees 6,919.48; drawdown 7.19% (cap 25%); 2 open positions (cap 6); 0 trades today (cap 20).

## Exposure by family

- Equities 138,610.77 IDR — 14.93% of NAV.
- ETFs 143,877.80 IDR — 15.50% of NAV.
- Futures, crypto and XMR: no open exposure.

## Open positions (valueIdr / NAV)

- AAPL buy 0.02179094 @ 6,360,935.76: 138,610.77 → 14.93%; unrealised -2,236.61.
- GLD sell 0.02370978 @ 6,068,290.44: 143,877.80 → 15.50%; unrealised +1,038.57.

## Risk — integrity threat, not a limit breach

- Four records hold `validation.result: "pass"` while nesting `validation.refused` and `demotedAt`: `XLE-trend-fast10-slow20` (OOS Sharpe -0.75 vs 0.5 floor, demotedAt 1794261521858), `XOM-trend-fast15-slow20` (-0.10 vs 0.5, 1794468977279), `XOM-trend-fast10-slow40` (0.32 vs 0.5 and 24 trades vs 30 floor, 1794261521872), `JPM-mean_reversion-entry1-5-period10` (Sharpe 0.55 vs 1 floor, 1794977870840).
- The XLE record's note claims OOS Sharpe 2.257; its measured OOS Sharpe is -0.7466. Top-level `demotions: []` and `refusalCount: 0` disagree with those nested refusals and demotions, and with the `CL-mean_reversion-entry1-period10` "refused" decision.
- CL is promoted on 114 bars with 51 missing sessions (30.9%, longest hole 3); CL `tradable: false`. Max move 4.27% stays under its 20% cap.

## Opportunity — research only, not a trade

- 2026-11-23 rebound: SPY +4.71% one-day but -5.63% over 20 days; QQQ +7.00% one-day and -8.59% over 20 days. No promoted rule fires an entry.

## Action inside mandate

- Hold both positions and the cash buffer; log the four stale-pass records and CL data gap for desk QA; place no order.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

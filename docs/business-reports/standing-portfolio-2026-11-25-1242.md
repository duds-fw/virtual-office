# Standing portfolio patrol — 2026-11-25 12:42

Sources: `state/business-snapshot.json` (1795610529883), `state/business-market.json` (1795610529864). Start capital: 1,000,000 simulated IDR.

## Book
- NAV 933,396.19; cash 933,411.28; gross 281,307.46; net -15.10; realised P&L -63,738.22; fees 6,919.48; drawdown 6.66% (0.0666038). 2 open positions.
- Exposure by family, fresh `valueIdr / nav`: equities 140,646.18 = 15.07%; ETFs 140,661.28 = 15.07%. Gross 30.14% NAV; leverage 0.30138.
- AAPL (equities, buy): 140,646.18 IDR = 15.07% NAV; `unrealisedPnlIdr` -201.20.
- GLD (ETFs, sell): 140,661.28 IDR = 15.07% NAV; `unrealisedPnlIdr` +4,255.09.

## Risk (one)
- Tightest limit: position 15.07% observed vs unchanged 20.00% cap (`maxPositionPct` 0.2). Gross 30.14% vs 100% cap; leverage 0.30 vs 2.00; drawdown 6.66% vs 25.00%; positions 2 vs 6; daily trades 0 vs 20. Kill switch false.

## Opportunity (research only, not a trade)
- `CL-mean_reversion-entry1-period10`: promoted, measured Sharpe 1.19 and held-out Sharpe 4.87 on 10 trades (115 bars). Research only. CL is non-tradable: 30.7% of expected sessions missing (51 missing), despite max move 4.27% under its 20% cap.

## Integrity failures
- Four records have `validation.result` "pass" with nested `validation.refused` and `demotedAt` set:
  - `JPM-mean_reversion-entry1-5-period10`: refused "sharpe 0.55 is below 1" (metrics 0.5479); `demotedAt` 1794977870840.
  - `XOM-trend-fast15-slow20`: refused "out-of-sample sharpe -0.24 is below 0.5" (metrics -0.2358); `demotedAt` 1794468977279.
  - `XLE-trend-fast10-slow20`: refused "out-of-sample sharpe -0.97 is below 0.5" (metrics -0.9655); `demotedAt` 1794261521858.
  - `XOM-trend-fast10-slow40`: refused held-out Sharpe 0.40 below 0.5 and 24 trades below 30; `demotedAt` 1794261521872.
- Top-level `demotions: []` and `refusalCount: 0` disagree with those records; `refusals: []` is empty too.
- ID corrections: the 0.55-Sharpe refusal belongs to `JPM-mean_reversion-entry1-5-period10`, not `AAPL-trend-fast10-slow20`; `XOM-trend-fast15-slow20` is XOM, not XLE.

## Action (inside mandate)
- Keep the book unchanged; log the validation-ledger discrepancy for QA and keep refusing CL entries while coverage is short.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

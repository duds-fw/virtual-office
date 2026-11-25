# Standing compliance patrol — 2026-11-25 01:32

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1795570329844).

## Orders and promotion evidence
- 28 orders total; 28/28 carry `riskApproval`.
- 2/28 approvals carry `backingStrategy` with `promotedAt` (ord_mwu2xtwj001, ord_mwn41qbt001).
- `riskApproval.measured.reduceOnly === true`: 11 reduce-only exits; `null`/`false`: 17 risk-opening orders.
- Promoted evidence on risk-opening orders: 1/17 — missing on 16 of 17 risk-opening orders.

## Desk decisions (7)
- XOM-trend-fast10-slow30 / XOM — skipped — no entry signal.
- GLD-momentum-lookback30-threshold0 / GLD — skipped — already at target.
- IWM-mean_reversion-entry1-5-period10 / IWM — skipped — no entry signal.
- AAPL-trend-fast10-slow20 / AAPL — skipped — already at target.
- CL-mean_reversion-entry1-period10 / CL — refused — data integrity: 30.9% of expected sessions missing (CL desk refusal, by name).
- XMRUSD-mean_reversion-entry2-period30 / XMRUSD — skipped — no entry signal.
- GLD-momentum-lookback30-threshold0-02 / GLD — skipped — already at target.
- Reporting gap: `refusalCount: 0`, `refusals: []` despite the recorded CL refusal above.

## Hard limits vs observed state (no limit loosened)
- Stated limits: position 0.2, gross 1, leverage 2, drawdown 0.25, daily loss 0.05, open positions 6, daily trades 20, min notional 5000 IDR, order notional 0.2.
- Observed: max position 0.155 NAV; gross/leverage 0.3044 (max historical post 0.7496); drawdown 0.0719; worst daily change -0.0485; open positions 2 (max post 5); tradesToday 0 (max post 3); smallest notional 5,070 IDR; max order 0.1501 NAV. All within stated ceilings/floors.
- `risk.killSwitch: false`; no live-trading or real-capital enablement in the snapshot; capital 1,000,000 IDR is the simulated book.

## Validation inconsistencies and ids
- 4 records have `validation.result: "pass"` plus nested `validation.refused` and `demotedAt`: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10.
- This contradicts top-level `demotions: []`: four `demotedAt` timestamps are unreconciled with the empty demotions array.
- All 16 strategy ids verified in `strategies`; every order/decision/promotion strategy id resolves to one of them; no unknown ids.

Verdict: simulated book within hard limits with kill switch off, but promotion-evidence, refusal-reporting and demotion-ledger gaps remain.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

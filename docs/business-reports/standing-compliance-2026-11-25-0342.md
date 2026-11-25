# Standing compliance patrol — 2026-11-25 03:42

Source: `state/business-snapshot.json`, generatedAt 1795578129838. Read-only.

## Orders and promoted evidence
- 28 orders; all 28 carry `riskApproval`; 2 carry `backingStrategy.promotedAt` (ord_mwu2xtwj001, ord_mwn41qbt001).
- `reduceOnly === true` exits: 11. Risk-opening orders (`false` or `null`): 17.
- Risk-opening missing promoted evidence: **16 of 17** (computed, matches recent ticks); only ord_mwu2xtwj001 has backing. 10 reduceOnly exits also lack it (26 of 28 overall).

## Desk decisions (7)
- XOM-trend-fast10-slow30 / XOM — skipped: no entry signal.
- GLD-momentum-lookback30-threshold0 / GLD — skipped: already at target.
- IWM-mean_reversion-entry1-5-period10 / IWM — skipped: no entry signal.
- AAPL-trend-fast10-slow20 / AAPL — skipped: already at target.
- **CL-mean_reversion-entry1-period10 / CL — refused: data integrity: 30.7% of expected sessions missing.**
- XMRUSD-mean_reversion-entry2-period30 / XMRUSD — skipped: no entry signal.
- GLD-momentum-lookback30-threshold0-02 / GLD — skipped: already at target.

## Reporting gaps
- `refusalCount: 0` and `refusals: []` conflict with the recorded CL refusal — reporting gap.
- 4 strategies have `validation.result: "pass"` *and* nested `validation.refused` plus `demotedAt`: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10. This contradicts top-level `demotions: []`.
- Every strategy id in decisions, promotions, order reasons/strategyId (including orphan exits) verified against `strategies[]`; no dangling ids.

## Limits and safety
- Configured limits: position 20%, gross 100%, leverage 2, drawdown 25%, daily loss 5%, open positions 6, daily trades 20, min notional IDR 5,000, order notional 20%.
- Observed: positions ~15.1% each, gross/leverage ~0.30, drawdown 6.66%, daily loss ~0.002%, 2 open positions, tradesToday 0, min notional IDR 5,070.14, max order ~15.0% NAV — all within limits; no limit loosened.
- Kill switch off (`risk.killSwitch: false`); no live-trading or real-capital enablement present; desk-sourced simulated fills on the 1,000,000 IDR book, strategy notes cite paper_only.

Verdict: limits and kill switch hold, but 16/17 promoted-evidence coverage, the uncounted CL refusal and 4 unrecorded demotions are compliance reporting defects.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

# Standing compliance patrol — 2026-11-25 12:22

Source: snapshot `generatedAt 1795609329878`. Counts recomputed from every order record.

## Order approvals (28 orders)
- `riskApproval` present on 28/28; `backingStrategy.promotedAt` on 2/28.
- By `riskApproval.measured.reduceOnly`: 11 reduce-only exits, 17 risk-opening orders.
- Risk-opening: 16/17 lack promoted evidence; only `ord_mwu2xtwj001` (reduceOnly false) carries `promotedAt`.
- Reduce-only exits: 10/11 lack promoted evidence; `ord_mwn41qbt001` carries `promotedAt` but is an exit, not an opening.
- Total missing promoted evidence: 26/28 (16 openings + 10 exits). The earlier "15 of 17" was a miscount.

## Desk decisions (7)
- XOM-trend-fast10-slow30 / XOM — skipped: no entry signal.
- GLD-momentum-lookback30-threshold0 / GLD — skipped: already at target.
- IWM-mean_reversion-entry1-5-period10 / IWM — skipped: no entry signal.
- AAPL-trend-fast10-slow20 / AAPL — skipped: already at target.
- CL-mean_reversion-entry1-period10 / CL — refused: data integrity: 30.7% of expected sessions missing.
- XMRUSD-mean_reversion-entry2-period30 / XMRUSD — skipped: no entry signal.
- GLD-momentum-lookback30-threshold0-02 / GLD — skipped: already at target.

## Reporting gaps
- `refusalCount: 0` and `refusals: []` conflict with the recorded CL refusal; CL also appears in `promotions`.
- `demotions: []` conflicts with per-strategy `demotedAt`. Four records have `validation.result: "pass"` plus nested `validation.refused` and `demotedAt`: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10. Three more pass records (XOM-trend-fast10-slow30, GLD-momentum-lookback30-threshold0, IWM-mean_reversion-entry1-5-period10) have `demotedAt` but a later `promotedAt`.
- Id check: "sharpe 0.55 is below 1" belongs to JPM-mean_reversion-entry1-5-period10, not AAPL; AAPL-trend-fast10-slow20 has no `validation.refused` and `demotedAt: null`.

## Hard limits vs observed state
- Position 0.20 vs 0.1507; gross 1.00 vs 0.3014; leverage 2.00 vs 0.3014; drawdown 0.25 vs 0.0666.
- Daily loss 0.05 vs -0.00000387 observed; open positions 6 vs 2; daily trades 20 vs 0 (`risk.tradesToday`).
- Min notional 5,000 IDR vs smallest order 5,070.14 IDR; max order 0.20 vs 0.1501.
- No limit breached; no limit is looser than stated. `risk.killSwitch: false`; no live-trading or real-capital flag enabled — simulated IDR book only.

Verdict: compliant on hard limits and kill switch, but promoted-evidence, refusal and demotion records are inconsistent and need reconciliation.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

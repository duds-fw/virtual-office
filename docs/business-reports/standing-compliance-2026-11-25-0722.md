# Standing compliance patrol — 2026-11-25 07:22

Source: `/home/stocks/state/business-snapshot.json`, generatedAt 1795591329899. Read-only patrol.

## Promoted evidence — recomputed from all 28 order records

- 28/28 orders carry `riskApproval`; 2/28 approvals carry `backingStrategy.promotedAt`.
- Those two: `ord_mwu2xtwj001` (risk-opening, `reduceOnly: false`) and `ord_mwn41qbt001` (reduce-only exit, `reduceOnly: true`).
- Risk-opening orders (`reduceOnly` false or null): 17. Missing promoted evidence: **16 of 17** — only `ord_mwu2xtwj001` carries `promotedAt`. The prior "15 of 17" tick was a miscount.
- Reduce-only exits (`reduceOnly: true`): 11. Missing promoted evidence: 10 — `ord_mwn41qbt001` is the one exit with `promotedAt`, not a risk-opening order.
- Total lacking promoted evidence: **26 of 28 = 16 openings + 10 exits**. Breakdown confirmed order by order.

## Desk decisions (7)

| Strategy id | Symbol | Action | Reason |
| --- | --- | --- | --- |
| XOM-trend-fast10-slow30 | XOM | skipped | no entry signal |
| GLD-momentum-lookback30-threshold0 | GLD | skipped | already at target |
| IWM-mean_reversion-entry1-5-period10 | IWM | skipped | no entry signal |
| AAPL-trend-fast10-slow20 | AAPL | skipped | already at target |
| CL-mean_reversion-entry1-period10 | CL | **refused** | data integrity: 30.7% of expected sessions missing |
| XMRUSD-mean_reversion-entry2-period30 | XMRUSD | skipped | no entry signal |
| GLD-momentum-lookback30-threshold0-02 | GLD | skipped | already at target |

Six skipped (three no entry signal, three already at target); the CL refusal is recorded by name with the 30.7% missing-sessions reason.

## Hard limits vs observed state — all inside; no limit loosened

- Position ≤0.2: max observed 0.1501. Gross ≤1: max 0.7496. Leverage ≤2: max 0.7496, current 0.3014.
- Drawdown ≤0.25: observed 0.0666. Daily loss ≤0.05: worst observed order `dailyChangePct` -0.0485.
- Open positions ≤6: max observed 5, current 2. Daily trades ≤20: max observed 3, current 0.
- Notional ≥IDR 5,000: min observed 5,070.14. Order notional ≤0.2 NAV: max observed 0.1500.

## Safety state

- `risk.killSwitch: false`; `risk.tradesToday: 0`. No live-trading or real-capital flag enabled; simulated IDR 1,000,000 book only.

## Reporting gaps

- `refusalCount: 0` with `refusals: []` contradicts the recorded CL desk refusal — a reporting gap, not an absent refusal.
- Four strategies have `validation.result: "pass"` plus nested `validation.refused` and `demotedAt`: XLE-trend-fast10-slow20 (-0.97 OOS), XOM-trend-fast15-slow20 (-0.24 OOS), XOM-trend-fast10-slow40 (0.40 OOS, 24 trades), JPM-mean_reversion-entry1-5-period10 (0.55 Sharpe). All four contradict top-level `demotions: []`.
- The 0.55-Sharpe refusal belongs to JPM-mean_reversion-entry1-5-period10, not AAPL; AAPL-trend-fast10-slow20 has `validation.result: "pass"`, no `refused`, and `demotedAt: null`. Every id above verified against the 16 `strategies[]` records.

Verdict: trading bounds and kill switch hold, but promoted-evidence, refusal and demotion reporting are inconsistent and need repair.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

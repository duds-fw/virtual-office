# Standing compliance patrol — 2026-11-25 08:22

Snapshot `generatedAt: 1795594929853` (2026-11-25). Read-only check against the office's own rules.

## Order evidence

- Total orders: **28**; all 28 carry `riskApproval` (28/28).
- Approval carries `backingStrategy.promotedAt`: **2** — `ord_mwu2xtwj001` (risk-opening, `reduceOnly: false`) and `ord_mwn41qbt001` (reduce-only exit, `reduceOnly: true`).
- Classified by `riskApproval.measured.reduceOnly`: **17 risk-opening** (`false` or `null`) and **11 reduce-only exits** (`true`).
- Risk-opening missing promoted evidence: **16 of 17** (the sole exception is `ord_mwu2xtwj001`). The earlier "15 of 17" figure was a miscount.
- Reduce-only exits missing promoted evidence: **10 of 11** (`ord_mwn41qbt001` has `promotedAt`).
- Total missing promoted evidence: **26 of 28** = 16 openings + 10 exits. `ord_mwn41qbt001` is an exit and must not be counted as a promoted opening.

## Desk decisions (7)

| Strategy | Action | Reason |
| --- | --- | --- |
| XOM-trend-fast10-slow30 | skipped | no entry signal |
| GLD-momentum-lookback30-threshold0 | skipped | already at target |
| IWM-mean_reversion-entry1-5-period10 | skipped | no entry signal |
| AAPL-trend-fast10-slow20 | skipped | already at target |
| **CL-mean_reversion-entry1-period10** | **refused** | **data integrity: 30.7% of expected sessions missing** |
| XMRUSD-mean_reversion-entry2-period30 | skipped | no entry signal |
| GLD-momentum-lookback30-threshold0-02 | skipped | already at target |

- Reporting gap: `refusalCount: 0` and `refusals: []`, yet the desk records the CL refusal above by name. The counter under-reports the decision.

## Hard limits vs observed state

- Position 15.0% ≤ 20%; gross/leverage peak ≈ 75.0% ≤ 100%/200%; account drawdown 6.66% ≤ 25%.
- Worst daily change −4.85% within 5% daily-loss limit; peak open positions 5 ≤ 6; trades today 0 ≤ 20.
- Smallest order notional 5,070.14 IDR ≥ 5,000 floor; largest order 15.0% of NAV ≤ 20% order cap.
- No limit is exceeded and no limit is relaxed here; these are the configured values checked as-is.

## Strategy records and kill switch

- `validation.result: "pass"` **and** nested `validation.refused` **and** non-null `demotedAt`: `XLE-trend-fast10-slow20`, `XOM-trend-fast15-slow20`, `XOM-trend-fast10-slow40`, `JPM-mean_reversion-entry1-5-period10`.
- This contradicts top-level `demotions: []`: four records carry `demotedAt` timestamps while the demotion log is empty.
- The 0.55-Sharpe refusal (`sharpe 0.55 is below 1`) belongs to **`JPM-mean_reversion-entry1-5-period10`**, not AAPL; `AAPL-trend-fast10-slow20` has no nested `refused` and `demotedAt: null`.
- `risk.killSwitch: false`. No field enabling live trading or real capital is present; book is simulated (1,000,000 IDR paper capital, 2 open positions).

**Verdict:**Evidence gaps remain (26/28 promoted evidence, CL refusal uncounted, demotion log empty), but risk limits hold and the kill switch is off.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

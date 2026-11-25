# Standing compliance patrol — 2026-11-25 06:42

Snapshot: `/home/stocks/state/business-snapshot.json`, `generatedAt: 1795588929873`. Read-only patrol against the office's own rules.

## Promoted evidence on orders

- 28 orders total; 28 carry `riskApproval`; 2 carry `backingStrategy.promotedAt`.
- Classify by `riskApproval.measured.reduceOnly`: 17 risk-opening orders (`false`/`null`), 11 reduce-only exits (`true`).
- Risk-opening with promoted evidence: 1 — `ord_mwu2xtwj001` (GLD, reduceOnly false, promotedAt 1795154863611).
- Risk-opening missing promoted evidence: **16 of 17**. A prior tick's "15 of 17" was wrong; recomputed from every order record.
- Reduce-only exits: 11 total; 1 has promoted evidence — `ord_mwn41qbt001` (IWM, reduceOnly true, promotedAt 1795066165915). This is an exit, not an opening.
- Exits missing promoted evidence: 10 of 11. Overall: **26 of 28 orders lack promotedAt (16 openings + 10 exits)**.

## Desk decisions (7)

- `XOM-trend-fast10-slow30` — skipped: no entry signal.
- `GLD-momentum-lookback30-threshold0` — skipped: already at target.
- `IWM-mean_reversion-entry1-5-period10` — skipped: no entry signal.
- `AAPL-trend-fast10-slow20` — skipped: already at target.
- `CL-mean_reversion-entry1-period10` — **refused**: "data integrity: 30.7% of expected sessions missing".
- `XMRUSD-mean_reversion-entry2-period30` — skipped: no entry signal.
- `GLD-momentum-lookback30-threshold0-02` — skipped: already at target.

## Hard limits vs observed state

Published limits: position 0.2, gross 1, leverage 2, drawdown 0.25, daily loss 0.05, open positions 6, daily trades 20, min notional 5,000 IDR, order notional 0.2. Observed: largest position 0.15, gross 0.3014, leverage 0.3014, drawdown 0.0666, net -15.10 IDR (~0.000016 of NAV), open positions 2, trades today 0, smallest order notional 5,070.14 IDR, largest order share 0.1501. All observed values sit inside the stated limits; no limit is reported as loosened.

## Safety and reporting gaps

- `risk.killSwitch: false`; snapshot records no live-trading or real-capital enablement. All 28 orders are `source: "desk"`, simulated book only.
- `refusalCount: 0` and `refusals: []` contradict the recorded desk refusal of `CL-mean_reversion-entry1-period10` — reporting gap, not evidence that no refusal occurred.
- Four strategies carry `validation.result: "pass"` while also carrying nested `validation.refused` and a `demotedAt`: `XLE-trend-fast10-slow20`, `XOM-trend-fast15-slow20`, `XOM-trend-fast10-slow40`, `JPM-mean_reversion-entry1-5-period10`. These `demotedAt` values contradict top-level `demotions: []`.
- The 0.55-Sharpe refusal belongs to `JPM-mean_reversion-entry1-5-period10` ("sharpe 0.55 is below 1"), not AAPL; `AAPL-trend-fast10-slow20` has `validation.result: "pass"` and `demotedAt: null`.

Verdict: compliant on hard limits and kill switch, but evidence and reporting are defective — 16/17 risk-opening orders lack promoted backing, one desk refusal is unreported, and four demotions are invisible at top level.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

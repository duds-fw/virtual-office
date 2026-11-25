# Standing compliance patrol — 2026-11-25 01:52

Source: `state/business-snapshot.json` (date 2026-11-25). Scope: read-only.

## Orders
- 28 orders; all 28 carry `riskApproval`.
- `riskApproval.backingStrategy` with `promotedAt`: 2 (`ord_mwu2xtwj001`, `ord_mwn41qbt001`).
- `riskApproval.measured.reduceOnly === true`: 11 exits; false/null: 17 risk-opening orders.
- Risk-opening orders with promoted backing evidence: 1/17; missing: 16/17 (exact).
- All 16 missing promoted evidence are risk-opening; reduceOnly exits are excluded from that count.

## Desk decisions (all 7)
- `XOM-trend-fast10-slow30` (XOM): skipped — no entry signal.
- `GLD-momentum-lookback30-threshold0` (GLD): skipped — already at target.
- `IWM-mean_reversion-entry1-5-period10` (IWM): skipped — no entry signal.
- `AAPL-trend-fast10-slow20` (AAPL): skipped — already at target.
- `CL-mean_reversion-entry1-period10` (CL): refused — data integrity: 30.9% of expected sessions missing.
- `XMRUSD-mean_reversion-entry2-period30` (XMRUSD): skipped — no entry signal.
- `GLD-momentum-lookback30-threshold0-02` (GLD): skipped — already at target.
- `refusalCount: 0`, `refusals: []` vs the recorded CL desk refusal = reporting gap.

## Hard limits vs observed state (unchanged, not relaxed)
- Limits: position 0.2, gross 1, leverage 2, drawdown 0.25, daily loss 0.05, positions 6, daily trades 20, min notional 5000 IDR, order notional 0.2 of NAV.
- Observed: NAV 928,144.25; gross/NAV 0.304; leverage 0.304; drawdown 0.0719; net/NAV -0.0057; open positions 2; tradesToday 0.
- Largest positions: GLD 143,877.80/NAV = 0.155; AAPL 138,610.77/NAV = 0.149; both under 0.2.
- Smallest order notional 5,070.14 IDR; max recorded `orderPctOfNav` 0.1501; all within stated bounds.

## Kill switch / mode
- `risk.killSwitch: false`; `killSwitchFile: risk-kill-switch`; no live-trading or real-capital flag present/enabled.
- Capital 1,000,000 IDR is the simulated book; promoted strategy notes state `paper_only`.

## Strategy-record consistency
- `validation.result: pass` + nested `validation.refused` + non-null `demotedAt`: `XLE-trend-fast10-slow20`, `XOM-trend-fast15-slow20`, `XOM-trend-fast10-slow40`, `JPM-mean_reversion-entry1-5-period10`.
- Nested refusals at 2026-11-25T01:52:09.586Z–.644Z cite OOS Sharpe/trade-count and Sharpe failures; demotion timestamps remain recorded.
- These four non-null `demotedAt` values contradict top-level `demotions: []`; the pass/refusal nesting is internally inconsistent.
- Verified every strategy id cited here (7 decisions, 4 flagged, 5 promotion ids) against `strategies[]` (16 records): all match.

Verdict: hard limits and kill switch compliant; material evidence/reporting gaps remain (16/17 promoted backing, CL refusal, demotion ledger).
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

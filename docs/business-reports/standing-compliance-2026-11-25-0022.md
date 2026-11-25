# Standing compliance patrol — 2026-11-25 00:22

Source: `state/business-snapshot.json` (generatedAt 1795566129840).

## Order evidence
- 28 orders; all carry `riskApproval`. Only 2 carry `backingStrategy.promotedAt`: `ord_mwu2xtwj001`, `ord_mwn41qbt001`.
- `measured.reduceOnly: true` exits: 11; risk-opening (`false`/`null`): 17.
- Risk-opening with promoted backing: 1/17. Missing promoted evidence: **16 of 17 risk-opening orders**.
- The one promoted `reduceOnly` exit (`ord_mwn41qbt001`) does not evidence new risk.

## Limits vs observed state (none loosened)
- Position 0.2 vs peak postPositionPctOfNav 0.15005; gross 1 / leverage 2 vs peak 0.7496; within.
- Drawdown 0.25 vs observed 0.07186; daily loss 0.05 vs worst -0.04851 (tight margin); within.
- Open positions 6 vs peak 5 (now 2); daily trades 20 vs peak 3 (now 0); within.
- Min notional 5000 vs smallest order 5070.14 (tight margin); max order 0.2 vs peak 0.15014; within.
- `risk.killSwitch: false`; no live-trading or real-capital flag enabled. All orders `source: "desk"`, capital 1,000,000 IDR simulated, records say `paper_only`.

## Desk decisions (7)
- XOM-trend-fast10-slow30: skipped, no entry signal.
- GLD-momentum-lookback30-threshold0: skipped, already at target.
- IWM-mean_reversion-entry1-5-period10: skipped, no entry signal.
- AAPL-trend-fast10-slow20: skipped, already at target.
- CL-mean_reversion-entry1-period10: **refused by name**, data integrity, 30.9% of expected sessions missing.
- XMRUSD-mean_reversion-entry2-period30: skipped, no entry signal.
- GLD-momentum-lookback30-threshold0-02: skipped, already at target.
- Reporting gap: `refusals: []`, `refusalCount: 0` despite that recorded desk refusal.

## Strategy records
- 16 ids. Four have `validation.result: "pass"` plus nested `validation.refused` and `demotedAt`: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10 (refusals stamped 2026-11-25T00:22:09Z).
- Yes, contradicts `demotions: []`: 10 of 16 records carry non-null `demotedAt`; the ledger is empty or stale.
- All 7 decision ids, all 50 promotion entries (5 distinct ids), and every order/backing id resolve to the 16 strategies; no unknown id.

Verdict: limits and kill switch hold; promotion evidence and refusal/demotion ledgers are incomplete.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

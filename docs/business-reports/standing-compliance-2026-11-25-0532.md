# Standing compliance patrol — 2026-11-25 05:32

Source: `/home/stocks/state/business-snapshot.json`, generatedAt 1795584729865. Recomputed from every order record.

## Promotion evidence
- 28/28 orders carry `riskApproval`; only 2/28 carry `backingStrategy.promotedAt`.
- Risk-opening (`reduceOnly` false/null): 17. Reduce-only exits (true): 11.
- `ord_mwu2xtwj001` is the only risk-opening order with promotedAt; `ord_mwn41qbt001` also has it but is a reduce-only exit.
- Missing promoted evidence: 16/17 risk-opening orders + 10/11 exits = 26/28 total. The prior tick's 15/17 was a miscount; verified count is 16/17.

## Hard limits vs observed state (no breach; none loosened)
- Position 0.20 vs max observed 0.150135; gross 1 and leverage 2 vs max observed 0.74959.
- Drawdown 0.25 vs observed 0.0666; daily loss 0.05 vs worst observed daily change 4.85%; trades/day 20 vs `risk.tradesToday` 0 (max observed 3).
- Open positions 6 vs max observed 5; min notional 5000 vs smallest order 5070.14 IDR; max order 0.20 vs observed 0.150135.

## Desk decisions (7; every strategy id verified in file)
- skipped / no entry signal: XOM-trend-fast10-slow30 (XOM), IWM-mean_reversion-entry1-5-period10 (IWM), XMRUSD-mean_reversion-entry2-period30 (XMRUSD).
- skipped / already at target: GLD-momentum-lookback30-threshold0 (GLD), AAPL-trend-fast10-slow20 (AAPL), GLD-momentum-lookback30-threshold0-02 (GLD).
- refused: CL-mean_reversion-entry1-period10 (CL) — "data integrity: 30.7% of expected sessions missing".

## Validation ledger
- 15 strategy ids verified in file; all 7 decision ids match records exactly.
- `validation.result: "pass"` with nested `validation.refused` and `demotedAt`: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10.
- These four demotions contradict top-level `demotions: []`; stale pass verdicts sit beside recorded refusals.

## Safety and reporting
- `risk.killSwitch: false` (off); no liveTrading/realCapital flag in snapshot; capital 1,000,000 IDR is the simulated book — no live trading or real capital enabled.
- `refusalCount: 0` and `refusals: []` vs the recorded CL desk refusal: reporting gap.

Verdict: COMPLIANCE FAIL — 16/17 risk-opening orders lack promoted evidence and refusal/demotion ledgers are incomplete; hard limits and kill switch are clean.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

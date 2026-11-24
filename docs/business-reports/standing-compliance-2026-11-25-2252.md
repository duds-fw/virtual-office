# Standing Compliance Patrol — 2026-11-25 22:52

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1795560729799). Read-only check against configured office rules.

## Order evidence (verified against current file)
- 28 orders total; 28/28 carry `riskApproval`, all with `warnings: []`.
- 2/28 approvals carry `backingStrategy.promotedAt`: `ord_mwu2xtwj001` (GLD, 1795154863611) and `ord_mwn41qbt001` (IWM, 1795066165915).
- Reduce-only exits: 11 (`reduceOnly: true`) — no promotion evidence required. Risk-opening orders: 17 (4 `false`, 13 `null`).
- Exact gap: **16 of 17 risk-opening orders lack promoted backing evidence** (only `ord_mwu2xtwj001` has it). Overall 26/28 approvals lack the field (10 exits + 16 openings).

## Seven desk decisions (6 skipped, 1 refused)
1. XOM-trend-fast10-slow30 (XOM): skipped — no entry signal.
2. GLD-momentum-lookback30-threshold0 (GLD): skipped — already at target.
3. IWM-mean_reversion-entry1-5-period10 (IWM): skipped — no entry signal.
4. AAPL-trend-fast10-slow20 (AAPL): skipped — already at target.
5. **CL-mean_reversion-entry1-period10 (CL): refused — data integrity: 30.9% of expected sessions missing.**
6. XMRUSD-mean_reversion-entry2-period30 (XMRUSD): skipped — no entry signal.
7. GLD-momentum-lookback30-threshold0-02 (GLD): skipped — already at target.

## Hard limits vs observed state (no limit relaxed)
- Position 20% (0.2): max observed post-position 15.00%; current AAPL ~14.9%, GLD ~15.5%.
- Gross 100% (1.0): max observed post-gross 74.96%; current gross/NAV ~30.44%.
- Leverage 2×: max observed post-leverage 0.75×; current 0.304×.
- Drawdown 25% (0.25): account 7.19%; worst strategy record 23.6% (XMRUSD) — both under ceiling.
- Daily loss 5% (0.05): worst observed daily change -4.85%; current net/NAV -0.57%.
- Open positions 6: max observed post-count 5; current 2. Daily trades 20: max observed 3; current `tradesToday: 0`.
- Order notional 20% (0.2): max observed 15.00%; smallest order IDR 5,070.14 above minNotional IDR 5,000. No ceiling widened.

## Safety and reporting
- `risk.killSwitch: false`; no live-trading or real-capital flag in the snapshot; all orders `source: "desk"` on the simulated book, with `paper_only` noted on promoted strategies.
- `refusals: []` and `refusalCount: 0` contradict the recorded CL desk refusal — reporting gap; no other refusals asserted beyond what the file records.

Verdict: hard limits and kill-switch posture hold; promoted-evidence coverage on risk-opening orders is the material gap.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

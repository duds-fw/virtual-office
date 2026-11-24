# Standing compliance patrol — 2026-11-25 22:22

Source: `state/business-snapshot.json` (generatedAt 1795558929848), read only.

## Order evidence
- Orders: 28; all 28 carry `riskApproval` (28/28).
- `backingStrategy.promotedAt` present on 2/28: `ord_mwu2xtwj001` (GLD), `ord_mwn41qbt001` (IWM).
- Reduce-only exits (`reduceOnly: true`): 11. Risk-opening (`false`/`null`): 17.
- Missing promoted evidence: 16/17 risk-opening, 10/11 reduce-only exits; 26/28 overall (current file).

## Hard limits (configured, not relaxed)
- 20% position: largest observed `postPositionPctOfNav` 0.15005; current GLD 15.5% of NAV — within 20%.
- 100% gross: current gross/NAV 30.4%; max measured `postGrossPctOfNav` 0.7496 — within 100%.
- 2× leverage: current 0.3044×; max measured 0.7496× — within 2×.
- 25% drawdown: current 7.19%; worst strategy maxDD 23.6% — within 25%.
- 5% daily loss: `net` -5,267.03 IDR on NAV 928,144.25 (~0.57%); no breach.
- 6 positions: current 2; max observed `postOpenPositions` 5 — within 6.
- 20 trades/day: `risk.tradesToday` 0; max observed `tradesToday` 3 — within 20.
- 20% order: largest `orderPctOfNav` 0.15005; all notionals above 5,000 IDR minimum — within 20%.
- No limit is claimed looser; all eight hold at the configured values.

## Safety posture
- `risk.killSwitch: false` (off); `killSwitchFile: risk-kill-switch`.
- No live-trading or real-capital enablement in snapshot; orders `source: desk`, strategies note `paper_only`. Simulated book only.

## Seven desk decisions
1. XOM-trend-fast10-slow30: skipped — no entry signal.
2. GLD-momentum-lookback30-threshold0: skipped — already at target.
3. IWM-mean_reversion-entry1-5-period10: skipped — no entry signal.
4. AAPL-trend-fast10-slow20: skipped — already at target.
5. CL-mean_reversion-entry1-period10 (CL): REFUSED — data integrity: 30.9% of expected sessions missing (CL desk refusal).
6. XMRUSD-mean_reversion-entry2-period30: skipped — no entry signal.
7. GLD-momentum-lookback30-threshold0-02: skipped — already at target.

## Reporting gap
- `refusals: []`, `refusalCount: 0` vs the recorded CL desk refusal above — refusal reporting gap.
- No validation refusals claimed: none recorded in `refusals`/`refusalCount`.

Verdict: hard limits and kill switch are in order; promoted-evidence and refusal-count reporting need repair.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

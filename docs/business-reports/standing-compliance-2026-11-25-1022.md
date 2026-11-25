# Standing compliance patrol — 2026-11-25 10:22

Snapshot `generatedAt: 1795602129885`; source `state/business-snapshot.json`. Read-only.

## Promoted evidence — 28 orders, all with `riskApproval`
- Split on `riskApproval.measured.reduceOnly`: 17 risk-opening (false/null), 11 reduce-only exits (true).
- `backingStrategy.promotedAt` on 2 only: `ord_mwu2xtwj001` (risk-opening) and `ord_mwn41qbt001` (reduce-only exit).
- Missing: **16 of 17 risk-opening orders** (prior 15-of-17 was miscounted); **26 of 28 total** = 16 openings + 10 exits.

## Desk decisions (7)
1. XOM-trend-fast10-slow30 — skipped: no entry signal
2. GLD-momentum-lookback30-threshold0 — skipped: already at target
3. IWM-mean_reversion-entry1-5-period10 — skipped: no entry signal
4. AAPL-trend-fast10-slow20 — skipped: already at target
5. CL-mean_reversion-entry1-period10 — **refused: "data integrity: 30.7% of expected sessions missing"**
6. XMRUSD-mean_reversion-entry2-period30 — skipped: no entry signal
7. GLD-momentum-lookback30-threshold0-02 — skipped: already at target

## Hard limits vs observed
- position 0.2: worst 0.1501; gross 1: worst 0.7496 (now 0.3014); leverage 2: worst 0.7496 (now 0.3014).
- drawdown 0.25: 0.0666 (worst strategy 23.6%); daily loss 0.05: worst -0.0485; net -15.10.
- open positions 6: worst 5, now 2; daily trades 20: worst 3, now 0.
- notional >= 5000: smallest 5070.14; order pct <= 0.2: worst 0.15005.
- Every observed value is inside its bound; no limit is looser than observed state.

## Safety and reporting
- `risk.killSwitch: false`; no live-trading/real-capital flag; 1,000,000 IDR desk-sourced simulated fills only.
- Gap: `refusalCount: 0`, `refusals: []` vs one recorded `action: "refused"` (CL above).

## Strategy records
- Four have `validation.result: "pass"` with nested `validation.refused` + `demotedAt`: XLE-trend-fast10-slow20 (-0.97), XOM-trend-fast15-slow20 (-0.24), XOM-trend-fast10-slow40 (0.40/24 trades), JPM-mean_reversion-entry1-5-period10 (0.55 Sharpe).
- This contradicts top-level `demotions: []`; the demotion trail is not reflected there.
- 0.55-Sharpe refusal belongs to JPM-mean_reversion-entry1-5-period10, not AAPL; AAPL-trend-fast10-slow20: pass, no `refused`, demotedAt null. All decision/promotion ids resolve to file strategies.

Verdict: limits and kill switch hold; evidence, refusal-count and demotion-trail gaps remain.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

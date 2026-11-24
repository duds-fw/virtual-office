# Standing compliance patrol — 2026-11-25 22:42

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1795560129803). Read-only patrol; no state changed.

## Orders and promoted evidence
- 28 orders; 28/28 carry `riskApproval` (all `filled`, source `desk`).
- 2/28 approvals carry `backingStrategy.promotedAt`: `ord_mwu2xtwj001` (GLD, out-of-sample-validation) and `ord_mwn41qbt001` (IWM, quality_assurance).
- 11/28 are `reduceOnly: true` exits (postPositionPctOfNav 0); 17/28 are risk-opening (4 `false`, 13 `null`).
- **Risk-opening orders missing promoted evidence: 16/17.** Only `ord_mwu2xtwj001` is covered.
- Overall 26/28 orders lack `backingStrategy.promotedAt` (16 risk-opening + 10 reduce-only exits); exits do not open risk. Verified against the current file; "orphan exit" orders remain reduce-only.

## Seven desk decisions (7 entries)
1. XOM-trend-fast10-slow30 (XOM): skipped — no entry signal.
2. GLD-momentum-lookback30-threshold0 (GLD): skipped — already at target.
3. IWM-mean_reversion-entry1-5-period10 (IWM): skipped — no entry signal.
4. AAPL-trend-fast10-slow20 (AAPL): skipped — already at target.
5. CL-mean_reversion-entry1-period10 (CL): **refused** — data integrity: 30.9% of expected sessions missing.
6. XMRUSD-mean_reversion-entry2-period30 (XMRUSD): skipped — no entry signal.
7. GLD-momentum-lookback30-threshold0-02 (GLD): skipped — already at target.

## Hard limits (configured values, observed state)
- 20% position: max measured 15.00%; current AAPL 14.93%, GLD 15.50% — within.
- 100% gross: current 30.44% (282,488.57 / 928,144.25 IDR); max measured post 74.96% — within.
- 2x leverage: current 0.304x; max measured post 0.750x — within.
- 25% drawdown: account 7.19%; highest strategy maxDrawdown 23.58% (XMRUSD) — within.
- 5% daily loss: largest recorded `dailyChangePct` -4.85%; `risk.tradesToday` 0 — within.
- 6 positions: current 2; max measured post 5 — within.
- 20 trades/day: `risk.tradesToday` 0; max measured `tradesToday` 3 — within.
- 20% order: max measured `orderPctOfNav` 15.00%; smallest notional 5,070 IDR (>= 5,000 floor) — within.
- No limit was read or applied as looser than written.

## Mode and reporting gap
- `risk.killSwitch: false`; no live-trading or real-capital flag is enabled in the snapshot; all activity is in the simulated book.
- `refusalCount: 0` and `refusals: []` conflict with decision 5, the recorded desk refusal of CL-mean_reversion-entry1-period10 — reporting gap.
- Four strategies carry separate `validation.refused` stamps; none are listed in `refusals[]`. No other validation refusal is claimed.

Verdict: limits hold and the book is paper-only, but the desk-refused CL decision is not reflected in `refusalCount` and 16 risk-opening orders lack promoted evidence — reporting/evidence gaps, not a limit breach.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

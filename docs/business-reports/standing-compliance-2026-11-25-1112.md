# Standing Compliance Patrol — 2026-11-25 11:12

Source: `/home/stocks/state/business-snapshot.json`, generatedAt 1795605129849. Read-only check against office rules.

## Order evidence (28 orders)
- 28/28 orders carry `riskApproval`; 2/28 carry `backingStrategy` with `promotedAt`.
- Prior "15 of 17" was wrong. Recomputed from every record: 17 risk-opening orders (`riskApproval.measured.reduceOnly` false or null), 11 reduce-only exits (`reduceOnly` true).
- Only opening with promoted evidence: ord_mwu2xtwj001 (GLD, promotedAt 1795154863611). Only exit with promoted evidence: ord_mwn41qbt001 (IWM, promotedAt 1795066165915) — reduce-only, not an opening.
- Missing promoted evidence: 16/17 openings + 10/11 exits = 26/28 orders. Reference breakdown confirmed exactly.
- Openings missing: ord_mwokutsg007, ord_mwokutrj005, ord_mwlnh9en003, ord_mwg5m68m001, ord_mwd8hwod005, ord_mw9t6cic001, ord_mw4fm4yh011, ord_mw4fm4wv009, ord_mw2yqwl6007, ord_mw2yqwjq003, ord_mw1i3kdg001, ord_mw0ehexn003, ord_mvy7m2pa007, ord_mvy7m2nz005, ord_mvy7m2mj003, ord_mvy7m2kv001.
- Exits missing: ord_mwq1q9c9009, ord_mwk6t684001, ord_mwe95qfj003, ord_mwe95qen001, ord_mwd8hwme003, ord_mwbrmhnn001, ord_mw5whdjb015, ord_mw5whdin013, ord_mw2yqwkb005, ord_mw0eheuq001.

## Hard limits vs observed state (none loosened)
- Position 20% cap: max observed 15.01%; gross 100% cap: max 74.96%; leverage 2x cap: max 0.75x.
- Drawdown 25% cap: account 6.66%, worst strategy 22.66%; daily-loss 5% cap: net -15.10 IDR on NAV 933,396 (~0.002%), `tradesToday` 0.
- Open positions 6 cap: observed max 5, now 2; daily trades 20 cap: observed max 3, now 0.
- Min notional 5,000 IDR: smallest order 5,070.14; order 20% NAV cap: max observed 15.01%.
- `risk.killSwitch: false`; no live-trading or real-capital enablement in snapshot; all orders `source: desk`; simulated book only.

## Desk decisions (7)
- XOM-trend-fast10-slow30 (XOM): skipped — no entry signal.
- GLD-momentum-lookback30-threshold0 (GLD): skipped — already at target.
- IWM-mean_reversion-entry1-5-period10 (IWM): skipped — no entry signal.
- AAPL-trend-fast10-slow20 (AAPL): skipped — already at target.
- CL-mean_reversion-entry1-period10 (CL): refused — data integrity: 30.7% of expected sessions missing.
- XMRUSD-mean_reversion-entry2-period30 (XMRUSD): skipped — no entry signal.
- GLD-momentum-lookback30-threshold0-02 (GLD): skipped — already at target.
- Reporting gap: `refusalCount: 0` and `refusals: []` omit the recorded CL refusal above.

## Strategy records
- Four records have `validation.result: "pass"` plus nested `validation.refused` and `demotedAt`: XLE-trend-fast10-slow20 (-0.97 OOS Sharpe), XOM-trend-fast15-slow20 (-0.24), XOM-trend-fast10-slow40 (0.40 and 24 trades), JPM-mean_reversion-entry1-5-period10 (Sharpe 0.55).
- Yes, this contradicts top-level `demotions: []`: each record is demoted internally while the snapshot reports no demotions.
- ID check: the 0.55-Sharpe refusal is JPM-mean_reversion-entry1-5-period10, not AAPL; AAPL-trend-fast10-slow20 has `pass` with no nested refusal. All ids cited here resolve to records in `strategies`.

Verdict: promotion evidence, refusal reporting and demotion bookkeeping are under-recorded; limits, kill switch and paper-only posture hold.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

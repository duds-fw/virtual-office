# Standing Compliance Patrol — 2026-11-25 22:12

Source: `/home/stocks/state/business-snapshot.json`. Counts verified against the current file.

## Order approvals
- 28 orders; 28/28 carry `riskApproval`; all `warnings` empty.
- `backingStrategy` with `promotedAt`: 2/28 (GLD-momentum-lookback30-threshold0; IWM-mean_reversion-entry1-5-period10).
- Reduce-only exits (`reduceOnly: true`): 11. Risk-opening orders (`false`/`null`): 17 (4 false, 13 null).
- **Material finding:** 26 orders lack promoted-strategy evidence — 16 risk-opening orders and 10 reduce-only exits. Only 2 approvals satisfy the promoted-evidence rule.

## Desk decisions (7)
1. XOM-trend-fast10-slow30 / XOM — skipped: no entry signal.
2. GLD-momentum-lookback30-threshold0 / GLD — skipped: already at target.
3. IWM-mean_reversion-entry1-5-period10 / IWM — skipped: no entry signal.
4. AAPL-trend-fast10-slow20 / AAPL — skipped: already at target.
5. CL-mean_reversion-entry1-period10 / CL — **refused (CL desk refusal)**: data integrity, 30.9% of expected sessions missing.
6. XMRUSD-mean_reversion-entry2-period30 / XMRUSD — skipped: no entry signal.
7. GLD-momentum-lookback30-threshold0-02 / GLD — skipped: already at target.

## Refusal reporting gap
- `refusalCount: 0` and `refusals: []`, yet decision 5 records the CL desk refusal. The top-level count omits it.
- `validation.refused` exists on 4 strategies in the snapshot; those are recorded validation entries, not the desk decision above.

## Hard limits vs observed state (no limit relaxed)
- Position 20%: current max 15.5% of NAV; worst approval `postPositionPctOfNav` 15.01%. Within.
- Gross 100% / leverage 2×: gross 282,488.57 (30.4% of NAV), leverage 0.30×; worst approval post-gross/leverage 0.75. Within.
- Drawdown 25%: current 7.19%. Daily loss 5%: net -5,267.03 (0.57% of NAV). Within.
- 6 positions: 2 open (worst approval 5). 20 trades: `tradesToday` 0 (worst approval 3). Order 20%: max observed 15.01%. Within.
- No observed value reaches its ceiling; no limit is widened or claimed looser.

## Mode / kill switch
- `risk.killSwitch: false` (off). No live-trading or real-capital enablement is present; all orders are `source: desk` on the simulated book, and strategy notes record `paper_only`.

Verdict: Limits and kill switch hold; promoted-evidence gap (26 orders, 16 risk-opening) and the zeroed refusal count need correction.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

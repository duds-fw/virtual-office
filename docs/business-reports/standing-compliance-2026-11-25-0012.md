# Standing Compliance Patrol — 2026-11-25 00:12

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1795565529859). Read-only.

## Order evidence
- 28 orders; all 28 carry `riskApproval`.
- 2 carry `riskApproval.backingStrategy.promotedAt`: `ord_mwu2xtwj001` (GLD) and `ord_mwn41qbt001` (IWM; itself reduce-only).
- `measured.reduceOnly === true` on 11 orders (reduce-only exits); 17 risk-opening (`false`/`null`).
- Only 1 of the 17 risk-opening orders has promoted backing: `ord_mwu2xtwj001`. Missing promoted evidence: **16 of 17**.

## Desk decisions
- XOM-trend-fast10-slow30: skipped — no entry signal.
- GLD-momentum-lookback30-threshold0: skipped — already at target.
- IWM-mean_reversion-entry1-5-period10: skipped — no entry signal.
- AAPL-trend-fast10-slow20: skipped — already at target.
- CL-mean_reversion-entry1-period10: **refused** — data integrity: 30.9% of expected sessions missing (CL refusal by name).
- XMRUSD-mean_reversion-entry2-period30: skipped — no entry signal.
- GLD-momentum-lookback30-threshold0-02: skipped — already at target.
- `refusalCount: 0` and `refusals: []` vs the recorded CL desk refusal = reporting gap.

## Hard limits vs observed state (all within)
- Position 0.20 vs 0.15014 observed (current largest ~0.155 of NAV); gross 1.00 vs 0.74959 (now 0.30436); leverage 2.00 vs 0.74959 (now 0.30436).
- Drawdown 0.25 vs 0.07186; daily loss 0.05 vs worst observed daily change -0.04851.
- Open positions 6 vs observed max 5 (now 2); daily trades 20 vs observed max 3 (`risk.tradesToday` 0).
- Min notional 5000 vs smallest order 5070.14; max order pct 0.20 vs observed 0.15014.

## Safeguards
- `risk.killSwitch: false` (off). No live-trading or real-capital enablement exists in the snapshot; all orders `source: "desk"`, IDR notionals, simulated book only.

## Validation / demotion consistency
- `validation.result: "pass"` plus nested `validation.refused` and `demotedAt` on 4 records: XLE-trend-fast10-slow20 (-0.75 OOS), XOM-trend-fast15-slow20 (-0.10 OOS), XOM-trend-fast10-slow40 (0.32 OOS / 24 trades), JPM-mean_reversion-entry1-5-period10 (0.55 Sharpe).
- Yes, this contradicts top-level `demotions: []`: 10 strategies carry a non-null `demotedAt` while the list is empty.
- CL-mean_reversion-entry1-period10 is `status: "promoted"` yet desk-refused for data integrity.

## Strategy id verification
- 16 unique strategy ids; every id used by orders, backingStrategy, decisions and promotions resolves to one of them. No invented ids.

Verdict: promoted-evidence and refusal/demotion reporting gaps remain open; hard limits and kill-switch state intact.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

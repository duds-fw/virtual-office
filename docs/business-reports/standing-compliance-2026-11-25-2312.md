# Standing compliance patrol — 2026-11-25 23:12

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1795561929802).

## Orders and promoted evidence
- 28 orders total; 28/28 carry `riskApproval`.
- 2/28 approvals carry `backingStrategy.promotedAt`: `ord_mwu2xtwj001` (GLD), `ord_mwn41qbt001` (IWM).
- `riskApproval.measured.reduceOnly: true` exits: 11. Missing promoted evidence: 10 (only `ord_mwn41qbt001` has it).
- Risk-opening orders (`reduceOnly: false` 4, `null` 13): 17. Missing promoted evidence: 16 (only `ord_mwu2xtwj001` has it).
- Total orders missing `promotedAt` backing: 26/28.

## Desk decisions (action — reason)
- XOM-trend-fast10-slow30 — skipped — no entry signal
- GLD-momentum-lookback30-threshold0 — skipped — already at target
- IWM-mean_reversion-entry1-5-period10 — skipped — no entry signal
- AAPL-trend-fast10-slow20 — skipped — already at target
- CL-mean_reversion-entry1-period10 — refused — data integrity: 30.9% of expected sessions missing
- XMRUSD-mean_reversion-entry2-period30 — skipped — no entry signal
- GLD-momentum-lookback30-threshold0-02 — skipped — already at target

## Hard limits vs observed (limit / worst observed)
- Position ≤0.20 NAV / 0.1501; gross exposure ≤1.00 / 0.7496; leverage ≤2 / 0.7496.
- Drawdown ≤0.25 / 0.0719; daily loss ≤0.05 / -0.0485 worst `dailyChangePct`.
- Open positions ≤6 / 5; daily trades ≤20 / 3; min notional ≥5000 IDR / 5070.14; order ≤0.20 NAV / 0.1501.
- Current leverage 0.3044, open positions 2, `risk.tradesToday: 0`. No limit is looser than configured.

## Kill switch and venue
- `risk.killSwitch: false` (not engaged); `killSwitchFile` is only a configured name.
- No live-trading or real-capital flag is enabled; all 28 orders are `source: "desk"` with simulated-book fills. No live venue or real capital observed.

## Reporting gaps
- `refusals: []` and `refusalCount: 0` conflict with the recorded desk refusal of `CL-mean_reversion-entry1-period10` — the count understates refusals by 1.
- 4 strategies carry `validation.result: "pass"` plus nested `validation.refused` and non-null `demotedAt`: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10. Top-level `demotions: []` contradicts those four demotion records.

Verdict: limits and venue posture hold, but promoted-evidence, refusal-count and demotion records are incomplete — not clean.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

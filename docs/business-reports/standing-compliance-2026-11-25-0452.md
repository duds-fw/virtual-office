# Standing compliance patrol — 2026-11-25 04:52

Snapshot `generatedAt: 1795582329859`. Read-only patrol against the office's own recorded rules.

## Orders and promotion evidence
- 28 orders; all 28 carry `riskApproval`. Only 2 carry `backingStrategy` with `promotedAt`: `ord_mwu2xtwj001` (GLD, 1795154863611) and `ord_mwn41qbt001` (IWM, 1795066165915).
- By `riskApproval.measured.reduceOnly`: 11 reduceOnly exits (no opening evidence required); 4 `false` + 13 `null` = 17 risk-opening orders.
- Of the 17 risk-opening orders, 1 has promoted evidence (the GLD order); **16 of 17 are missing promoted evidence** — computed, not assumed. One reduceOnly exit also carries evidence.

## Desk decisions (7)
- XOM-trend-fast10-slow30 — skipped: no entry signal.
- GLD-momentum-lookback30-threshold0 — skipped: already at target.
- IWM-mean_reversion-entry1-5-period10 — skipped: no entry signal.
- AAPL-trend-fast10-slow20 — skipped: already at target.
- **CL-mean_reversion-entry1-period10 — refused: "data integrity: 30.7% of expected sessions missing"** (CL named explicitly).
- XMRUSD-mean_reversion-entry2-period30 — skipped: no entry signal.
- GLD-momentum-lookback30-threshold0-02 — skipped: already at target.

## Hard limits (configured → observed; none exceeded, none loosened)
- position 0.20 → max observed 0.150135; gross 1.0 → max 0.749592 (now 0.301381); leverage 2.0 → max 0.749592 (now 0.301381).
- drawdown 0.25 → account 0.066604, worst strategy 0.235843; daily loss 0.05 → worst measured −0.048514 (tightest margin).
- open positions 6 → max 5 (now 2); daily trades 20 → max 3 (now 0); order notional 0.20 → max 0.150135.
- min notional 5000 IDR → min observed 5070.14 IDR (tightest floor; no request to relax it).

## Safety and reporting
- `risk.killSwitch: false` (not engaged). No `liveTrading` or `realCapital` flag appears anywhere in the snapshot; capital 1,000,000 IDR is a simulated book and two strategy notes say `paper_only`. No live trading or real capital enabled.
- `refusals: []` and `refusalCount: 0` despite the recorded CL desk refusal → reporting gap: the refusal is not counted.
- 4 strategies carry `validation.result: "pass"` together with nested `validation.refused` and `demotedAt`: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10. These stale passes contradict the refusals/demotions and the top-level `demotions: []` (other records also have `demotedAt`).
- All 16 strategy ids verified: 7 decision ids, 5 distinct promotion ids, and every order `strategyId`/reason reference resolve to the `strategies` array.

Verdict: the simulated book stays inside every hard limit, but promotion evidence, refusal counting and demotion records are inconsistent and need repair.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

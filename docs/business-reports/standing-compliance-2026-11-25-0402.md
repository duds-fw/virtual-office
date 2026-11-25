# Standing compliance patrol — 2026-11-25 04:02

Snapshot `generatedAt: 1795579329872`; read-only patrol.

## Orders and approval evidence
- 28 orders; all 28 carry `riskApproval` (`warnings: []`).
- 2/28 carry `backingStrategy` with `promotedAt`: `ord_mwu2xtwj001` (GLD-momentum-lookback30-threshold0), `ord_mwn41qbt001` (IWM-mean_reversion-entry1-5-period10).
- `riskApproval.measured.reduceOnly: true` exits: 11. Risk-opening (null/false): 17.
- Missing promoted evidence: 16/17 risk-opening orders (all but `ord_mwu2xtwj001`), 10/11 exits, 26/28 overall. Prior tick's 16/17 verified, not assumed.
- Example gap: `ord_mwokutsg007` IWM buy, `reduceOnly: null`, no backingStrategy.

## Desk decisions (7)
- XOM-trend-fast10-slow30 — skipped: no entry signal.
- GLD-momentum-lookback30-threshold0 — skipped: already at target.
- IWM-mean_reversion-entry1-5-period10 — skipped: no entry signal.
- AAPL-trend-fast10-slow20 — skipped: already at target.
- CL-mean_reversion-entry1-period10 — refused: data integrity, 30.7% of expected sessions missing.
- XMRUSD-mean_reversion-entry2-period30 — skipped: no entry signal.
- GLD-momentum-lookback30-threshold0-02 — skipped: already at target.

## Hard limits vs observed state (no limit loosened)
- Position ≤20%: AAPL 15.07%, GLD 15.07%; 2 open ≤6.
- Gross/leverage ≤100%/≤2: 281,307 IDR / NAV 933,396 = 30.14%; leverage 0.3014.
- Drawdown ≤25%: 6.66%; net -15.10 IDR ≈0.0016% of NAV vs maxDailyLossPct 5%; tradesToday 0 ≤20.
- Order size: min notional 5,000 IDR (smallest order 5,070.14); max orderPctOfNav 15.01% ≤20%. Limits unchanged at 0.2/1/2/0.25/0.05/6/20/5000/0.2.

## Safety and reporting
- `risk.killSwitch: false` (file `risk-kill-switch`). No live-trading or real-capital enablement field exists in the snapshot; notes cite `paper_only`. No live trading/real capital enabled in observed state.
- Reporting gap: `refusals: []`, `refusalCount: 0`, yet the desk decision records a refusal for CL-mean_reversion-entry1-period10.

## Strategy evidence consistency
- Every referenced strategy id (order reasons, backingStrategy, 7 decisions, promotions) resolves to one of 16 `strategies[].id`; no orphan ids.
- Four records have `validation.result: "pass"` plus nested `validation.refused` and `demotedAt`: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10.
- Yes, that contradicts top-level `demotions: []`; per-record demotion timestamps also exist on XOM-trend-fast10-slow30, GLD-momentum-lookback30-threshold0 and IWM-mean_reversion-entry1-5-period10.
- Nested refusals (04:02:09.570–09.639Z) post-date the stale "pass" validation stamps.

Verdict: simulated book stays within hard limits and kill switch is off, but promotion evidence, refusal counting and demotion totals are inconsistent.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

# Standing compliance patrol — 2026-11-25 11:32

Source: `state/business-snapshot.json` (generatedAt 1795606329850).

## Orders: promoted-evidence audit
- 28 orders; all 28 carry `riskApproval`; 2 carry `backingStrategy.promotedAt`: ord_mwu2xtwj001 (opening) and ord_mwn41qbt001 (reduce-only exit).
- Using `measured.reduceOnly`: 11 exits (true), 17 openings (null/false).
- Missing promoted evidence: 26/28 = 16 of 17 openings + 10 of 11 exits. Prior "15 of 17" was wrong.
- Only risk-opening with promotedAt: ord_mwu2xtwj001; ord_mwn41qbt001 is an exit, not an opening.

## Seven desk decisions
- XOM-trend-fast10-slow30: skipped, no entry signal.
- GLD-momentum-lookback30-threshold0: skipped, already at target.
- IWM-mean_reversion-entry1-5-period10: skipped, no entry signal.
- AAPL-trend-fast10-slow20: skipped, already at target.
- CL-mean_reversion-entry1-period10: refused, data integrity: 30.7% of expected sessions missing.
- XMRUSD-mean_reversion-entry2-period30: skipped, no entry signal.
- GLD-momentum-lookback30-threshold0-02: skipped, already at target.
- Gap: `refusalCount: 0` / `refusals: []` despite the CL-mean_reversion-entry1-period10 refusal.

## Hard limits vs observed state
- Position ≤0.20: ~0.151 NAV; gross ≤1: 0.301; leverage ≤2: 0.301 — within.
- Drawdown ≤0.25: 0.0666; daily loss ≤0.05: net -15.10 IDR (~0.0016% NAV) — within.
- Open positions ≤6: 2; daily trades ≤20: 0 (`risk.tradesToday`) — within.
- Notional ≥5000 IDR: min 5070.14; order ≤0.20 NAV: max ~0.1502 — within. No limit relaxed or breached.
- `risk.killSwitch: false`; no live-trading/real-capital enable flag; simulated book only.

## Strategy records
- `validation.result: "pass"` + nested `validation.refused` + `demotedAt`: XLE-trend-fast10-slow20; XOM-trend-fast15-slow20; XOM-trend-fast10-slow40; JPM-mean_reversion-entry1-5-period10. Yes, this contradicts top-level `demotions: []`.
- 0.55-Sharpe refusal ("sharpe 0.55 is below 1") is JPM-mean_reversion-entry1-5-period10, not AAPL; AAPL-trend-fast10-slow20: pass, no nested refused, `demotedAt: null`.
- Every cited strategy id matches the 16 records verbatim; no id swapped.

Verdict: no hard-limit breach, but promotion evidence, refusal count and demotion ledger are incomplete.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

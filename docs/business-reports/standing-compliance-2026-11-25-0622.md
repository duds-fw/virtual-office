# Standing compliance patrol — 2026-11-25 06:22

Source: `state/business-snapshot.json`, generatedAt `1795587729860`.

## Promotion evidence (28 orders)
- 28/28 have `riskApproval`; 2/28 have `backingStrategy.promotedAt`.
- 11 reduce-only exits (`measured.reduceOnly === true`), 17 risk-opening (`false`/`null`).
- Risk-opening missing promoted evidence: **16 of 17**; only `ord_mwu2xtwj001` (opening) has `promotedAt`.
- Exits missing: **10 of 11**; only `ord_mwn41qbt001` has `promotedAt` and it is reduce-only.
- Total missing **26 of 28** (16 openings + 10 exits); prior "15 of 17" was wrong.

## Desk decisions (7)
- `XOM-trend-fast10-slow30` — skipped: no entry signal.
- `GLD-momentum-lookback30-threshold0` — skipped: already at target.
- `IWM-mean_reversion-entry1-5-period10` — skipped: no entry signal.
- `AAPL-trend-fast10-slow20` — skipped: already at target.
- `CL-mean_reversion-entry1-period10` — **REFUSED**: "data integrity: 30.7% of expected sessions missing".
- `XMRUSD-mean_reversion-entry2-period30` — skipped: no entry signal.
- `GLD-momentum-lookback30-threshold0-02` — skipped: already at target.

## Reporting gaps
- `refusalCount: 0`, `refusals: []` vs recorded CL refusal: reporting gap.
- `validation.result: "pass"` + nested `validation.refused` + `demotedAt` on 4: `XLE-trend-fast10-slow20`, `XOM-trend-fast15-slow20`, `XOM-trend-fast10-slow40`, `JPM-mean_reversion-entry1-5-period10`; refused 2026-11-25T06:22:09Z (OOS -0.97 / -0.24 / 0.40, sharpe 0.55).
- `demotions: []` contradicts their non-null `demotedAt`.
- 0.55-Sharpe refusal is `JPM-mean_reversion-entry1-5-period10`, not AAPL (`AAPL-trend-fast10-slow20`: pass, no `refused`, Sharpe 1.16); NVDA's refusal cites 0.57.

## Hard limits vs observed
- Position 0.20: peak 0.150135. Gross 1 / leverage 2: peak 0.749592; current leverage 0.301381.
- Drawdown 0.25: 0.066604. Daily loss 0.05 / trades 20: `tradesToday` 0, net -15.10 on NAV 933,396 (~0.0016%).
- Open positions 6: peak 5, current 2. Notional floor 5,000: min order 5,070.14 IDR; orderPct 0.150047 ≤ 0.20.
- No breach; no limit loosened.

## Safety
- `risk.killSwitch: false`; no live-trading/real-capital enablement; all orders desk-sourced, simulated book (1,000,000 IDR).

Verdict: limits hold; promoted-evidence and refusal/demotion reporting are inconsistent.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

# Standing compliance patrol — 2026-11-25 07:32

Snapshot: `state/business-snapshot.json`, generatedAt `1795591929863`. Read-only review against the office's own rules.

## Promoted evidence on orders
- 28/28 orders carry `riskApproval`; 2/28 carry `backingStrategy.promotedAt`.
- By `riskApproval.measured.reduceOnly`: 17 risk-opening orders (false/null), 11 reduce-only exits (true).
- Risk-opening orders missing promoted evidence: **16 of 17**; only `ord_mwu2xtwj001` (risk-opening, GLD) carries `promotedAt` 1795154863611.
- Reduce-only exits missing promoted evidence: 10 of 11; `ord_mwn41qbt001` (IWM) is the sole exit with `promotedAt` 1795066165915 — it is an exit, not an opening.
- Total missing promoted evidence: **26 of 28** (16 openings + 10 exits). The earlier "15 of 17" tally was a miscount.

## Desk decisions (7)
- XOM-trend-fast10-slow30 / XOM — skipped, "no entry signal".
- GLD-momentum-lookback30-threshold0 / GLD — skipped, "already at target".
- IWM-mean_reversion-entry1-5-period10 / IWM — skipped, "no entry signal".
- AAPL-trend-fast10-slow20 / AAPL — skipped, "already at target".
- **CL-mean_reversion-entry1-period10 / CL — refused**: "data integrity: 30.7% of expected sessions missing".
- XMRUSD-mean_reversion-entry2-period30 / XMRUSD — skipped, "no entry signal".
- GLD-momentum-lookback30-threshold0-02 / GLD — skipped, "already at target".
- Reporting gap: `refusals: []` and `refusalCount: 0` despite the recorded CL refusal above.

## Hard limits vs observed state (no breach; no limit loosened)
- Position 0.2 vs observed post-position ≤0.1501; gross 1 vs current gross 0.3014 and post-gross ≤0.7496.
- Leverage 2 vs current 0.3014 / post ≤0.7496; drawdown 0.25 vs current 0.0666.
- Daily loss 0.05 vs worst observed `dailyChangePct` 0.0485; net -15.10 IDR on NAV 933,396.19.
- Open positions 6 vs current 2 / observed max 5; daily trades 20 vs current 0 / observed max 3.
- Minimum notional 5,000 IDR vs smallest order 5,070.14; max order 0.2 NAV vs observed ≤0.1501.

## Safety and strategy records
- `risk.killSwitch: false`; no live-trading or real-capital flag is enabled in the snapshot; simulated book only (capital 1,000,000 IDR, NAV 933,396.19 IDR).
- `validation.result: "pass"` together with nested `validation.refused` and `demotedAt` on four: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10. Yes — these contradict top-level `demotions: []`.
- The "sharpe 0.55 is below 1" refusal belongs to JPM-mean_reversion-entry1-5-period10, not AAPL; AAPL-trend-fast10-slow20 has pass validation with no refusal or demotion.

Verdict: evidence, refusal-log and demotion-log gaps remain; hard limits hold and the book stays simulated with the kill switch inactive.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

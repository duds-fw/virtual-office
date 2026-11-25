# Standing Compliance Patrol — 2026-11-25 08:52

Snapshot `generatedAt 1795596729857` (`date 2026-11-25`). Read-only review of the recorded simulated book.

## Promoted-evidence audit (orders)
- 28 orders total; all 28 carry `riskApproval`. Only 2 approvals carry `backingStrategy.promotedAt`.
- Split by `riskApproval.measured.reduceOnly`: 17 risk-opening (false|null), 11 reduce-only exits (true).
- Risk-opening missing promoted evidence: **16 of 17** — only `ord_mwu2xtwj001` (risk-opening, GLD) carries `promotedAt` (1795154863611).
- `ord_mwn41qbt001` is a **reduce-only exit**, not an opening; it carries `promotedAt` (1795066165915, `quality_assurance`).
- Reduce-only exits missing promoted evidence: 10 of 11. Total lacking evidence: **26 of 28** (16 openings + 10 exits).
- Prior "15 of 17" tick was a miscount; corrected from every order record.

## Desk decisions (7)
- XOM-trend-fast10-slow30 / XOM — skipped: no entry signal
- GLD-momentum-lookback30-threshold0 / GLD — skipped: already at target
- IWM-mean_reversion-entry1-5-period10 / IWM — skipped: no entry signal
- AAPL-trend-fast10-slow20 / AAPL — skipped: already at target
- **CL-mean_reversion-entry1-period10 / CL — REFUSED: "data integrity: 30.7% of expected sessions missing"**
- XMRUSD-mean_reversion-entry2-period30 / XMRUSD — skipped: no entry signal
- GLD-momentum-lookback30-threshold0-02 / GLD — skipped: already at target

## Hard limits vs observed state (no limit loosened)
- Position <=0.20 vs max observed 0.1500 — within.
- Gross <=1.00 vs max 0.7496 — within. Leverage <=2 vs max 0.7496 — within.
- Drawdown <=0.25 vs account 0.0666 and max strategy 0.2358 — within.
- Daily loss <=0.05 vs worst observed dailyChangePct -0.0485 — within.
- Open positions <=6 vs max observed 5 (current 2) — within.
- Daily trades <=20 vs max 3 (current 0) — within.
- Min notional >=5000 IDR vs smallest order 5070.14 — within.
- Max order notional <=0.20 NAV vs max observed 0.1500 — within.

## Safety flags
- `risk.killSwitch: false` — kill switch off / not engaged.
- No live-trading or real-capital enablement field exists in the snapshot; capital 1,000,000 IDR is simulated. Live trading and real capital off.

## Reporting gaps
- `refusalCount: 0` and `refusals: []`, yet the desk decision log records the CL refusal (30.7% sessions missing) — refusal not surfaced in the counter.
- 4 strategies carry `validation.result: "pass"` plus nested `validation.refused` and `demotedAt`: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10. This contradicts top-level `demotions: []` (10 strategies carry demotedAt).
- Every strategy id verified against the file. The 0.55-Sharpe refusal ("sharpe 0.55 is below 1") belongs to **JPM-mean_reversion-entry1-5-period10**, not AAPL — AAPL-trend-fast10-slow20 is pass with no `refused` and `demotedAt: null`.

Verdict: Simulated book within all hard limits and kill switch off, but promoted-evidence and refusal/demotion reporting gaps persist.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

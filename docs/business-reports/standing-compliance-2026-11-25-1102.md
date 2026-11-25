# Standing compliance patrol — 2026-11-25 11:02

Source: `state/business-snapshot.json`, generatedAt 1795604529856.

## Order evidence (28 orders)
- All 28 carry `riskApproval`; 2 carry `backingStrategy.promotedAt`: `ord_mwu2xtwj001` (risk-opening) and `ord_mwn41qbt001` (reduce-only exit).
- By `riskApproval.measured.reduceOnly`: 17 risk-opening orders (`false`/`null`), 11 reduce-only exits (`true`).
- Risk-opening missing promoted evidence: **16 of 17** — only `ord_mwu2xtwj001` has it. The earlier 15-of-17 count was wrong.
- Reduce-only exits missing promoted evidence: **10 of 11** — `ord_mwn41qbt001` has `promotedAt` but is an exit, not an opening.
- Total lacking promoted evidence: **26 of 28 = 16 openings + 10 exits**. Confirmed against every record.

## Desk decisions (7; every strategy id verified present in `strategies`)
- `XOM-trend-fast10-slow30` — skipped: no entry signal
- `GLD-momentum-lookback30-threshold0` — skipped: already at target
- `IWM-mean_reversion-entry1-5-period10` — skipped: no entry signal
- `AAPL-trend-fast10-slow20` — skipped: already at target
- `CL-mean_reversion-entry1-period10` — **refused**: data integrity: 30.7% of expected sessions missing (CL desk refusal)
- `XMRUSD-mean_reversion-entry2-period30` — skipped: no entry signal
- `GLD-momentum-lookback30-threshold0-02` — skipped: already at target

## Hard limits vs observed state (no breach; no limit loosened)
- Position 20% vs 15.01% peak post-order and ~15% current positions; gross 100% vs 74.96% peak, 30.14% now.
- Leverage 2 vs 0.75 peak, 0.301 now; drawdown 25% vs 6.66% account (worst strategy 23.6%).
- Daily loss 5% vs -4.85% worst `dailyChangePct`; account net -15.10 IDR (~-0.0016% NAV).
- Open positions 6 vs 5 peak, 2 now; daily trades 20 vs 3 peak, 0 now.
- Min notional 5,000 IDR vs lowest 5,070.14 IDR; max order 20% NAV vs 15.01% peak.

## Safety, consistency, reporting gaps
- `risk.killSwitch: false`; no live-trading or real-capital enablement in the snapshot; simulated book, 1,000,000 IDR paper capital.
- `refusals: []` / `refusalCount: 0` despite the recorded CL refusal decision — reporting gap.
- `validation.result: "pass"` with nested `validation.refused` and non-null `demotedAt`: `XLE-trend-fast10-slow20`, `XOM-trend-fast15-slow20`, `XOM-trend-fast10-slow40`, `JPM-mean_reversion-entry1-5-period10`.
- Those 4 demoted records do contradict top-level `demotions: []` — demotion evidence exists only inside strategy records.
- The "sharpe 0.55 is below 1" refusal belongs to `JPM-mean_reversion-entry1-5-period10`, not AAPL; `AAPL-trend-fast10-slow20` is a clean pass.

Verdict: limits and kill switch hold, but promotion evidence, refusal accounting and demotion records are inconsistent and need repair.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

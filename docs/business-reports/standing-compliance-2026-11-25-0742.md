# Standing compliance patrol — 2026-11-25 07:42
Snapshot `state/business-snapshot.json`, generatedAt `1795592529920`.

## Orders
- 28 orders; all 28 have `riskApproval`; 2 approvals carry `backingStrategy.promotedAt`.
- By `measured.reduceOnly`: 17 risk-opening (false/null), 11 reduce-only exits (true).
- Risk-opening missing promoted evidence: **16 of 17** (not 15) — only `ord_mwu2xtwj001` has `promotedAt`.
- Exit `ord_mwn41qbt001` also has `promotedAt` but is reduce-only; 10 of 11 exits lack it.
- Total missing: **26 of 28** = 16 openings + 10 exits.

## Desk decisions
- XOM-trend-fast10-slow30 / XOM — skipped: no entry signal.
- GLD-momentum-lookback30-threshold0 / GLD — skipped: already at target.
- IWM-mean_reversion-entry1-5-period10 / IWM — skipped: no entry signal.
- AAPL-trend-fast10-slow20 / AAPL — skipped: already at target.
- CL-mean_reversion-entry1-period10 / CL — refused: data integrity, 30.7% of expected sessions missing.
- XMRUSD-mean_reversion-entry2-period30 / XMRUSD — skipped: no entry signal.
- GLD-momentum-lookback30-threshold0-02 / GLD — skipped: already at target.

## Hard limits vs observed (no breach; none looser)
- Position 20%: max 15.01%; gross 100% and leverage 2x: current 30.14%, worst post 74.96%.
- Drawdown 25%: 6.66%; daily loss 5%: net -15.10 IDR (~0.002% NAV), tradesToday 0.
- Open positions 6: current 2, worst post 5; daily trades 20: 0 today.
- Min notional 5,000 IDR: smallest order 5,070.14; max order 20% NAV: largest 15.01%.

## Safety / records
- `killSwitch=false`; no `liveTrading`/`realCapital` enablement; 28/28 orders `source=desk`, simulated fills, `paper_only` notes.
- `refusalCount: 0`, `refusals: []` conflict with the CL refusal — reporting gap.
- `validation.result="pass"` + nested `validation.refused` + `demotedAt`: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10.
- Yes: those per-record demotions contradict top-level `demotions: []`; pass+refused is also inconsistent.
- Verified ids: `sharpe 0.55 is below 1` belongs to JPM-mean_reversion-entry1-5-period10, not AAPL-trend-fast10-slow20 (pass, no refused, demotedAt null).

Verdict: within hard limits and paper-only, but promoted-evidence, refusal and demotion records are incomplete.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

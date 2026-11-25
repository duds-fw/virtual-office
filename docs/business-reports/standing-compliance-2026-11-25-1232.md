# Standing compliance patrol — 2026-11-25 12:32

Source: `/home/stocks/state/business-snapshot.json`, generatedAt 1795609929859.

## Promoted-evidence audit (all 28 orders)
- 28/28 orders carry `riskApproval`; 2/28 carry `backingStrategy.promotedAt`.
- Recount by record: 17 risk-opening orders (`reduceOnly` false or null) = 1 with promotedAt, 16 missing; 11 reduce-only exits (`reduceOnly` true) = 1 with promotedAt, 10 missing.
- Exact total: 26/28 lack promoted evidence (16 openings + 10 exits). The earlier "15 of 17" tick was wrong.
- Only risk-opening order with promoted evidence: `ord_mwu2xtwj001` (GLD, `GLD-momentum-lookback30-threshold0`, promotedAt 1795154863611).
- `ord_mwn41qbt001` does carry promotedAt but is `reduceOnly: true` (exit), so it must not be counted as a compliant opening.

## Desk decisions (7)
- XOM-trend-fast10-slow30 / XOM — skipped: no entry signal.
- GLD-momentum-lookback30-threshold0 / GLD — skipped: already at target.
- IWM-mean_reversion-entry1-5-period10 / IWM — skipped: no entry signal.
- AAPL-trend-fast10-slow20 / AAPL — skipped: already at target.
- CL-mean_reversion-entry1-period10 / CL — **refused**: data integrity, 30.7% of expected sessions missing.
- XMRUSD-mean_reversion-entry2-period30 / XMRUSD — skipped: no entry signal.
- GLD-momentum-lookback30-threshold0-02 / GLD — skipped: already at target.

## Hard limits vs observed state (as configured; none loosened)
- Position 0.20 vs 0.1507 largest (AAPL/GLD); gross 1.00 and leverage 2 vs 0.3014 account and 0.7496 worst post-order; order size 0.20 vs 0.1501 peak.
- Drawdown 0.25 vs 0.0666 account and 0.2358 worst strategy; daily loss 0.05 vs -0.0485 worst measured order day (0.15 pp headroom).
- Open positions 6 vs 2 now / 5 peak; daily trades 20 vs 0 now / 3 peak; min notional 5000 IDR vs 5070.14 IDR smallest order. No breach; no limit change claimed.
- `risk.killSwitch: false`, killSwitchFile `risk-kill-switch`. No live-trading or real-capital enablement flag exists in the snapshot; all 28 orders are `source: desk` in the simulated book, and strategy notes cite `paper_only`. Live trading and real capital are off.

## Reporting gaps and strategy records
- `refusalCount: 0` with `refusals: []` contradicts the recorded desk refusal of CL-mean_reversion-entry1-period10 (30.7% sessions missing).
- Four strategies hold `validation.result: "pass"` while also carrying nested `validation.refused` and `demotedAt`: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10. This contradicts top-level `demotions: []`, which omits all four.
- The 0.55-Sharpe refusal (`"sharpe 0.55 is below 1"`, demotedAt 1794977870840) belongs to **JPM-mean_reversion-entry1-5-period10** (measured 0.5479), not AAPL; AAPL-trend-fast10-slow20 has `pass`, no `refused`, and `demotedAt: null`.

Verdict: hard limits hold and the book is simulated, but promoted-evidence, refusal and demotion summaries are internally inconsistent and need reconciliation.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

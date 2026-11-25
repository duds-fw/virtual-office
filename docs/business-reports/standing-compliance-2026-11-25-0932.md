# Standing compliance patrol — 2026-11-25 09:32

Snapshot `1795599129863`; read-only.

## Orders (28)
- 28/28 carry `riskApproval`; 2 carry `backingStrategy.promotedAt`.
- 17 risk-opening (reduceOnly false/null), 11 reduce-only exits (true).
- Openings missing promoted evidence 16/17: only `ord_mwu2xtwj001` has promotedAt (1795154863611); earlier 15/17 was wrong.
- Exits missing 10/11: `ord_mwn41qbt001` has promotedAt (1795066165915) but is reduce-only.
- Total 26/28 missing (16 openings + 10 exits), recounted across all records.

## Desk decisions (7)
1. XOM-trend-fast10-slow30 / XOM — skipped: no entry signal
2. GLD-momentum-lookback30-threshold0 / GLD — skipped: already at target
3. IWM-mean_reversion-entry1-5-period10 / IWM — skipped: no entry signal
4. AAPL-trend-fast10-slow20 / AAPL — skipped: already at target
5. CL-mean_reversion-entry1-period10 / CL — refused: data integrity: 30.7% of expected sessions missing
6. XMRUSD-mean_reversion-entry2-period30 / XMRUSD — skipped: no entry signal
7. GLD-momentum-lookback30-threshold0-02 / GLD — skipped: already at target

## Hard limits (all met, none relaxed)
- Position 0.2 vs max observed 0.1501; order notional 0.2 vs 0.1501.
- Gross 1 vs 0.7496 peak (now 0.3014); leverage 2 vs 0.7496 peak (now 0.3014).
- Drawdown 0.25 vs 0.0666; daily loss 0.05 vs -0.0485 worst; tradesToday 0.
- Open positions 6 vs 5 peak (now 2); daily trades 20 vs 3 peak (now 0).
- Min notional 5000 vs smallest 5070.14.

## Safety
- `killSwitch: false` (off); no live-trading or real-capital field in snapshot; `paper_only` notes; 28 desk fills, simulated IDR book.

## Gaps
- `refusalCount: 0` / `refusals: []` vs CL-mean_reversion-entry1-period10 refusal — reporting gap.
- 4 records have `validation.result: "pass"` + nested `validation.refused` + `demotedAt`: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10; contradicts `demotions: []`.
- 16 strategy ids verified: 0.55-Sharpe refusal ("sharpe 0.55 is below 1") is JPM-mean_reversion-entry1-5-period10, not AAPL-trend-fast10-slow20 (pass, demotedAt null).

Verdict: Limits and safety flags clean; evidence, refusal and demotion records need repair.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

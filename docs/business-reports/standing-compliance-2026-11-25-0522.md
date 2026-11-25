# Standing compliance patrol — 2026-11-25 05:22

Source: `state/business-snapshot.json` (generatedAt `1795584129843`). Recounted from every order record.

## Order evidence
- 28 orders; 28/28 carry `riskApproval`.
- 2/28 approvals carry `backingStrategy.promotedAt`: `ord_mwu2xtwj001` (risk-opening, 1795154863611) and `ord_mwn41qbt001` (reduce-only exit, 1795066165915).
- By `riskApproval.measured.reduceOnly`: 17 risk-opening (null/false), 11 reduce-only exits (true).
- Risk-opening orders missing promoted evidence: **16 of 17** (prior 15-of-17 count was wrong).
- All orders missing it: **26 of 28 = 16 openings + 10 exits**; the one promoted exit is `ord_mwn41qbt001`.

## Desk decisions (7)
- `XOM-trend-fast10-slow30` / XOM — skipped: no entry signal
- `GLD-momentum-lookback30-threshold0` / GLD — skipped: already at target
- `IWM-mean_reversion-entry1-5-period10` / IWM — skipped: no entry signal
- `AAPL-trend-fast10-slow20` / AAPL — skipped: already at target
- `CL-mean_reversion-entry1-period10` / CL — **refused**: "data integrity: 30.7% of expected sessions missing"
- `XMRUSD-mean_reversion-entry2-period30` / XMRUSD — skipped: no entry signal
- `GLD-momentum-lookback30-threshold0-02` / GLD — skipped: already at target

## Hard limits vs observed state (none relaxed)
- Position 0.2: largest holding 15.1% NAV; gross 1: 30.1%; leverage 2: 0.301 (worst recorded post 0.750).
- Drawdown 0.25: 0.067; daily loss 0.05: ~0.0016%; open positions 6: 2 (worst 5); daily trades 20: 0 (worst 3).
- Min notional IDR 5,000: smallest order 5,070; order share 0.2: largest 15.0%.
- Every configured limit holds; observed values are below, not above, each bound.

## Safety state
- `risk.killSwitch: false` (off). No live-trading or real-capital flag is set in the snapshot; all orders are desk-sourced on a simulated IDR book.

## Reporting gaps
- `refusalCount: 0` and `refusals: []`, yet decisions record the CL refusal above — under-reported by 1.
- `validation.result: "pass"` plus nested `validation.refused` and non-null `demotedAt`: `XLE-trend-fast10-slow20`, `XOM-trend-fast15-slow20`, `XOM-trend-fast10-slow40`, `JPM-mean_reversion-entry1-5-period10`. Yes — this contradicts top-level `demotions: []` (10 records carry `demotedAt`).
- Strategy ids verified: all 16 records, 7 decision ids, 5 promotion ids and order/reason ids resolve in-file; no unknown ids.

**Verdict:** Hard limits and kill switch hold, but promoted-evidence coverage, refusal count and demotion ledger are incomplete.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

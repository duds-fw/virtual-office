# Standing compliance patrol — 2026-11-25 09:42

Snapshot `state/business-snapshot.json` generatedAt `1795599729845`; 1,000,000 IDR simulated book.

## Orders (28)
- `riskApproval`: 28/28; approval `backingStrategy.promotedAt`: 2/28.
- `measured.reduceOnly: true` exits: 11; openings (`false`/`null`): 17.
- Openings missing promoted evidence: **16 of 17**; only `ord_mwu2xtwj001` has `promotedAt`, while `ord_mwn41qbt001` is a reduce-only exit, not an opening.
- Exits missing promoted evidence: **10 of 11** (only `ord_mwn41qbt001` has it).
- Total missing: **26 of 28** (16 openings + 10 exits); prior "15 of 17" miscount corrected.

## Desk decisions (7)
1. XOM-trend-fast10-slow30 — skipped, no entry signal.
2. GLD-momentum-lookback30-threshold0 — skipped, already at target.
3. IWM-mean_reversion-entry1-5-period10 — skipped, no entry signal.
4. AAPL-trend-fast10-slow20 — skipped, already at target.
5. CL-mean_reversion-entry1-period10 — **refused**: data integrity, 30.7% of expected sessions missing.
6. XMRUSD-mean_reversion-entry2-period30 — skipped, no entry signal.
7. GLD-momentum-lookback30-threshold0-02 — skipped, already at target.

## Gaps
- `refusalCount: 0` / `refusals: []` vs recorded CL refusal: reporting gap.
- `pass` + nested `validation.refused` + `demotedAt` on 4: `XLE-trend-fast10-slow20`, `XOM-trend-fast15-slow20`, `XOM-trend-fast10-slow40`, `JPM-mean_reversion-entry1-5-period10` (0.55 Sharpe is JPM, not AAPL); record-level demotions contradict `demotions: []`.
- All 16 strategy ids verified: XLE-trend-fast10-slow20, XLE-trend-fast10-slow30, XOM-trend-fast10-slow30, GLD-momentum-lookback30-threshold0, NVDA-mean_reversion-entry1-period20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-period30, IWM-mean_reversion-entry1-5-period10, JPM-mean_reversion-entry1-5-period10, AAPL-trend-fast10-slow20, XOM-trend-fast30-slow40, CL-mean_reversion-entry1-period10, CL-mean_reversion-entry1-5-period10, XMRUSD-mean_reversion-entry2-period30, GLD-momentum-lookback30-threshold0-02.

## Hard limits (observed vs configured; none looser)
- Position 15.0% vs 20%; gross/leverage 30.1% vs 100%/200%; drawdown 6.66% vs 25%.
- Open positions 2 vs 6; tradesToday 0 vs 20; daily net -15.10 IDR vs 5% (~46,670 IDR).
- Smallest order 5,070.14 IDR vs 5,000 min; largest order 15.0% NAV vs 20% cap.
- `risk.killSwitch: false` (off); no live-trading/real-capital flag; notes `paper_only`; simulated IDR book.

Verdict: Limits hold; promoted-evidence, refusal and demotion records need repair.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

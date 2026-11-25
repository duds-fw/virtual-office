# Standing Compliance Patrol — 2026-11-25 11:22

Snapshot generatedAt 1795605729891 (2026-11-25).

## Order evidence (28)
- `riskApproval` on 28/28 orders.
- `backingStrategy.promotedAt` on 2/28: `ord_mwu2xtwj001` (risk-opening, 1795154863611), `ord_mwn41qbt001` (reduce-only exit, 1795066165915).
- By `measured.reduceOnly`: 17 risk-opening (false/null), 11 exits (true).
- Missing promoted evidence 26/28 = 16/17 openings + 10/11 exits; prior "15 of 17" wrong.

## Desk decisions (7)
1. XOM-trend-fast10-slow30 — skipped: no entry signal
2. GLD-momentum-lookback30-threshold0 — skipped: already at target
3. IWM-mean_reversion-entry1-5-period10 — skipped: no entry signal
4. AAPL-trend-fast10-slow20 — skipped: already at target
5. CL-mean_reversion-entry1-period10 — REFUSED: data integrity: 30.7% of expected sessions missing
6. XMRUSD-mean_reversion-entry2-period30 — skipped: no entry signal
7. GLD-momentum-lookback30-threshold0-02 — skipped: already at target

## Hard limits (unchanged) vs observed
- Position 0.1507/0.1507 ≤0.20; gross/leverage 0.3014 ≤1.00/2.0; drawdown 0.0666 ≤0.25 — pass.
- Open positions 2 ≤6; tradesToday 0 ≤20; net -15.10 IDR (no 0.05 daily-loss breach); min notional 5,070.14 ≥5,000; max order 0.1501 ≤0.20 NAV — pass.
- `risk.killSwitch: false`; no liveTrading/realCapital flag; `paper_only` notes.

## Gaps
- `refusalCount: 0`, `refusals: []` despite CL refusal — undercount by 1.
- `demotions: []` contradicts 4 `pass`+nested `refused`+`demotedAt` records: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10.
- 16 ids verified: XLE-{trend-fast10-slow20,trend-fast10-slow30}; XOM-{trend-fast10-slow30,trend-fast15-slow20,trend-fast10-slow40,trend-fast30-slow40}; GLD-{momentum-lookback30-threshold0,momentum-lookback30-threshold0-02}; NVDA-mean_reversion-entry1-period20; JPM-{mean_reversion-entry1-period30,mean_reversion-entry1-5-period10}; IWM-mean_reversion-entry1-5-period10; AAPL-trend-fast10-slow20; CL-{mean_reversion-entry1-period10,mean_reversion-entry1-5-period10}; XMRUSD-mean_reversion-entry2-period30.
- "sharpe 0.55 is below 1" refusal = JPM-mean_reversion-entry1-5-period10, not AAPL (pass, no refused).

Verdict: CONDITIONAL — limits/kill switch hold; logs inconsistent.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

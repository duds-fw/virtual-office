# Standing Compliance Patrol — 2026-11-25 10:42

Snapshot `generatedAt 1795603329855`, date 2026-11-25 (read-only).

## Order evidence
- 28 orders, all 28 with `riskApproval`; 2 with `backingStrategy.promotedAt`: ord_mwu2xtwj001 and ord_mwn41qbt001.
- By `measured.reduceOnly`: 17 risk-opening (false/null), 11 reduce-only exits (true).
- Risk-opening missing promotedAt: **16 of 17** — only ord_mwu2xtwj001 has it; ord_mwn41qbt001 is a reduce-only exit. Prior tick's 15/17 was wrong.
- Exits missing it: 10 of 11. Total **26 of 28** lack it (16 openings + 10 exits).

## Desk decisions (7)
1. XOM-trend-fast10-slow30 / XOM — skipped: no entry signal.
2. GLD-momentum-lookback30-threshold0 / GLD — skipped: already at target.
3. IWM-mean_reversion-entry1-5-period10 / IWM — skipped: no entry signal.
4. AAPL-trend-fast10-slow20 / AAPL — skipped: already at target.
5. CL-mean_reversion-entry1-period10 / CL — **refused**: data integrity: 30.7% of expected sessions missing.
6. XMRUSD-mean_reversion-entry2-period30 / XMRUSD — skipped: no entry signal.
7. GLD-momentum-lookback30-threshold0-02 / GLD — skipped: already at target.

## Hard limits vs observed (no breach; none looser)
- Position 0.15/0.2; gross 0.30 now, 0.75 peak/1; leverage 0.30 now, 0.75 peak/2.
- Drawdown 6.7%/25%; max daily move 4.85%/5%; open positions 2, peak 5/6.
- Trades today 0, peak 3/20; smallest notional 5,070 IDR ≥ 5,000; order % NAV 0.15/0.2.
- `killSwitch: false`; no live-trading/real-capital flag anywhere; book is simulated/paper-only.

## Gaps
- `refusalCount: 0`, `refusals: []` contradict the recorded CL refusal — reporting gap.
- `validation.result: "pass"` with nested `validation.refused` and `demotedAt`: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10.
- 11 strategies carry `demotedAt` while `demotions: []` — yes, contradiction.
- All 16 strategy ids verified: 0.55-Sharpe refusal is JPM-mean_reversion-entry1-5-period10, not AAPL (AAPL pass, no refused, demotedAt null).

Verdict: Limits respected and kill switch off, but promotion-evidence and refusal accounting are non-compliant.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

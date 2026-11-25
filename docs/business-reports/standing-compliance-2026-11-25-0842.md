# Standing compliance patrol — 2026-11-25 08:42

Source: `/home/stocks/state/business-snapshot.json` (generatedAt `1795596129876`). Snapshot only.

## Order evidence
- 28 orders; all 28 have `riskApproval`.
- 17 risk-opening (`reduceOnly` false/null) and 11 reduce-only exits (true).
- `backingStrategy.promotedAt` on 2: `ord_mwu2xtwj001` (opening), `ord_mwn41qbt001` (reduce-only exit).
- Missing promoted evidence: **16/17 openings, 10/11 exits, 26/28 orders**. Earlier "15 of 17" is wrong; reference breakdown confirmed.

## Desk decisions (7)
- Skipped — no entry signal: `XOM-trend-fast10-slow30`, `IWM-mean_reversion-entry1-5-period10`, `XMRUSD-mean_reversion-entry2-period30`.
- Skipped — already at target: `GLD-momentum-lookback30-threshold0`, `AAPL-trend-fast10-slow20`, `GLD-momentum-lookback30-threshold0-02`.
- Refused — `CL-mean_reversion-entry1-period10`: "data integrity: 30.7% of expected sessions missing".
- Gap: `refusals: []` / `refusalCount: 0` despite that refusal.

## Hard limits vs observed state
- Position ~15.07% NAV each vs 0.2; gross/leverage 0.3014 vs 1/2; 2 open positions vs 6; 0 trades today vs 20.
- Drawdown 6.66% vs 25%; net -15.10 IDR (~0.0016% NAV); worst `dailyChangePct` -4.85% vs 5%.
- Min notional 5,070.14 IDR vs 5,000; max order/position share 0.15005/0.15014 vs 0.2; worst historical post gross/leverage 0.7496, 5 positions — all within caps; no limit change proposed.
- `risk.killSwitch: false`; no live-trading or real-capital enablement in snapshot; notes say `paper_only`. Simulated book: 1,000,000 IDR capital, NAV 933,396.19 IDR.

## Strategy consistency
- `validation.result: "pass"` with nested `validation.refused` and `demotedAt` on 4: `XLE-trend-fast10-slow20`, `XOM-trend-fast15-slow20`, `XOM-trend-fast10-slow40`, `JPM-mean_reversion-entry1-5-period10`.
- Top-level `demotions: []` contradicts those `demotedAt` values.
- 0.55-Sharpe refusal is `JPM-mean_reversion-entry1-5-period10`, not `AAPL-trend-fast10-slow20` (pass, no refusal). Cited ids verified against file.

Verdict: limits and kill switch compliant; promotion evidence and refusal/demotion reporting incomplete.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

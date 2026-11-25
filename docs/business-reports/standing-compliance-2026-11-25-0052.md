# Standing compliance patrol — 2026-11-25 00:52

Source: `state/business-snapshot.json`. Read-only.

## Order evidence
- 28/28 orders carry `riskApproval`.
- 2/28 have `backingStrategy.promotedAt`: `ord_mwu2xtwj001` (risk-opening), `ord_mwn41qbt001` (exit).
- `riskApproval.measured.reduceOnly` true: 11 reduceOnly exits; false/null: 17 risk-opening orders.
- Risk-opening with promoted evidence: 1/17; **16 of 17 risk-opening orders missing promoted evidence**.

## Desk decisions (7: 6 skipped, 1 refused)
- skipped: `XOM-trend-fast10-slow30` — no entry signal.
- skipped: `GLD-momentum-lookback30-threshold0` — already at target.
- skipped: `IWM-mean_reversion-entry1-5-period10` — no entry signal.
- skipped: `AAPL-trend-fast10-slow20` — already at target.
- refused: `CL-mean_reversion-entry1-period10` — data integrity: 30.9% of expected sessions missing.
- skipped: `XMRUSD-mean_reversion-entry2-period30` — no entry signal.
- skipped: `GLD-momentum-lookback30-threshold0-02` — already at target.
- `refusalCount: 0` / `refusals: []` vs recorded CL refusal — reporting gap.

## Hard limits vs observed state
- 0.2 position/order caps vs observed max 0.150135; 5000 IDR min notional vs 5070.14 smallest fill.
- 1 gross / 2 leverage vs observed 0.3044; 0.25 drawdown vs 0.0719; 0.05 daily loss vs -0.0485 worst / -0.0057 net.
- 6 open positions vs 2; 20 daily trades vs 0. No limit looser than recorded.
- killSwitch off (`false`); no live-trading/real-capital enablement; simulated book only.

## Validation consistency
- `validation.result: "pass"` + nested `validation.refused` + `demotedAt`: `XLE-trend-fast10-slow20`, `XOM-trend-fast15-slow20`, `XOM-trend-fast10-slow40`, `JPM-mean_reversion-entry1-5-period10` (4 records; each refused on Sharpe/trade-count floor).
- Top-level `demotions: []` contradicts those `demotedAt` values (also on XOM-fast10-slow30, GLD-momentum, IWM-mean_reversion); pass+refused conflicts in-record.
- Ids verified: 16 strategies; 7 decision ids, all promotion ids and strategy-named order reasons resolve; no ghosts.

Verdict: Simulated book is inside every hard limit with kill switch off, but promoted-evidence coverage (1/17) and refusal/demotion reporting are materially incomplete.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

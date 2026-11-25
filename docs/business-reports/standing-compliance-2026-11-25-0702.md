# Standing compliance patrol — 2026-11-25 07:02

Source: `/home/stocks/state/business-snapshot.json` (date 2026-11-25, generatedAt 1795590129860). Read-only check of the unchanged order/decision set.

## Order evidence (all 28)
- `riskApproval` present: 28/28; approval carries `backingStrategy.promotedAt`: 2/28 (`ord_mwu2xtwj001`, `ord_mwn41qbt001`).
- `measured.reduceOnly === true`: 11 reduce-only exits; risk-opening (`false`/`null`): 17.
- Promoted evidence on openings: 1/17 (`ord_mwu2xtwj001`, reduceOnly false). Missing: **16 of 17 risk-opening orders** (the earlier "15 of 17" is wrong).
- Promoted evidence on exits: 1/11 (`ord_mwn41qbt001`, reduceOnly true). Missing: 10 exits.
- Total missing promoted evidence: **26 of 28 orders** (16 openings + 10 exits).

## Desk decisions (7)
- `XOM-trend-fast10-slow30` (XOM) — skipped; no entry signal.
- `GLD-momentum-lookback30-threshold0` (GLD) — skipped; already at target.
- `IWM-mean_reversion-entry1-5-period10` (IWM) — skipped; no entry signal.
- `AAPL-trend-fast10-slow20` (AAPL) — skipped; already at target.
- `CL-mean_reversion-entry1-period10` (CL) — **refused**; data integrity: 30.7% of expected sessions missing.
- `XMRUSD-mean_reversion-entry2-period30` (XMRUSD) — skipped; no entry signal.
- `GLD-momentum-lookback30-threshold0-02` (GLD) — skipped; already at target.

## Hard limits vs observed (at face value; none relaxed)
- Position 0.20 vs max observed 0.150135; gross 1.00 vs max observed 0.749592 (now 0.301381); leverage 2.00 vs max observed 0.749592 (now 0.301381).
- Drawdown 0.25 vs observed 0.066604; worst daily change -0.048514 vs daily-loss limit 0.05 (inside, but closest).
- Open positions 6 vs max observed 5 (now 2); daily trades 20 vs max observed 3 (now 0); min notional 5,000 IDR vs lowest observed 5,070.14 IDR; order notional 0.20 vs max observed 0.150050.

## Trading state
- `risk.killSwitch: false`, `risk.tradesToday: 0`; no live-trading or real-capital enablement present; strategy notes declare `paper_only`; all 28 orders have `source: "desk"`.

## Reporting gaps
- `refusalCount: 0` / `refusals: []` vs one recorded desk refusal (`CL-mean_reversion-entry1-period10`) — reporting gap, not zero refusals.
- 4 strategies carry `validation.result: "pass"` with nested `validation.refused` and `demotedAt`: `XLE-trend-fast10-slow20`, `XOM-trend-fast15-slow20`, `XOM-trend-fast10-slow40`, `JPM-mean_reversion-entry1-5-period10`. This does contradict top-level `demotions: []`.
- The 0.55-Sharpe refusal is `JPM-mean_reversion-entry1-5-period10` (refused 2026-11-25T07:02:09.557Z), not `AAPL-trend-fast10-slow20` (pass, no nested refusal, `demotedAt: null`).
- All 16 strategy ids verified verbatim: XLE-trend-fast10-slow20; XLE-trend-fast10-slow30; XOM-trend-fast10-slow30; GLD-momentum-lookback30-threshold0; NVDA-mean_reversion-entry1-period20; XOM-trend-fast15-slow20; XOM-trend-fast10-slow40; JPM-mean_reversion-entry1-period30; IWM-mean_reversion-entry1-5-period10; JPM-mean_reversion-entry1-5-period10; AAPL-trend-fast10-slow20; XOM-trend-fast30-slow40; CL-mean_reversion-entry1-period10; CL-mean_reversion-entry1-5-period10; XMRUSD-mean_reversion-entry2-period30; GLD-momentum-lookback30-threshold0-02.

Verdict: hard limits and kill switch hold, but promoted-evidence and refusal/demotion reporting remain deficient.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

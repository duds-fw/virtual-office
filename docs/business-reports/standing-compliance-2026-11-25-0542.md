# Standing compliance patrol — 2026-11-25 05:42 UTC

Snapshot: `/home/stocks/state/business-snapshot.json`, date 2026-11-25, generatedAt 1795585329841.

## Promotion evidence (recomputed over all 28 orders)
- All 28 orders carry `riskApproval`; 2 carry `backingStrategy.promotedAt` (ord_mwu2xtwj001, ord_mwn41qbt001).
- By `riskApproval.measured.reduceOnly`: 17 risk-opening orders (false/null) and 11 reduce-only exits (true).
- Risk-opening orders missing promoted evidence: **16 of 17**; only ord_mwu2xtwj001 has promotedAt (1795154863611).
- ord_mwn41qbt001 is a reduce-only exit (promotedAt 1795066165915); it does not offset the 16 missing openings.
- Exits missing promoted evidence: **10 of 11**. Total: **26 of 28** orders lack it (16 openings + 10 exits).
- The earlier "15 of 17" figure is incorrect for this unchanged order set.

## Desk decisions (7)
- `refused`: CL-mean_reversion-entry1-period10 (CL) — "data integrity: 30.7% of expected sessions missing".
- `skipped` / "no entry signal": XOM-trend-fast10-slow30, IWM-mean_reversion-entry1-5-period10, XMRUSD-mean_reversion-entry2-period30.
- `skipped` / "already at target": GLD-momentum-lookback30-threshold0, AAPL-trend-fast10-slow20, GLD-momentum-lookback30-threshold0-02.
- Reporting gap: `refusalCount: 0` and `refusals: []` despite the recorded CL desk refusal.

## Hard limits vs observed state
- Positions 15.1%/15.1% vs maxPositionPct 0.2; gross 30.1% vs 1; leverage 0.301 vs 2; drawdown 6.66% vs 0.25.
- Net -15.10 IDR on NAV 933,396.19 (~-0.0016%) vs maxDailyLossPct 0.05; open positions 2 vs 6; tradesToday 0 vs 20.
- Order notionals 5,070.14–151,693.69 IDR vs minNotionalIdr 5,000; observed orderPctOfNav <= 0.1501 vs maxOrderNotionalPct 0.2.
- All observed values are within the stated limits; no limit is loosened or changed by this snapshot.

## Kill switch and trading mode
- `risk.killSwitch: false`; killSwitchFile "risk-kill-switch"; no liveTrading or realCapital enabled field exists.
- Only paper_only compliance notes appear; no live trading or real-capital mode is enabled in the snapshot.

## Validation vs demotions
- `validation.result: "pass"` with nested `validation.refused` and `demotedAt`: XLE-trend-fast10-slow20 (OOS -0.97), XOM-trend-fast15-slow20 (OOS -0.24), XOM-trend-fast10-slow40 (OOS 0.40 / 24 trades), JPM-mean_reversion-entry1-5-period10 (sharpe 0.55).
- Yes: those four records (and other `demotedAt` records) contradict top-level `demotions: []`.
- All 16 strategy ids verified against the file: XLE-trend-fast10-slow20, XLE-trend-fast10-slow30, XOM-trend-fast10-slow30, GLD-momentum-lookback30-threshold0, NVDA-mean_reversion-entry1-period20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-period30, IWM-mean_reversion-entry1-5-period10, JPM-mean_reversion-entry1-5-period10, AAPL-trend-fast10-slow20, XOM-trend-fast30-slow40, CL-mean_reversion-entry1-period10, CL-mean_reversion-entry1-5-period10, XMRUSD-mean_reversion-entry2-period30, GLD-momentum-lookback30-threshold0-02.

## Verdict
- VERDICT: Limits and kill switch hold, but 16/17 risk-opening orders lack promoted evidence and refusal/demotion bookkeeping is inconsistent.
- Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

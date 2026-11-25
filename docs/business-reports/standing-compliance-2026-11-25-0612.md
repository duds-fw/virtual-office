# Standing compliance patrol — 2026-11-25 06:12

Source: `state/business-snapshot.json`, `generatedAt: 1795587129871`. Checked against the office's own rules; no state changed.

## Order evidence (all 28 records)
- 28/28 orders carry `riskApproval`; only 2 carry `backingStrategy` with `promotedAt`.
- `ord_mwu2xtwj001`: risk-opening (`reduceOnly: false`), promoted evidence present.
- `ord_mwn41qbt001`: reduce-only exit (`reduceOnly: true`), promoted evidence present.
- Risk-opening (`reduceOnly !== true`): 17. Missing promoted evidence: **16 of 17**; only `ord_mwu2xtwj001` has it. The earlier "15 of 17" miscount is corrected.
- Reduce-only exits (`reduceOnly: true`): 11. Missing promoted evidence: 10; only `ord_mwn41qbt001` has it.
- Total missing promoted evidence: **26 of 28** (16 openings + 10 exits).

## Desk decisions (7)
- `XOM-trend-fast10-slow30` — skipped; "no entry signal".
- `GLD-momentum-lookback30-threshold0` — skipped; "already at target".
- `IWM-mean_reversion-entry1-5-period10` — skipped; "no entry signal".
- `AAPL-trend-fast10-slow20` — skipped; "already at target".
- `CL-mean_reversion-entry1-period10` — **refused**; "data integrity: 30.7% of expected sessions missing".
- `XMRUSD-mean_reversion-entry2-period30` — skipped; "no entry signal".
- `GLD-momentum-lookback30-threshold0-02` — skipped; "already at target".

## Hard limits vs observed state (none breached, none loosened)
- maxPositionPct 0.2 vs largest observed position ~0.15 of NAV; maxGrossExposurePct 1 and maxLeverage 2 vs account gross/NAV 0.3014 and leverage 0.3014.
- maxDrawdownPct 0.25 vs account drawdown 0.0666 (largest strategy maxDD 0.2358); maxDailyLossPct 0.05 vs worst observed order dailyChangePct -0.0485.
- maxOpenPositions 6 vs 2 open (largest historical postOpenPositions 5); maxDailyTrades 20 vs `risk.tradesToday: 0`.
- minNotionalIdr 5000 vs smallest order notional 5070.14; maxOrderNotionalPct 0.2 vs largest orderPctOfNav 0.1501.
- `risk.killSwitch: false`; no live-trading or real-capital enable flag appears in the snapshot (only `paper_only` policy notes). No live trading or real capital enabled.

## Reporting gaps
- `refusalCount: 0` and `refusals: []` contradict the recorded CL desk refusal — refusal reporting gap.
- Four strategies have `validation.result: "pass"` while also carrying nested `validation.refused` and non-null `demotedAt`: `XLE-trend-fast10-slow20`, `XOM-trend-fast15-slow20`, `XOM-trend-fast10-slow40`, `JPM-mean_reversion-entry1-5-period10`. This contradicts top-level `demotions: []`.
- The "sharpe 0.55 is below 1" refusal belongs to `JPM-mean_reversion-entry1-5-period10`, not AAPL; `AAPL-trend-fast10-slow20` has validation pass and `demotedAt: null`.

Verdict: exposure limits hold and the kill switch is off, but promoted-evidence coverage and refusal/demotion records are materially inconsistent.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

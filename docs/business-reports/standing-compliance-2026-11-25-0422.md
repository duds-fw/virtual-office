# Standing compliance patrol — 2026-11-25 04:22

Source: `/home/stocks/state/business-snapshot.json`, generatedAt `1795580529843`.

## Orders and promotion evidence
- 28 orders; 28/28 carry `riskApproval`.
- 2/28 approvals carry `backingStrategy` with `promotedAt`: `ord_mwu2xtwj001`, `ord_mwn41qbt001`.
- `measured.reduceOnly === true`: 11 exits. Risk-opening orders (`false` 4 + `null` 13): 17.
- Verified: 16 of 17 risk-opening orders lack promoted backing evidence; only `ord_mwu2xtwj001` has it. Across all orders, 26/28 lack it.

## Desk decisions (all 7)
- `XOM-trend-fast10-slow30` — skipped: no entry signal.
- `GLD-momentum-lookback30-threshold0` — skipped: already at target.
- `IWM-mean_reversion-entry1-5-period10` — skipped: no entry signal.
- `AAPL-trend-fast10-slow20` — skipped: already at target.
- `CL-mean_reversion-entry1-period10` — refused: "data integrity: 30.7% of expected sessions missing".
- `XMRUSD-mean_reversion-entry2-period30` — skipped: no entry signal.
- `GLD-momentum-lookback30-threshold0-02` — skipped: already at target.

## Hard limits vs observed state
- Position: max observed 15.07% NAV vs max 20%; gross 30.14% vs max 100%; leverage 0.3014 vs max 2.
- Drawdown 6.66% vs max 25%; daily move -0.0004% vs max 5% loss; tradesToday 0 vs max 20.
- Open positions 2 vs max 6; smallest order notional IDR 5,070.14 vs min 5,000; largest order 15.01% NAV vs 20% cap.
- No limit is breached; no limit has been loosened in this snapshot.

## Safety and ledger gaps
- `risk.killSwitch: false` (off). No `liveTrading` or `realCapital` flag is present or enabled; capital IDR 1,000,000; all orders `source: "desk"`, fills simulated.
- `refusalCount: 0`, `refusals: []` contradict the recorded `CL-mean_reversion-entry1-period10` desk refusal — a reporting gap.
- 4 records carry `validation.result: "pass"` with nested `validation.refused` and `demotedAt`: `XLE-trend-fast10-slow20`, `XOM-trend-fast15-slow20`, `XOM-trend-fast10-slow40`, `JPM-mean_reversion-entry1-5-period10`. This contradicts top-level `demotions: []`.
- All 16 strategy ids in the snapshot verified against the file; all 7 decision `strategyId` values resolve to those records, no orphan ids.

Verdict: risk limits hold and the book is simulated, but promotion evidence, refusal reporting, and the demotion ledger are incomplete.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

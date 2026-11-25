# Standing compliance patrol — 2026-11-25 05:52

Source: `/home/stocks/state/business-snapshot.json` (generatedAt `1795585929837`).

## Order evidence — recount of all 28 records
- `riskApproval` present: 28/28 orders.
- Approval carries `backingStrategy.promotedAt`: 2/28 — `ord_mwu2xtwj001` (risk-opening, `measured.reduceOnly: false`) and `ord_mwn41qbt001` (reduce-only exit, `true`).
- Risk-opening orders (`reduceOnly` false/null): 17. Missing promoted evidence: **16/17**. Only `ord_mwu2xtwj001` is covered.
- Reduce-only exits (`reduceOnly` true): 11. Missing promoted evidence: **10/11**; `ord_mwn41qbt001` is the covered exit.
- Total lacking `promotedAt`: **26/28 = 16 openings + 10 exits**. The earlier "15 of 17" is wrong: it credited the reduce-only `ord_mwn41qbt001` as opening evidence.

## Desk decisions (7)
- `XOM-trend-fast10-slow30` — skipped, no entry signal.
- `GLD-momentum-lookback30-threshold0` — skipped, already at target.
- `IWM-mean_reversion-entry1-5-period10` — skipped, no entry signal.
- `AAPL-trend-fast10-slow20` — skipped, already at target.
- `CL-mean_reversion-entry1-period10` — **refused**: data integrity, 30.7% of expected sessions missing.
- `XMRUSD-mean_reversion-entry2-period30` — skipped, no entry signal.
- `GLD-momentum-lookback30-threshold0-02` — skipped, already at target.

## Hard limits vs observed state (no limit loosened)
- Position ≤0.20 NAV: max observed 0.15005; current 0.1501 AAPL / 0.1501 GLD.
- Gross ≤1.00 and leverage ≤2: max observed 0.7496 both; current gross/leverage 0.3014.
- Drawdown ≤0.25: account 0.0666; worst strategy 0.2358. Daily loss ≤0.05: net −15.10 on NAV 933,396; `tradesToday: 0`.
- Open positions ≤6: max observed 5, current 2. Daily trades ≤20: 0 today.
- Min notional IDR 5,000: smallest order 5,070.14. Max order ≤0.20 NAV: largest 0.15005.
- `killSwitch: false`; kill-switch file `risk-kill-switch`; no live-trading or real-capital enablement in the snapshot; desk orders are simulated book with `paper_only` compliance notes.

## Ledger gaps
- `refusalCount: 0` and `refusals: []` conflict with the recorded `CL-mean_reversion-entry1-period10` refusal (30.7% of expected sessions missing) — reporting gap.
- `validation.result: "pass"` coexists with nested `validation.refused` and `demotedAt` on four strategies: `XLE-trend-fast10-slow20`, `XOM-trend-fast15-slow20`, `XOM-trend-fast10-slow40`, `JPM-mean_reversion-entry1-5-period10`. This contradicts top-level `demotions: []` (unreconciled stale/refused records).
- All 16 strategy ids verified in `strategies`; all seven decision ids and all promotion ids resolve to those records.

Verdict: simulated book stays inside hard limits, but promoted-evidence coverage and refusal/demotion ledgers are incomplete.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

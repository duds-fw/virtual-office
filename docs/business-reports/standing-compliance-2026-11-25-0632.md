# Standing compliance patrol — 2026-11-25 06:32

Source: `state/business-snapshot.json`, generatedAt `1795588329854`. Read-only check against office rules.

## Promotion evidence (all 28 orders)
- `riskApproval` present: 28/28. Approvals with `backingStrategy.promotedAt`: 2/28.
- `riskApproval.measured.reduceOnly`: 17 risk-opening (false or null), 11 reduce-only exits (true).
- Promoted evidence: `ord_mwu2xtwj001` (opening, GLD) and `ord_mwn41qbt001` (exit, IWM). The IWM order is reduce-only, not an opening.
- Missing promoted evidence: **16 of 17 risk-opening orders**, plus **10 of 11 exits** = **26 of 28 total**. The earlier "15 of 17" is wrong; recounting every order record gives 16/17.

## Desk decisions (7: 6 skipped, 1 refused)
- `XOM-trend-fast10-slow30` (XOM): skipped — no entry signal.
- `GLD-momentum-lookback30-threshold0` (GLD): skipped — already at target.
- `IWM-mean_reversion-entry1-5-period10` (IWM): skipped — no entry signal.
- `AAPL-trend-fast10-slow20` (AAPL): skipped — already at target.
- `CL-mean_reversion-entry1-period10` (CL): **refused** — data integrity: 30.7% of expected sessions missing.
- `XMRUSD-mean_reversion-entry2-period30` (XMRUSD): skipped — no entry signal.
- `GLD-momentum-lookback30-threshold0-02` (GLD): skipped — already at target.

## Hard limits vs observed (no limit is looser)
- Position 0.20 vs peak `postPositionPctOfNav` 0.1501; gross 1.00 and leverage 2.00 vs peak 0.7496.
- Drawdown 0.25 vs account 0.0666 (worst strategy 0.2358); daily loss 0.05 vs net/Nav ≈0.000016.
- Open positions 6 vs 2 now / peak 5; daily trades 20 vs `risk.tradesToday` 0 (peak recorded 3).
- Min notional 5,000 IDR vs smallest order 5,070.14 IDR; max order 0.20 of NAV vs peak 0.1501.

## Refusal and demotion reporting
- `refusalCount: 0` and `refusals: []` conflict with the CL refusal above: a reporting gap.
- `validation.result: "pass"` with nested `validation.refused` and `demotedAt`: `XLE-trend-fast10-slow20`, `XOM-trend-fast15-slow20`, `XOM-trend-fast10-slow40`, `JPM-mean_reversion-entry1-5-period10`. IDs checked verbatim against `strategies[]`.
- The 0.55-Sharpe refusal belongs to `JPM-mean_reversion-entry1-5-period10`, not `AAPL-trend-fast10-slow20` (no `validation.refused` there).
- Yes, this contradicts top-level `demotions: []`: four strategy records carry demotion timestamps absent from the aggregate log.

## Safety
- `risk.killSwitch: false`; no live-trading or real-capital flag enabled; all orders and fills are the simulated book.

Verdict: promotion-evidence and refusal/demotion reporting are non-compliant; no hard-limit breach and no live-capital exposure.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

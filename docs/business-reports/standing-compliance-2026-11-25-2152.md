# Standing compliance patrol — 2026-11-25 21:52

Source: `state/business-snapshot.json` only. No state changed.

## Orders and promotion evidence
- 28 filled orders / 28 fills; every order has `riskApproval` with `warnings: []`.
- 11 approvals are `reduceOnly: true` exits (no new risk); 17 opened risk.
- Only `ord_mwu2xtwj001` (GLD sell) and `ord_mwn41qbt001` (IWM exit) carry a `backingStrategy` with `promotedAt`; the second is an exit.
- Strict check FAILS: 16 of 17 risk-opening orders have no promoted backing strategy in their approval record.
- 5 opening orders cite strategies currently `research` (unpromoted): `XOM-trend-fast30-slow40`, `NVDA-mean_reversion-entry1-period20` (x2), `XLE-trend-fast10-slow20` (x2).
- 11 opening orders cite currently promoted ids but still lack `backingStrategy` evidence; current promotion does not retroactively repair the approval.

## Desk decisions (7)
1. `XOM-trend-fast10-slow30` / XOM — skipped, no entry signal.
2. `GLD-momentum-lookback30-threshold0` / GLD — skipped, already at target.
3. `IWM-mean_reversion-entry1-5-period10` / IWM — skipped, no entry signal.
4. `AAPL-trend-fast10-slow20` / AAPL — skipped, already at target.
5. `CL-mean_reversion-entry1-period10` / CL — **REFUSED**, data integrity: 30.9% of expected sessions missing. Must stay refused.
6. `XMRUSD-mean_reversion-entry2-period30` / XMRUSD — skipped, no entry signal.
7. `GLD-momentum-lookback30-threshold0-02` / GLD — skipped, already at target.

## Hard limits versus observed state
- Position ≤20%: current AAPL 14.9%, GLD 15.5%; max recorded post-position 15.005% — pass.
- Gross ≤100%: current 30.44%; max recorded 74.96% — pass.
- Leverage ≤2×: current 0.304×; max recorded 0.750× — pass.
- Drawdown ≤25%: current 7.19%; worst strategy 23.6% (XMRUSD) — pass, thin.
- Daily loss ≤5%: worst recorded daily change −4.85%; net −0.57% of NAV — pass, thin.
- Positions ≤6 / trades per day ≤20: current 2 / 0; recorded maxima 5 / 3 — pass.
- Order ≤20% NAV: max recorded 15.005%; min notional 5,000 respected (min observed 5,070) — pass.
- No ceiling is relaxed; every observed value is at or under its stated limit.

## Refusals and losses (reported, not hidden)
- `refusals: []`, `refusalCount: 0` although one desk decision is refused — snapshot under-reports refusals.
- Four research-only strategies (`XLE-trend-fast10-slow20`, `XOM-trend-fast15-slow20`, `XOM-trend-fast10-slow40`, `JPM-mean_reversion-entry1-5-period10`) carry prior validation `pass` records but remain unpromoted; they may not open risk. No validation-refusal record is claimed here — the snapshot's `refusals` array is empty.
- Realized PnL −63,738.22 IDR; net −5,267.03; fees 6,919.48; unrealised AAPL −2,236.61, GLD +1,038.57.

## Safety
- `risk.killSwitch: false` (not engaged); no live venue or real-capital flag; strategies record `paper_only`, fills are simulated.

Verdict: Limits and paper-trading boundary hold, but promotion evidence on 16 opening orders and the CL data-integrity refusal under-reporting require remediation.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

# Standing compliance patrol — 2026-11-25 23:02

Source checked: `/home/stocks/state/business-snapshot.json` (current file).

## Order evidence
- Orders: 28. With `riskApproval`: 28/28. With `backingStrategy.promotedAt`: 2/28 — `ord_mwu2xtwj001` (GLD, reduceOnly false) and `ord_mwn41qbt001` (IWM, reduceOnly true).
- Reduce-only exits: 11 (`riskApproval.measured.reduceOnly: true`). Risk-opening orders: 17 (4 explicit `false`, 13 `null`).
- Missing promoted evidence: 26 = 16/17 risk-opening + 10/11 reduce-only exits.

## Desk decisions (7)
1. XOM-trend-fast10-slow30 / XOM — skipped: no entry signal.
2. GLD-momentum-lookback30-threshold0 / GLD — skipped: already at target.
3. IWM-mean_reversion-entry1-5-period10 / IWM — skipped: no entry signal.
4. AAPL-trend-fast10-slow20 / AAPL — skipped: already at target.
5. CL-mean_reversion-entry1-period10 / CL — **refused**: data integrity, 30.9% of expected sessions missing.
6. XMRUSD-mean_reversion-entry2-period30 / XMRUSD — skipped: no entry signal.
7. GLD-momentum-lookback30-threshold0-02 / GLD — skipped: already at target.

## Hard limits vs observed state
- Position 20%: max observed `postPositionPctOfNav` 0.15005 (15.005%). Within limit.
- Gross 100% and leverage 2×: max observed 0.74959 (74.96%) for both. Within limits.
- Drawdown 25%: `account.drawdownPct` 0.07186 (7.19%). Within limit.
- Daily loss 5%: `account.net` -5,267 IDR on NAV 928,144 IDR (-0.57%); `risk.tradesToday` 0. Within limit.
- Open positions 6: max observed `postOpenPositions` 5; current 2. Within limit.
- Daily trades 20: max observed `tradesToday` 3; current 0. Within limit.
- Order 20%: max observed `orderPctOfNav` 0.15005 (15.005%); min notional 5,000 IDR, smallest recorded order 5,070 IDR. Within limit.
- No limit is relaxed: all recorded thresholds remain 20% / 100% / 2× / 25% / 5% / 6 positions / 20 trades / 20% order.

## Controls and reporting gaps
- `risk.killSwitch: false`; `killSwitchFile: risk-kill-switch`. No live-trading or real-capital flag in the snapshot; 1,000,000 IDR simulated book, all orders `source: desk` and `status: filled`.
- `refusalCount: 0` and `refusals: []` conflict with the recorded CL-mean_reversion-entry1-period10 desk refusal — reporting gap; the refusal was not counted.
- `validation.result: "pass"` plus nested `validation.refused` on 4 records: XLE-trend-fast10-slow20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-5-period10. Each has `demotedAt` set, while top-level `demotions: []` is empty — per-record demotion history contradicts the empty summary, and those pass verdicts are stale against their nested refusals.

Verdict: trading limits and kill switch hold, but promotion/refusal bookkeeping is incomplete and 26 orders lack promoted evidence.
Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

# Standing Compliance Patrol — 2026-11-24 14:42 UTC

Source: `/home/stocks/state/business-snapshot.json` (date 2026-11-24, generatedAt 1795502529757). Scope: account, positions, orders, fills, refusals, decisions, promotions.

This office is an AI research and simulated-trading organisation. It is **not** a licensed broker-dealer, investment adviser or fund manager. All capital is simulated IDR.

## Checked figures

NAV 929,940.53 IDR; cash 933,411.28; gross 275,514.44 (29.63% of NAV); net −3,470.76; leverage 0.2963x; realised −63,738.22; fees 6,919.48; drawdown 7.01% (cap 25%). Two open positions: AAPL long 136,021.84 (−4,825.54 unrealised) and GLD short 139,492.60 (+5,423.77 unrealised). Kill switch off; trades today 1 (cap 20); open positions 2 (cap 6). Measurable exposure limits are within caps.

The 5% daily-loss ceiling (`maxDailyLossPct = 0.05`) is **not measurable from this snapshot**: there is no current-day P&L and no day-open NAV. No clearance is claimed for it.

## Order and fill of note

No new order or fill has appeared since the earlier desk run. The newest order, `ord_mwu2xtwj001` (GLD sell, 5,070.14 IDR, reason `GLD-momentum-lookback30-threshold0: target weight -1.00`), carries `riskApproval.measured.reduceOnly = false`. It therefore **adds to the existing GLD short and is risk-increasing**, not risk-reducing; the flag is correct and should not be read as an exit. It is backed by promoted strategy `GLD-momentum-lookback30-threshold0` (promotedAt 1795154863611, out-of-sample-validation), so no unpromoted risk was opened. Its fill `fil_mwu2xtwj002`, stamped 02:32:47Z in that earlier run, is **not new this intake**. Genuine risk-reducing exits carry `reduceOnly: true` with "orphan exit: strategy ... is not promoted" or "target weight changed sign" reasons. Historical XOM opening `ord_mwg5m68m001` cites `XOM-trend-fast30-slow40: target weight 1.00` — a research-status strategy whose promotion was later withdrawn on desk re-measurement — **not** `XOM-trend-fast10-slow40`, a different demoted strategy; the order carries no `backingStrategy`. The desk's current block prevents such legacy strategies from opening fresh risk.

## Refusals and decisions

All six decisions cite a cause: five skipped (three "already at target", two "no entry signal") and one refused (`CL-mean_reversion-entry1-period10`, "data integrity: 30.9% of expected sessions missing"). No unexplained decision or order.

## Standing record-hygiene items

1. `refusals` is empty and `refusalCount` is 0 although `decisions` records the CL data-integrity refusal.
2. `CL-mean_reversion-entry1-period10` is `promoted` (promotedAt 1795502529428 by quality_assurance on validation metrics) while the desk refused the same strategy for 30.9% missing sessions and `validation.refused` records it. The risk engine blocks its orders, so no risk opens, but the status tension remains.

`promotions` is a rolling window capped at 50: repeated four-item batches are appended while old ones roll off. A stable total of 50 does **not** mean no new promotions.

**Outcome:** one order worth noting (risk-increasing GLD add, correctly flagged), two hygiene items, daily-loss ceiling unmeasurable; otherwise clear.

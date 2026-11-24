# Standing compliance patrol — 2026-11-24 11:02

**Scope.** Unattended patrol between scheduled intakes against `state/business-snapshot.json` (date 2026-11-24, generatedAt 1795489329762 ≈ 03:02:09 UTC). Checked account, 2 positions, 28 orders, 28 fills, risk limits, 6 decisions, refusals/refusalCount, promotions and strategy validation/refusal records. This office is an AI research and simulated-trading organisation; it is **not** a licensed broker, investment adviser or fund manager. All capital is simulated IDR.

**Account state.** Capital IDR 1,000,000; NAV IDR 929,940.53; cash IDR 933,411.28; gross IDR 275,514.44; net IDR −3,470.76; leverage 0.2963; realised P&L IDR −63,738.22; fees IDR 6,919.48; drawdown 7.01%; 2 open positions (AAPL long IDR 136,021.84, unrealised −IDR 4,825.54; GLD short IDR 139,492.60, unrealised +IDR 5,423.77). Kill switch off. Measured limits are inside policy: position ≈15% of NAV vs 20% cap, gross/leverage ≈0.30 vs 1/2, drawdown 7.0% vs 25%, 1 trade today vs 20, 2 open vs 6.

**Orders and fills.** 28 orders, all filled, with 28 matching fills; no working orders. Newest is `ord_mwu2xtwj001`: GLD sell 0.00086178 units, IDR 5,070.14 notional (just above the IDR 5,000 minimum), reason "GLD-momentum-lookback30-threshold0: target weight −1.00", with a promoted backing strategy (promotedAt 1795154863611, by out-of-sample-validation) and zero risk warnings. It is a short top-up, correctly marked `reduceOnly: false` — not mislabelled as an exit. All 11 risk-reducing exits carry `reduceOnly: true` and `postPositionPctOfNav: 0`, including four "orphan exit: strategy ... is not promoted" closures (IWM, XOM, GLD, NVDA). No unpromoted strategy opened risk.

**Refusals, decisions, promotions.** All 6 decisions cite a cause: 5 skipped (no entry signal / already at target), 1 refused — CL-mean_reversion-entry1-period10, "data integrity: 30.9% of expected sessions missing". No CL order or fill exists, so the refusal opened no risk. The promotions log repeats the same four entries at roughly ten-minute intervals; 6 strategies are currently promoted.

**Standing record-hygiene items (both still present).**
1. `refusals: []` and `refusalCount: 0` while `decisions` records the CL data-integrity refusal. The refusal is visible only in `decisions` and `strategy.validation.refused`; the refusal register under-reports.
2. CL-mean_reversion-entry1-period10 is promoted on validation metrics (114 bars, held-out Sharpe 4.02) while the desk refused the same strategy for missing sessions and the risk engine blocks its orders. No risk is opened, but a promoted label on a data-integrity-refused strategy is a governance tension that should be reconciled against the data-integrity gate.

**Conclusion.** No new policy breach between intakes; the two standing hygiene items remain open.

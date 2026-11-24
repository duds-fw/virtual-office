# Standing compliance patrol — 2026-11-24 11:22

**Scope.** Inter-intake patrol of `state/business-snapshot.json` (generated 2026-11-24T03:22:09Z): account, positions, orders, fills, refusals, decisions, promotions, risk and strategy records. All capital is simulated IDR. This office is an AI research and simulated-trading organisation; it is not a licensed broker, investment adviser or fund manager.

**Account checked.** NAV IDR 929,940.53; cash 933,411.28; gross 275,514.44; leverage 0.30; realised PnL −63,738.22; fees 6,919.48; drawdown 7.0%. Two open positions: AAPL long (136,021.84, unrealised −4,825.54) and GLD short (139,492.60, unrealised +5,423.77). Kill-switch off; one trade today; exposure, drawdown and position counts remain inside configured limits.

**Orders, fills and markings.** 28 orders, all filled, with 1:1 fills. The newest is `ord_mwu2xtwj001`, a GLD sell of 0.000862 units (IDR 5,070.14), reason “target weight −1.00”, backed by promoted `GLD-momentum-lookback30-threshold0`. It scales an existing short (`reduceOnly: false`), so that mark is correct. All risk-reducing exits — the IWM/XOM/NVDA “orphan exit” closes, sign reversals, and the buy covering the GLD short — are flagged `reduceOnly: true` with post-position 0%; entries are false/null. No risk-opening order lacked a promoted backing strategy, and exits following demotion were reduce-only. Every recorded decision cites a cause (“no entry signal”, “already at target”, data integrity).

**Worth noting.** One desk refusal stands out: `CL-mean_reversion-entry1-period10` refused for “data integrity: 30.9% of expected sessions missing”. The risk engine blocks its orders, so no risk was opened — but the strategy is simultaneously marked promoted by quality assurance on validation metrics (pass, 114 bars, held-out Sharpe 4.02). That disagreeing promote/refuse record merits review.

**Standing record hygiene (both still present).** (1) `refusals` is empty and `refusalCount` is 0 even though `decisions` records the data-integrity refusal; the refusal is only visible in decisions and strategy validation metadata. (2) The CL promotion rests on validation metrics while the desk refused the same strategy for missing sessions — the tension reported above, unresolved in the record.

**Not covered.** Snapshot-only review: no live market data, external reconciliation or order-entry replay. No other order or refusal was noteworthy this tick.

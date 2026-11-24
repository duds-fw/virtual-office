# Standing compliance patrol — 2026-11-24 12:02

**Source:** `/home/stocks/state/business-snapshot.json` (date 2026-11-24, generatedAt 1795492929743, about 04:02:09Z). Scope: account, positions, orders, fills, decisions, refusals and promotions between scheduled intakes.

**Clear finding:** No new order or fill at this intake. The most recent fill, `fil_mwu2xtwj002` (GLD sell, 0.000861778935 units at IDR 5,883,337.14, 02:32:47Z), belongs to an earlier desk run and is not fresh. All 28 recorded orders are `filled`; none pending or working. `risk.tradesToday` is 1 and the kill switch is off.

**Account and exposure (simulated IDR):** NAV 929,940.53; cash 933,411.28; gross 275,514.44; net -3,470.76; leverage 0.2963; realised P&L -63,738.22; fees 6,919.48; drawdown 7.01%. Two open positions: AAPL long 136,021.84 (unrealised -4,825.54) and GLD short 139,492.60 (unrealised +5,423.77). Exposure is inside every limit measurable from this source (one instrument 20% of NAV, whole book 100% of NAV, leverage 2x, drawdown 25%, six positions, 20 daily trades). The 5% daily-loss ceiling is NOT measurable here — the snapshot carries no current-day P&L or day-open NAV — so it is not called clear.

**reduceOnly check:** Risk-reducing exits carry `reduceOnly: true` under `riskApproval.measured` — orphan exits `ord_mwq1q9c9009`, `ord_mwk6t684001`, `ord_mwe95qfj003`, `ord_mwe95qen001`, and sign-change exits `ord_mwn41qbt001`, `ord_mwd8hwme003`. Opening orders carry `null` or `false` as appropriate. The 02:32:47Z GLD sell `ord_mwu2xtwj001` is `reduceOnly: false` because it adds to the existing short (target weight -1.00), so it is not an exit and is correctly marked.

**Cause and promotion gate:** All six decisions state a cause ("no entry signal", "already at target", or "data integrity: 30.9% of expected sessions missing"). No open risk lacks a promoted strategy: both current positions map to promoted strategies `AAPL-trend-fast10-slow20` and `GLD-momentum-lookback30-threshold0`, and every recorded orphan exit is reduce-only. Promotion timestamps in the snapshot are latest values; they do not re-derive order-time gating for older entries, but no current record shows an unpromoted risk-opening order.

**Standing record-hygiene items (still present):**
1. `refusals` is empty and `refusalCount` is 0, although `decisions` records a data-integrity refusal for `CL-mean_reversion-entry1-period10`. Several `validation.refused` entries with explicit failures are likewise absent from the refusals log.
2. `CL-mean_reversion-entry1-period10` is `promoted` on validation metrics (Sharpe 1.20, held-out 4.02, 46 trades, 11 held-out, drawdown 9.2% over 114 bars) while the desk refused the same strategy for 30.9% missing sessions. The risk engine blocks its orders, so no risk is opened, but promotion status and data-integrity verdict remain in tension.

The promotions list repeats the same four strategies across prior ticks; no new strategy was promoted at this intake.

**Status:** This office is an AI research and simulated-trading organisation, not a licensed broker, investment adviser or fund manager. All capital is simulated IDR.

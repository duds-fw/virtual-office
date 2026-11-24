# Standing Compliance Patrol — 2026-11-24 18:12

Snapshot `state/business-snapshot.json`, generatedAt 1795515129832. Simulated IDR only. This office is an AI research and simulated-trading organisation — not a licensed broker, investment adviser or fund manager.

**Result.** No new order or fill since `fil_mwu2xtwj002` at 02:32:47Z; 28 orders / 28 fills. No live limit breach or new unbacked risk. Notable: the newest order adds risk; two record-hygiene items persist.

**Reduce-only.** `ord_mwu2xtwj001` (GLD sell, 5,070.14 IDR) has `riskApproval.measured.reduceOnly: false` — correct: it adds to the existing GLD short (0.023709775 units), so is risk-increasing. `order.createdAt` and its fill `at` are identical (1795487567779, a 0 ms gap); `riskApproval.checkedAt` 1795487567776 is 3 ms before both — a risk-check stamp, not a promotion. Its backing strategy was promoted at 1795154863611. Historical risk-reducing exits carry `reduceOnly: true` (`ord_mwk6t684001`, `ord_mwe95qen001`). Largest historical order is `ord_mw0eheuq001`, 152,374.02 IDR (15.51% of then-NAV 982,240.37), a reduce-only exit; `ord_mwe95qen001` is a separate NVDA orphan exit, 135,009.24 IDR.

**Backing and decisions.** Sole unbacked opening `ord_mwg5m68m001`, reason exactly `XOM-trend-fast30-slow40: target weight 1.00`; strategy `research`, never promoted, zero promotions-ledger entries for fast30-slow40; closed by reduce-only `ord_mwk6t684001`. NVDA is untradable on data integrity (31.5% move beyond the 0.3 limit), but there is no NVDA position or decision this intake; two historical NVDA buys cited unpromoted `NVDA-mean_reversion-entry1-period20` and were closed by an orphan exit. NVDA candidates `NVDA-mean_reversion-entry2-5-period30` and `NVDA-mean_reversion-entry1-5-period5` do not pass their checks. Seven decisions cite causes: six skipped (three "no entry signal", three "already at target") and one refused — CL, "data integrity: 30.9% of expected sessions missing".

**Hygiene.** `refusals` empty and `refusalCount` 0 despite the CL refusal; `CL-mean_reversion-entry1-period10` promoted on validation metrics while the desk refused it for missing sessions (risk engine blocks its orders, no risk opens). Promotions is a rolling 50-entry window; the freshest batch has five, so a stable 50 is not "no new promotions".

**Measurable limits.** NAV 928,144.25; gross 30.44% of NAV; leverage 0.304x; drawdown 7.19%; 2 positions; 1 trade today — within caps. The 5% daily-loss ceiling is not measurable (no current-day P&L or day-open NAV) and is not claimed clear.

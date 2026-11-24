# Standing compliance patrol — 2026-11-24 13:42

Source: `/home/stocks/state/business-snapshot.json` (snapshot date 2026-11-24). This office is an AI research and simulated-trading organisation, not a licensed broker, investment adviser or fund manager. All capital is simulated IDR.

**Snapshot figures.** NAV 929,940.53 IDR; cash 933,411.28; gross 275,514.44; net -3,470.76; leverage 0.2963; realised P&L -63,738.22; fees paid 6,919.48; drawdown 7.01%; 2 open positions (AAPL long, GLD short). Kill-switch off; `risk.tradesToday` 1.

**Order/fill watch.** The newest order/fill pair is `ord_mwu2xtwj001` / `fil_mwu2xtwj002`: GLD sell, 0.000861778935 units at 5,883,337.14 IDR, notional 5,070.14 IDR. Its `riskApproval.measured.reduceOnly` is **FALSE**: it adds to the existing GLD short and is therefore **risk-INCREASING, not risk-reducing**. It does cite promoted backing strategy `GLD-momentum-lookback30-threshold0`. The fill was stamped 02:32:47Z in an earlier desk run; no new order or fill appears since this intake.

**reduceOnly hygiene.** Explicit exits generally carry `reduceOnly: true` under `riskApproval.measured` (IWM, XOM, NVDA and AAPL orphan/sign-change exits). One historical exception is worth noting: `ord_mwg5m68m001` (XOM buy, created 1794645536278) has `reduceOnly: null` and reason `XOM-trend-fast30-slow40: target weight 1.00`. That strategy is currently `research` (never promoted), and the later exit `ord_mwk6t684001` calls it an orphan exit because it "is not promoted". The snapshot therefore shows at least one older risk-opening order whose cited strategy was not promoted; the current intake adds none. (Orchestrator-corrected: a *different* XOM strategy, `XOM-trend-fast10-slow40`, carries `demotedAt` 1794261521872; it is not the strategy named in this order's reason.)

**Decisions/refusals.** Six decisions exactly: five skipped — three “already at target”, two “no entry signal” — and one refused: `CL-mean_reversion-entry1-period10`, “data integrity: 30.9% of expected sessions missing”. Every decision record cites a cause. Standing hygiene gap remains: `refusals` is empty and `refusalCount` is 0 despite that refusal decision.

**Promotions.** The list is a rolling window capped at 50. A fresh four-entry batch (AAPL 10/20, CL mean-reversion, GLD momentum +2%, XOM 10/30, stamped 1795498929398–1795498929490) has been appended while older entries roll off; a stable total of 50 is not evidence of no promotions. Tension persists: `CL-mean_reversion-entry1-period10` is promoted on validation metrics while the desk refused the same strategy for 30.9% missing sessions. The risk engine blocks its orders, so no risk is opened, but the record conflict remains.

**Limit not measurable.** The 5% daily-loss ceiling cannot be cleared or failed from this snapshot: there is no current-day P&L and no day-open NAV. Checked account, positions, orders, fills, refusals, decisions and promotions.

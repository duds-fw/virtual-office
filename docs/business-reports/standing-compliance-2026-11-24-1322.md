# Standing compliance patrol — 2026-11-24 13:22

**Scope.** Between-intake patrol against `state/business-snapshot.json` (generatedAt 2026-11-24T05:22:09Z). All capital is simulated IDR. This office is an AI research and simulated-trading organisation; it is not a licensed broker, investment adviser or fund manager. No live capital, no client funds.

**Headline.** No new order or fill this intake. The most recent fill, `fil_mwu2xtwj002` (GLD sell, 0.0008617789 units, IDR 5,070.14), stamped 02:32:47Z, belongs to an earlier desk run and is not fresh. No order or refusal worth escalating. Account: NAV IDR 929,940.53, cash 933,411.28, gross 275,514.44, leverage 0.296, drawdown 7.01%, 2 open positions (AAPL long, GLD short).

**Orders and reduceOnly.** `ord_mwu2xtwj001` (GLD sell, IDR 5,070.14) adds to an existing short and is correctly `reduceOnly: false` under `riskApproval.measured`; its reason cites "target weight -1.00" and it is backed by promoted strategy `GLD-momentum-lookback30-threshold0` (promotedBy out-of-sample-validation). All four orphan exits — IWM, XOM, GLD, NVDA — are `reduceOnly: true` and name the unpromoted strategy in the reason. Target-flip exits are likewise `reduceOnly: true`. No unpromoted strategy opened risk.

**Decisions (exact).** Six records: five skipped — three "already at target" (GLD momentum, AAPL trend, GLD momentum +2%) and two "no entry signal" (XOM 10/30, XMRUSD) — and one refused: `CL-mean_reversion-entry1-period10`, "data integrity: 30.9% of expected sessions missing". Every decision cites a cause.

**Not measurable.** The 5% daily-loss ceiling (`maxDailyLossPct` 0.05) cannot be cleared from this snapshot: there is no current-day P&L and no day-open NAV. Cumulative net and realised P&L are not daily figures. Kill switch is off; `tradesToday` is 1 against a limit of 20.

**Record hygiene (still open).** (1) `refusals` is empty and `refusalCount` is 0 while `decisions` records the CL data-integrity refusal — the refusal ledger understates reality. (2) `CL-mean_reversion-entry1-period10` is `status: promoted` on QA validation metrics while the desk refused the same strategy for 30.9% missing sessions. The risk engine blocks its orders, so no risk is opened, but the promotion/refusal tension remains.

**Promotions.** The four QA promotions at 05:22:09Z (XOM 10/30, GLD momentum +2%, CL entry1 period10, AAPL 10/20) are fresh. The list is a rolling window capped at 50, so a batch of four can be appended while four old entries roll off; a stable total is not evidence of no new promotions.

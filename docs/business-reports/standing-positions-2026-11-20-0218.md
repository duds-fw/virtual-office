# Standing Execution-Book Patrol — 2026-11-20 02:18 (Jakarta)

**SUMMARY: Nothing has changed in the book since the previous patrol.** The snapshot (`generatedAt` 1795115897986 = 2026-11-19 19:18:17.8 UTC = 2026-11-20 02:18:17.8 Jakarta) carries the same single position, the same units, the same mark, the same NAV, cash and gross as the previous patrol's snapshot, and the order/fill ledger has no new entry. The desk ran its signals and recorded two skips; the platform refused nothing (`refusals: []`, `refusalCount: 0`). One figure is corrected below: the largest single-order notional in the ledger is **152,374.02 IDR (16.32% of NAV)** — `ord_mw0eheuq001`, GLD buy — not the 15.41% or 15.01% figures in the previous reports.

## Open Positions

| Symbol | Market | Side | Units | Price (IDR) | Value (IDR) | % of NAV | Unrealised PnL (IDR) |
|--------|--------|------|-------|-------------|-------------|----------|----------------------|
| AAPL | equities | buy | 0.02179094 | 6,433,622.30 | 140,194.68 | 15.02% | -652.70 |

*NAV: 933,543.73 IDR | Cash: 793,349.05 IDR | Gross: 140,194.68 IDR (15.02% of NAV)*

Cash + gross = 793,349.05 + 140,194.68 = 933,543.73 IDR, which ties exactly to the reported NAV. The position's cost basis is 6,463,575.25 IDR per unit (portfolio ledger, opened 2026-11-19 at 1794468977581); 6,433,622.30 is the current mark, and the difference over 0.02179094 units is the -652.70 IDR unrealised loss.

## Limit Check (all caps enforced in code; none raised)

| Limit | Cap | Current | Status |
|-------|-----|---------|--------|
| Position, one instrument | 20% of NAV = 186,708.75 IDR | AAPL 140,194.68 IDR = 15.02% | ✅ PASS |
| Gross exposure, whole book | 100% of NAV = 933,543.73 IDR | 140,194.68 IDR = 15.02% | ✅ PASS |
| Leverage | 2x | 0.150x (gross ÷ NAV) | ✅ PASS |
| Drawdown | 25% | 6.65% (NAV 933,543.73 vs peak 1,000,000) | ✅ PASS |
| Daily loss | 5% of NAV | 0 trades today; no account-level daily-P&L field is present in the snapshot, so no daily loss is booked | ✅ PASS |
| Max open positions | 6 | 1 | ✅ PASS |
| Max daily trades | 20 | 0 | ✅ PASS |
| One order notional | 20% of NAV = 186,708.75 IDR | no order placed today; largest in the ledger is 152,374.02 IDR (`ord_mw0eheuq001`, GLD buy) = 16.32% of today's NAV = 81.6% of the cap | ✅ PASS |

Kill switch: **off** (`risk.killSwitch: false`).

## Desk Decisions (this run)

The desk evaluated two strategies and placed no orders:

- `IWM-mean_reversion-entry1-5-period10` / IWM — action `skipped`, reason **"no entry signal"**. No IWM position exists in the book, so no IWM capital is exposed.
- `AAPL-trend-fast10-slow20` / AAPL — action `skipped`, reason **"already at target"**. The existing AAPL holding is at its strategy target weight, so the desk took no action and left the position untouched.

The platform **refused nothing**: `refusals` is an empty array and `refusalCount` is 0. Every order in the ledger carries `status: "filled"` with `riskApproval.warnings: []`.

## HOLD / CLOSE

- **AAPL (buy, 0.02179094 units, 140,194.68 IDR) — HOLD.** The driving constraint is `AAPL-trend-fast10-slow20`, whose signal is at target ("already at target"), so the strategy asks for no change. No limit is breached: 15.02% against the 20% per-instrument cap, 15.02% gross against the 100% cap, 0.150x against 2x leverage, 6.65% drawdown against 25%, 0 trades against the 20/day ceiling. The -652.70 IDR unrealised loss is 0.07% of position value and does not trigger any rule in the snapshot.
- **No risk-reducing order is needed.** Nothing in the snapshot puts a cap within reach, so no close or trim is required. No action would be taken even if one were proposed voluntarily: the loss is immaterial to every measured limit, and the strategy mandate is satisfied.

## Promoted-Strategy Check

- The single open position is backed by **`AAPL-trend-fast10-slow20`**, status **promoted** (`promotedAt` 1795115897828 by quality_assurance; `demotedAt: null`). Validation `pass`: sharpe 1.16 (floor 1), held-out sharpe 1.67 (floor 0.5), 40 trades (floor 30), 11 held-out trades (floor 10), drawdown 12.4% (ceiling 25%). The mandate — every open position must sit behind a promoted strategy — is satisfied.
- `IWM-mean_reversion-entry1-5-period10` is also **promoted** in this snapshot (`promotedAt` 1795115897833 by quality_assurance; validation `pass`: sharpe 1.64, held-out sharpe 1.26, 68 trades, 21 held-out trades, drawdown 4.4%), but it backs no open position because the desk skipped IWM for lack of an entry signal. A promoted strategy with no position is not a breach; it is simply idle.
- Every other strategy in the roster carries status `research` (XLE 10/20, XLE 10/30, XOM 10/30, XOM 10/40, XOM 15/20, XOM 30/40, GLD momentum 30, NVDA mean-reversion 20, JPM mean-reversion 30, JPM mean-reversion 10, CL mean-reversion period10, CL mean-reversion 1.5 period10). None of them backs an open position, so the research-only status does not touch the book. The promotion events recorded in this snapshot (`promotions`: AAPL and IWM, both by quality_assurance; `demotions`: empty) therefore do not change any holding.

## Settlement Handoff

- **Orders:** none on business date 2026-11-20 (`risk.tradesToday: 0`). The newest order in the ledger is `ord_mwn41qbt001` — IWM sell, 0.02848748 units, 4,930,770.48 IDR, 140,465.24 IDR notional, filled — created 2026-11-19 05:33 UTC (12:33 Jakarta), from the previous business day.
- **Fills:** none today. The ledger holds 24 orders and 24 fills, each fill carrying `currency: "USD"` with an IDR price field. The 24-to-24 correspondence is complete; there is no fill without its order and no order without its fill.
- **Cash:** 793,349.05 IDR, unchanged from the 2026-11-19 equity-curve point in `portfolio.json` (933,543.73 / 793,349.05 / 140,194.68 / 140,194.68), and the 2026-11-20 curve point repeats it exactly. Cumulative ledger figures for the record: `realizedPnl` -59,725.28 IDR, `feesPaid` 6,078.29 IDR, `peakNav` 1,000,000 IDR.
- **Nothing is unexplained for this business date.** The one item Finance & Operations should not misread: the position's `priceIdr` 6,433,622.30 is the mark, not the execution price; the actual fill price for `ord_mwd8hwod005` was 6,463,575.25 IDR per unit for 140,847.38 IDR notional.

## Verdict

**HOLD** — no order-level action. The book is one promoted-strategy AAPL position at 15.02% of NAV, every enforced cap passes with wide margin, the desk recorded two skips and the platform refused nothing; no close, trim or new order is warranted.

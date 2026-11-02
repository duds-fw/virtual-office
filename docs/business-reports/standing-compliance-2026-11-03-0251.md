# Standing compliance patrol — 2026-11-03 02:51 (Broker-Dealer Compliance / QA)

## 1. Refusals and hard-limit breaches
- No order in `state/business-snapshot.json` is refused, rejected or breached: 4 orders, all `status: filled`, all `riskApproval.warnings: []`.
- XLE buy 0.11804304 (ord_mvy7m2kv001) — 15.00% of NAV, post-gross 15.00%, 1 position, trades 0.
- XOM buy 0.04414085 (ord_mvy7m2mj003) — 15.00% NAV, post-gross 30.01%, 2 positions, trades 1.
- GLD sell 0.02323170 (ord_mvy7m2nz005) — 15.01% NAV, post-gross 45.03%, 3 positions, trades 2.
- NVDA buy 0.04038982 (ord_mvy7m2pa007) — 15.01% NAV, post-gross 60.05%, 4 positions, trades 3.
- Against limits: 20%/instrument, 100% gross, 2x leverage, 25% drawdown, 5% daily loss, 6 positions, 20 trades/day, 20% single order — no breach (worst: gross 60.05%, leverage 0.60x, drawdown 0.12%, daily change 0%, 4 positions, 3 trades).
## 2. Open positions vs promoted strategies
- Promoted: `XLE-trend-fast10-slow20`, `XOM-trend-fast10-slow30`, `GLD-momentum-lookback30-threshold0`, `NVDA-mean_reversion-entry1-period20`. Every open position is backed: XLE (buy) by XLE 10/20, XOM (buy) by XOM 10/30, GLD (short) by GLD momentum, NVDA (buy) by NVDA mean reversion. No unbacked position. `XLE-trend-fast10-slow30` is status `research`, unpromoted, and holds no position.
## 3. Promotion audit trail
- `XLE-trend-fast10-slow20` → evidence `docs/business-reports/validation-2026-11-03.md`: that document is titled and scoped to XLE-trend-fast10-slow20 (fast 10 / slow 20) and its five criteria match the record. The 02:21 re-validation is still correct: it supersedes the earlier `validation-2026-10-29.md` link, which was a validation of XOM-trend-fast10-slow30. Mismatch resolved.
- `XOM-trend-fast10-slow30` → evidence `validation-2026-11-02.md`: that document is scoped to XOM-trend-fast10-slow30 and its figures (IS Sharpe 1.7108, OOS 2.3006/13 trades, DD 22.66%) match the record. Correct.
- `GLD-momentum-lookback30-threshold0` and `NVDA-mean_reversion-entry1-period20` → `validation.result: pass` but `validation.evidence` is prose ("the held-out third of 290 bars"), not a document; no independent validation document exists for either strategy under `docs/business-reports/`. Gap in the trail (not a wrong-document mismatch): these two promotions rest on the desk sweep alone.
## 4. Office boundaries, kill switch, desk recommendations
- Nothing in this state indicates a boundary crossing: paper capital 1,000,000 IDR, simulated fills, no live broker, no real-money credentials, no external publishing action present. Kill switch: `risk.killSwitch: false` (file `risk-kill-switch` not raised). Daily-loss cap 5% configured, `dailyChangePct` 0%. Discretionary desk recommendations: all 4 orders cite a promoted strategy in `reason`; the 4 desk decisions are all "skipped — already at target"; no recommendation without promoted-strategy backing.
## 5. Disclosure — stale tape
- Marks are the 2026-10-30 close; equity/ETF series are 4 days stale, the crypto feed only 1 day ahead. Unrealised P&L is 0 by construction, so drawdown (25%) and daily-loss (5%) caps are measured against stale prices. The hard limits can guarantee only the notional-side controls — per-instrument 20%, gross 100%, leverage 2x, 6 positions, 20 trades/day, one order 20% — because those are computed on order size, not on market movement. They cannot guarantee the drawdown cap, the daily-loss cap, or NAV truth: a real move between 2026-10-30 and now is invisible to the engine, and no position can be marked down or closed on a risk trigger from this tape. The owner's decision on office behaviour on this point is open (raised 2026-11-03 02:41); the office is holding the book and running patrols while it is open.
## 6. Ledger / labelling notes (notes, not breaches)
- All 4 fills carry `currency: "USD"` against IDR notionals and `priceIdr` in rupiah; the field is a venue/instrument label, not the settlement currency — confusing if read as a cash amount.
- `unrealisedPnlIdr` is 0 on every position and `realizedPnl` is 0 with `feesPaid` 1,200, a consequence of the stale tape rather than a ledger error. `promotions: []` in the state while four strategies carry `promotedAt`/`promotedBy`; `risk.tradesToday` now reads 0 against order-time counters of 1–3.
## Verdict
- CLEAR — no refused order, no hard-limit breach, no unbacked position, no boundary crossing; the one follow-up is the missing independent validation document for the GLD and NVDA promotions.

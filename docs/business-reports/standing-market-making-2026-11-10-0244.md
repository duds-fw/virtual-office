# Standing market-making — 2026-11-10 02:44

Timestamp: covers `business-snapshot.json` generatedAt `1794249785794` and `business-market.json` generatedAt `1794249785775` (date 2026-11-10). Risk kill-switch is off; `risk.tradesToday` is 0; every desk decision is `skipped`; `promotions` is empty; the open book is unchanged at 3 positions. Tick state is unchanged from the 02:36 patrol aside from the refreshed snapshot/market timestamps (delta ≈ +10 minutes). No orders, fills, promotions, or positions were added.

## Universe and data-integrity exclusions

The market cache registers 28 instruments, of which 26 are `tradable: true`. The two exclusions stand:

- **CL** (futures, alphavantage, USD, `assetClass` crypto) — excluded: latest bar 2026-11-03 is 7 days old, 45 of the expected sessions are missing (31.0%), status `tradable: false`. No quote, hedge or order is permitted until a fresh cached series lands.
- **GC** (futures, alphavantage, USD) — excluded: zero cached bars (`"no cached series"`), status `tradable: false`. Unquotable and unorderable.

Stale but still tradable (21 instruments, age only): 16 Nasdaq rows (8 equities, 6 ETFs, 2 indices) are 4 days old with 10 missing sessions and longest hole 1; 5 FX pairs are 4 days old with 6 missing sessions and longest hole 2; 5 crypto rows are 1 day old and complete. No instrument breaches `maxMoveLimitPct`; worst moves NVDA +9.26% (2026-11-05) and SOLUSDT +24.40% (2025-03-02). No flat run exceeds 1 bar; `gaps` is empty. The quote layer here is bar-based only — spread is not emitted by this feed, so there is no measured quote/spread. Bar behaviour gives no compression or widening signal; integrity degradation is calendar staleness, not a data violation. Treat Nasdaq/FX bars as 4-day-old for any mark-to-market or signal replay.

## Quote / liquidity observations

Account state: NAV IDR 942,086.59; cash IDR 803,751.66 (85.32% of NAV); gross exposure IDR 425,638.53 (45.18% of NAV); net exposure IDR 138,334.93; leverage 0.4518; realized PnL IDR -23,689.54; fees paid IDR 3,275.90; drawdown 5.79% against the 25% limit. Cash covers gross exposure 1.89x; leverage sits at roughly 45% of the policy ceiling; no position is within 5 points of the 20% cap. No defensive deleveraging, no stop, no forced exit is warranted.

Three-position book (unchanged since 02:36):

- **XOM** (equities, long) — 0.0458 units, entry IDR 3,002,247, value IDR 137,543.38 (14.6%), unrealized PnL IDR -17,840.14.
- **NVDA** (equities, long) — 0.0428 units, entry IDR 3,378,184, value IDR 144,443.35 (15.3%), unrealized PnL IDR -13,326.41.
- **GLD** (ETFs, short) — 0.0213 units, entry IDR 6,742,612, value IDR 143,651.80 (15.3%), unrealized PnL IDR +218.57.

Mark-to-market damage sits in the two equity longs: XOM + NVDA combine for IDR -31,166.55 of unrealized loss, concentrated where XOM has a 5-day return of -11.42% and NVDA a 20-day return of -18.60%. The GLD short is effectively flat at +IDR 218.57. Net unrealized PnL ≈ IDR -30,948. Book-level liquidity remains high and the 3-position book is within risk limits.

## Strategy-review status

The registry holds 10 strategies: 8 `promoted`, 2 in `research`. Validation groupings (unchanged from 02:36):

- QA pass (6): XLE 10/20, XOM 10/30, XOM 15/20, XOM 10/40, JPM 30-bar MR, IWM 10-bar 1.5-sigma MR.
- OOS-validated: GLD momentum 30d and NVDA 20-bar MR.
- Research/unvalidated: XLE 10/30 and JPM 10-bar 1.5-sigma MR.

The `promotions` array is empty and no strategy flipped state this tick. All 8 desk decisions remained `skipped`: 3 below the 5,000 IDR notional floor (XLE 10/20 trend, JPM 30-bar mean reversion, IWM 10-bar mean reversion) and 5 already at target (XOM 10/30, GLD momentum, NVDA mean reversion, XOM 15/20, XOM 10/40). Active exposure is therefore still the unchanged 3-position book plus idle cash.

## Anomalies

1. **Stale upstream data on 21 of 26 tradable instruments** (age 4 days; latest bar 2026-11-06) against a state dated 2026-11-10. Tradable flags remain true — this is a freshness lag, not a hard exclusion — but it limits confidence in mark-to-market and any re-entry signal.
2. **CL and GC remain untradable** and cannot be quoted, hedged or ordered: CL is 7 days stale with 45 missing sessions; GC has no cached series.
3. **Unrealized equity losses of IDR -31,166.55** across XOM and NVDA, with NVDA showing a 20-day return of -18.60% and XOM a 5-day return of -11.42%. The GLD short is flat at +IDR 218.57.
4. **Four promoted strategies still carry OOS Sharpe below 0.5** without gating this run: XLE 10/20 at -0.08, XOM 10/30 at -0.11, XOM 15/20 at 0.46, and XOM 10/40 at 0.07. They remain active and unreviewed.
5. **No new exposure this tick:** every decision is `skipped`, idle cash is 85.32%, and the open book is untouched. Hold-versus-reduce is a strategy-review judgement, not a patrol decision.

## Next actions

- Maintain standing quotes/monitoring on the 3-position book; place no new orders while every desk decision remains `skipped`.
- Keep CL and GC marked non-tradable until a fresh cached series lands; do not attempt quotes, hedges or orders in either symbol.
- Do not consume the 4-day-stale Nasdaq and FX bars as current; refresh the market cache to 2026-11-10 with weekend-gap reconciliation before replaying entry signals or re-ranking strategies.
- Route NVDA's markdown, XOM's concurrent drawdown, and the four sub-0.5-OOS-Sharpe promoted strategies to strategy review, with evidence drawn from `business-snapshot.json` and `business-market.json`, before redeploying idle cash.
- Re-run this patrol at the next cadence; confirm `risk.killSwitch` stays false, trades-today stays inside the 20-trade limit, no position breaches the 20% cap, and NAV/drawdown remain inside limits.

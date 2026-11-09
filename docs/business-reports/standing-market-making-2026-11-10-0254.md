# Standing market-making — 2026-11-10 02:54

Timestamp: 02:54 local. Covers `business-snapshot.json` generatedAt `1794250385830` and `business-market.json` generatedAt `1794250385807` (date 2026-11-10). Risk kill-switch is off; `risk.tradesToday` is 0; `promotions` is empty; the open book remains 3 positions; all eight desk decisions remain `skipped`. No orders, fills, promotions, or position changes occurred since the 02:44 patrol; the new snapshots only advance the timestamps by roughly ten minutes.

## Universe and CL/GC exclusions

The market cache registers 28 instruments, of which 26 are `tradable: true`; two remain excluded and unquotable:

- **CL** (futures, alphavantage, USD, `assetClass` crypto) — excluded (`tradable: false`): latest bar 2026-11-03 is 7 days old, 45 of the expected sessions are missing (31.0%), longest hole 3 days. No quote, hedge or order is permitted until a fresh cached series lands.
- **GC** (futures, alphavantage, USD) — excluded (`tradable: false`): zero cached bars (`"no cached series"`), so it is unquotable and unorderable.

## Stale-but-tradable: quote, spread, liquidity

Stale but still tradable are 26 instruments: 16 Nasdaq rows (8 equities, 6 ETFs, 2 indices) at 4 days old with 10 missing sessions and longest hole 1; 5 FX pairs at 4 days old with 6 missing sessions and longest hole 2; 5 crypto rows (3 spot, 2 perpetuals) at 1 day old and complete. No instrument breaches `maxMoveLimitPct`; the worst moves are NVDA +9.26% on 2026-11-05 and SOLUSDT +24.40% on 2025-03-02. No flat run exceeds 1 bar and `gaps` is empty.

This feed is bar-based only: it emits no live quote, no bid/ask and no spread, so there is no measurable quote or spread to report. Liquidity therefore has to be inferred from freshness and calendar integrity, not from order-book depth: the Nasdaq and FX bars are 4 days stale, so any mark or signal made from them is a 4-day-old read. Integrity degradation is calendar staleness rather than an out-of-limit move or a data violation.

## Quote / liquidity observations

Account state: NAV IDR 942,086.59; cash IDR 803,751.66 (85.32% of NAV); gross exposure IDR 425,638.53 (45.18% of NAV); net exposure IDR 138,334.93; leverage 0.4518; realized PnL IDR -23,689.54; fees paid IDR 3,275.90; drawdown 5.79% against the 25% limit. Cash covers gross exposure about 1.89x; leverage is roughly 23% of the 2.00 ceiling; no position is within 5 points of the 20% cap. No defensive deleveraging, stop or forced exit is warranted.

Three-position book (unchanged since 02:44):

- **XOM** (equities, long) — 0.045813 units, entry IDR 3,002,247, value IDR 137,543.38 (14.60%), unrealized PnL IDR -17,840.14.
- **NVDA** (equities, long) — 0.042758 units, entry IDR 3,378,184, value IDR 144,443.35 (15.33%), unrealized PnL IDR -13,326.41.
- **GLD** (ETF, short) — 0.021305 units, entry IDR 6,742,612, value IDR 143,651.80 (15.25%), unrealized PnL IDR +218.57.

Mark-to-market damage sits in the two equity longs: XOM and NVDA combine for IDR -31,166.55 of unrealized loss, concentrated where XOM shows a 5-day return of -11.42% and NVDA a 20-day return of -18.60%. The GLD short is effectively flat at +IDR 218.57. Net unrealized PnL is IDR -30,947.97. Book liquidity remains high and the three-position book is inside all risk limits.

## Strategy-review status

The registry holds 10 strategies: 8 `promoted`, 2 `research`. Validation groupings are unchanged from 02:44:

- QA pass (6): XLE 10/20 trend, XOM 10/30 trend, XOM 15/20 trend, XOM 10/40 trend, JPM 30-bar mean reversion, IWM 10-bar 1.5-sigma mean reversion.
- OOS-validated (2): GLD 30-day momentum and NVDA 20-bar mean reversion.
- Research and unvalidated (2): XLE 10/30 trend and JPM 10-bar 1.5-sigma mean reversion.

The `promotions` array is empty and no strategy changed state this tick. All eight desk decisions remained `skipped`: three below the 5,000 IDR notional floor (XLE 10/20 trend, JPM 30-bar mean reversion, IWM 10-bar mean reversion) and five already at target (XOM 10/30, GLD momentum, NVDA mean reversion, XOM 15/20, XOM 10/40). Active exposure is unchanged at the 3-position book plus idle cash.

## Anomalies

1. **Stale upstream data on 21 of 26 tradable instruments** (age 4 days, latest bar 2026-11-06) against a state dated 2026-11-10. Tradable flags remain true, so this is a freshness lag rather than a hard exclusion, but it limits confidence in marks and any re-entry signal.
2. **CL and GC remain untradable** and cannot be quoted, hedged or ordered: CL is 7 days stale with 45 missing sessions; GC has no cached series.
3. **Unrealized equity losses of IDR -31,166.55** across XOM and NVDA, with NVDA showing a 20-day return of -18.60% and XOM a 5-day return of -11.42%; the GLD short is flat at +IDR 218.57.
4. **Four promoted strategies still carry OOS Sharpe below 0.5 without gating this run:** XLE 10/20 at -0.08, XOM 10/30 at -0.11, XOM 15/20 at 0.46, and XOM 10/40 at 0.07. They remain active and unreviewed.
5. **No new exposure this tick:** every decision is `skipped`, idle cash is 85.32%, and the open book is untouched. Hold-versus-reduce is a strategy-review judgement, not a patrol decision.

## Next actions

- Maintain standing monitoring on the 3-position book; place no new orders while every desk decision remains `skipped`.
- Keep CL and GC marked non-tradable until a fresh cached series lands; do not attempt quotes, hedges or orders in either symbol.
- Do not consume the 4-day-stale Nasdaq and FX bars as current; refresh the market cache to 2026-11-10 with weekend-gap reconciliation before replaying entry signals or re-ranking strategies.
- Route NVDA's markdown, XOM's concurrent drawdown, and the four sub-0.5-OOS-Sharpe promoted strategies to strategy review, using `business-snapshot.json` and `business-market.json` as evidence, before redeploying idle cash.
- Re-run this patrol at the next cadence; confirm `risk.killSwitch` stays false, trades-today stays inside the 20-trade limit, no position breaches the 20% cap, and NAV and drawdown remain inside limits.

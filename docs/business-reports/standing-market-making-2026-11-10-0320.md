# Standing market-making — 2026-11-10 03:20

Timestamp: 03:20 local. Coverage: `business-snapshot.json` generatedAt `1794251884014`, `business-market.json` generatedAt `1794251883992`, date 2026-11-10. Kill switch off; tradesToday 0; promotions empty; 3 open positions; all 8 desk decisions skipped. No orders, fills or position changes since 2026-11-07 12:25; only snapshot/market timestamps advanced.

## Universe and CL/GC exceptions

The cache registers 28 instruments, 26 tradable; two remain excluded:

- **CL** (futures, alphavantage, USD) — excluded: latest bar 2026-11-03 is 7 days old, 45 of the expected sessions missing (31.0%), longest hole 3 days. No quote, hedge or order permitted until a fresh series lands.
- **GC** (futures, alphavantage, USD) — excluded: zero cached bars (`"no cached series"`), unquotable and unorderable.

## Stale-but-tradable instruments

26 instruments remain tradable: 16 Nasdaq rows (8 equities, 6 ETFs, 2 indices) at 4 days old, 10 missing sessions, longest hole 1; 5 FX pairs at 4 days old, 6 missing sessions, longest hole 2; 5 crypto rows (3 spot, 2 perpetuals) at 1 day old and complete. No instrument breaches `maxMoveLimitPct`; worst moves are NVDA +9.26% on 2026-11-05 and SOLUSDT +24.40% on 2025-03-02. No flat run exceeds 1 bar; `gaps` is empty.

## Quote, spread and liquidity

The feed is bar-based only: no live quote, bid/ask or spread, so no spread is measurable. Liquidity is inferred from freshness and calendar integrity; Nasdaq and FX bars are 4 days stale, so marks are 4-day-old reads and degradation is calendar staleness, not an out-of-limit move. Account liquidity remains ample: NAV IDR 942,086.59; cash IDR 803,751.66 (85.32%); gross IDR 425,638.53 (45.18%); net IDR 138,334.93 (14.68%); leverage 0.4518 versus 2.00; realized PnL IDR -23,689.54; fees IDR 3,275.90; drawdown 5.79% versus 25%. Cash covers gross about 1.89x; no position is within 5 points of the 20% cap. No defensive deleveraging is warranted.

## Three-position book

- **XOM** (equities, long) — 0.045813 units, entry IDR 3,002,247, value IDR 137,543.38 (14.60%), unrealized IDR -17,840.14.
- **NVDA** (equities, long) — 0.042758 units, entry IDR 3,378,184, value IDR 144,443.35 (15.33%), unrealized IDR -13,326.41.
- **GLD** (ETF, short) — 0.021305 units, entry IDR 6,742,612, value IDR 143,651.80 (15.25%), unrealized IDR +218.57.

Mark-to-market damage is in the two equity longs: combined unrealized IDR -31,166.55, with XOM at -11.42% over 5 days and NVDA at -18.60% over 20 days. GLD short is flat at +IDR 218.57. Net unrealized PnL is IDR -30,947.97. The book is inside all risk limits.

## Strategy-review status

Registry: 10 strategies — 8 promoted, 2 research. Validation groupings unchanged: QA pass 6 (XLE 10/20, XOM 10/30, XOM 15/20, XOM 10/40, JPM 30-bar, IWM 10-bar 1.5 sigma); OOS-validated 2 (GLD momentum, NVDA mean reversion); research/unvalidated 2 (XLE 10/30, JPM 10-bar 1.5 sigma). Promotions empty; no state change this tick. All 8 desk decisions stayed skipped: 3 below the 5,000 IDR floor (XLE 10/20, JPM 30-bar, IWM) and 5 already at target (XOM 10/30, GLD, NVDA, XOM 15/20, XOM 10/40). Held-out Sharpe is below 0.5 for five promoted strategies: XLE 10/20 (-0.08), XOM 10/30 (-0.11), XOM 15/20 (0.46), XOM 10/40 (0.07), GLD momentum (0.31), although GLD's promotion note says it cleared the compliance policy.

## Anomalies

1. **Stale upstream data on 21 of 26 tradable instruments** (age 4 days, latest bar 2026-11-06) against a state dated 2026-11-10. Tradable flags remain true, so this is freshness lag, not exclusion, but it limits confidence in marks and re-entry signals.
2. **CL and GC remain untradable** and cannot be quoted, hedged or ordered: CL is 7 days stale with 45 missing sessions; GC has no cached series.
3. **Unrealized equity losses of IDR -31,166.55** across XOM and NVDA (NVDA 20-day -18.60%, XOM 5-day -11.42%); GLD short flat at +IDR 218.57.
4. **Five promoted strategies carry held-out Sharpe below 0.5** without gating this run: XLE 10/20 -0.08, XOM 10/30 -0.11, XOM 15/20 0.46, XOM 10/40 0.07, GLD momentum 0.31. They remain active and unreviewed.
5. **No new exposure this tick:** every decision skipped, idle cash 85.32%, open book untouched. Hold-versus-reduce is strategy review, not patrol scope.

## Next actions

- Maintain standing monitoring on the 3-position book; place no new orders while all desk decisions are skipped.
- Keep CL and GC non-tradable until a fresh cached series lands; no quotes, hedges or orders.
- Do not treat 4-day-stale Nasdaq/FX bars as current; refresh the cache to 2026-11-10 with weekend-gap reconciliation before replaying signals or re-ranking strategies.
- Route NVDA's markdown, XOM's drawdown and the five sub-0.5 held-out-Sharpe promoted strategies to strategy review using the two business state files before redeploying idle cash.
- Re-run this patrol at the next cadence; confirm kill switch false, trades-today within 20, no position over 20%, NAV and drawdown within limits.

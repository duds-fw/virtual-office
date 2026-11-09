# Standing market-making — 2026-11-10 02:14

Timestamp: report covers `business-snapshot.json` generatedAt `1794248004710` and `business-market.json` generatedAt `1794248004691` (date 2026-11-10). Risk kill-switch is off; 0 trades today; the 14 recent desk orders on file are all `filled`; no pending/rejected orders. Quote book is in maintenance posture: all 8 live strategy decisions were skipped this tick.

## Universe and data-integrity exclusions

The market cache registers 28 instruments, of which 26 are `tradable: true`. Two instruments are excluded from any quote or order action today:

- **CL** (futures, alphavantage, USD, asset class crypto) — excluded: latest bar 2026-11-03 is 7 days old and 45 expected sessions are missing (31.0% gap). Status `tradable: false`.
- **GC** (futures, alphavantage, USD) — excluded: no cached series (0 bars). Status `tradable: false`.

Among the 26 tradable instruments, a freshness caveat applies rather than an exclusion: 21 of them (8 nasdaq equities, 6 ETFs, 2 indices, 5 FX) still point at a latest bar of 2026-11-06, so their `ageDays` is 4, with 6-10 missing sessions depending on calendar. The 5 crypto rows (BTCUSDT, ETHUSDT, SOLUSDT, BTCUSDT-PERP, ETHUSDT-PERP) are one day old. No instrument exceeds its provider `maxMoveLimitPct` (highest observed `maxMovePct` is NVDA 9.26% at 2026-11-05 and SOLUSDT 24.40% at 2025-03-02), and no flat-run exceeds 1 bar, so there is no evidence of a frozen or stale quote ladder inside the tradable set—only calendar staleness relative to today.

Spread is not emitted directly by this feed (only closing bar and return fields exist), so spread cannot be quoted explicitly. Using bar-to-bar behaviour as the proxy, there is no outlier compression or widening signal among tradable instruments, and the `gaps` array in `business-market.json` is empty. Market integrity therefore degrades by staleness, not by an integrity violation.

## Quote / liquidity observations

Account: NAV IDR 942,086.59; cash IDR 803,751.66 (85.3% of NAV); gross exposure IDR 425,638.53 (45.18% of NAV); net exposure IDR 138,334.93; leverage 0.4518. Liquidity is ample: cash covers gross exposure almost twice, and drawdown is only 5.79% against the 25% limit, so no defensive deleveraging is warranted.

Open positions (3):

- **XOM** (equities, long) — 0.0458 units, entry IDR 3,002,247, value IDR 137,543 (14.6% of NAV), unrealized PnL IDR -17,840.
- **NVDA** (equities, long) — 0.0428 units, entry IDR 3,378,184, value IDR 144,443 (15.3% of NAV), unrealized PnL IDR -13,326.
- **GLD** (ETFs, short) — 0.0213 units, entry IDR 6,742,612, value IDR 143,652 (15.3% of NAV), unrealized PnL IDR +219.

No position exceeds the 20% `maxPositionPct` limit; gross and leverage sit at roughly half of their policy ceilings. Aggregate unrealized loss on the two long equity positions is IDR -31,166, against a single small realized gain on the GLD short, so the book is carrying mark-to-market damage rather than realising it. State is unchanged from the prior 02:03 patrol tick (same NAV, cash, gross, net, leverage, positions and decision set), so no intratick drift occurred.

## Strategy-review status

The registry contains 10 strategies; 8 are `promoted` and 2 remain `research`. Validation summary:

- **Promoted with QA pass:** XLE-trend-fast10-slow20 (validation file 2026-11-03), XOM-trend-fast10-slow30 (2026-11-02), XOM-trend-fast15-slow20 (2026-11-06), XOM-trend-fast10-slow40 (2026-11-04), JPM-mean_reversion-entry1-period30 (2026-11-05 run), IWM-mean_reversion-entry1-5-period10 (2026-11-05 run).
- **Promoted by desk OOS validation:** GLD-momentum-lookback30-threshold0 and NVDA-mean_reversion-entry1-period20.
- **Research, unvalidated (validation null):** XLE-trend-fast10-slow30 and JPM-mean_reversion-entry1-5-period10.

This tick produced **no promotions** and no new state changes in `promotions`. Live desk decisions were:

XLE below the notional floor; XOM, GLD, NVDA and the second XOM variants at target; JPM and IWM below the notional floor. Concretely that is the XLE trend stop (notional too small to clear the 5,000 IDR floor), and the JPM/IWM mean-reversion re-entries (same). Every symbol already at target was held.

## Anomalies

1. **Stale upstream data for 21 of 26 tradable instruments** (age 4 days; latest bar 2026-11-06) while state is dated 2026-11-10. Tradable flags stay true, so this is a freshness lag, not a hard exclusion, but it limits confidence in mark-to-market re-entry signals.
2. **CL and GC are untradable** and cannot be quoted or hedged (CL 7 days stale with 45 missing sessions; GC has no series). Any downstream position in them is non-actionable.
3. **Unrealized equity losses of IDR -31,166** across XOM and NVDA, concentrated in NVDA, the weakest 20-day return in the book (-18.60%). The GLD short is flat (+IDR 219).
4. **Four promoted strategies carry out-of-sample Sharpe below 0.5** (XLE 10/20 -0.08, XOM 10/30 -0.11, XOM 15/20 0.46, XOM 10/40 0.07) despite passing at promotion time. They remain active and were not gated this run.
5. **No re-entry this tick**: every decision resolved to `skipped`, so active exposure is only the existing 3-position book. Holding versus reducing is a strategy-review judgement, not a patrol decision.

## Next actions

- Maintain standing quotes and hold the 3-position book; do not place new orders while all desk decisions remain `skipped`.
- Treat CL and GC as non-tradable until a fresh cached series lands; do not attempt quotes, hedges or orders in them.
- Do not consume the 4-day-stale nasdaq/FX bars as if they were current: refresh the market cache to 2026-11-10 (including weekend gap reconciliation) before replaying entry signals or re-ranking strategies.
- Route the NVDA mark-down and the four promoted-strategy OOS shortfalls noted above to the strategy review, with evidence from `business-snapshot.json` and `business-market.json`, before considering redeployment of the idle 85.3% cash.
- Re-run this patrol at the next cadence and confirm `risk.killSwitch` remains false, trades-today stays within the 20-trade limit, and no position breaches the 20% cap.

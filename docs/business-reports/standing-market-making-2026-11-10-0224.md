# Standing market-making — 2026-11-10 02:24

Timestamp: report covers `business-snapshot.json` generatedAt `1794248604652` and `business-market.json` generatedAt `1794248604610` (date 2026-11-10). Risk kill-switch is off; 0 trades today; all desk decisions were skipped; the `promotions` array is empty; the book is unchanged at 3 positions. Tick state is unchanged from 02:14 aside from the snapshot/market refresh timestamps.

## Universe and data-integrity exclusions

The market cache registers 28 instruments, of which 26 are `tradable: true`. Two instruments are excluded from quotes or order action:

- **CL** (futures, alphavantage, USD, asset class crypto) — excluded: latest bar 2026-11-03 is 7 days old and 45 expected sessions are missing (31.0% of expected). Status `tradable: false`.
- **GC** (futures, alphavantage, USD) — excluded: no cached series (0 bars). Status `tradable: false`.

The remaining 21 tradable instruments are stale but still quotable: 16 Nasdaq-quoted instruments (8 equities, 6 ETFs, 2 indices) are 4 days old with 10 missing sessions, and 5 FX pairs are 4 days old with 6 missing sessions. The 5 crypto rows (BTCUSDT, ETHUSDT, SOLUSDT, BTCUSDT-PERP, ETHUSDT-PERP) are 1 day old and complete. No instrument exceeds its provider `maxMoveLimitPct`; the highest observed moves are NVDA 9.26% on 2026-11-05 and SOLUSDT 24.40% on 2025-03-02. No flat-run exceeds 1 bar, and `business-market.json` `gaps` is empty. Spread is not emitted directly by this feed—only closing bars and return fields exist—so no explicit quote spread can be measured. Using bar behaviour as the proxy, there is no outlier compression or widening signal, and integrity degrades by calendar staleness rather than by a data violation.

## Quote / liquidity observations

Account: NAV IDR 942,086.59; cash IDR 803,751.66 (85.32% of NAV); gross exposure IDR 425,638.53 (45.18% of NAV); net exposure IDR 138,334.93; leverage 0.4518. Cash covers gross exposure 1.89x; drawdown is 5.79% against the 25% limit, so no defensive deleveraging is warranted and no position is near the 20% cap. Open positions (3):

- **XOM** (equities, long) — 0.0458 units, entry IDR 3,002,247, value IDR 137,543 (14.6% of NAV), unrealized PnL IDR -17,840.
- **NVDA** (equities, long) — 0.0428 units, entry IDR 3,378,184, value IDR 144,443 (15.3% of NAV), unrealized PnL IDR -13,326.
- **GLD** (ETFs, short) — 0.0213 units, entry IDR 6,742,612, value IDR 143,652 (15.3% of NAV), unrealized PnL IDR +219.

The book carries mark-to-market damage rather than realised losses: XOM and NVDA combine for IDR -31,166 of unrealized loss, while the GLD short is effectively flat at +IDR 218.57, making net unrealized PnL IDR -30,947.97. Gross and leverage sit at roughly half of policy ceilings, with available liquidity still high.

## Strategy-review status

The registry contains 10 strategies: 8 `promoted` and 2 in `research`. Validation status:

- **Promoted with QA pass:** XLE-trend-fast10-slow20 (validation file 2026-11-03), XOM-trend-fast10-slow30 (2026-11-02), XOM-trend-fast15-slow20 (2026-11-06), XOM-trend-fast10-slow40 (2026-11-04), JPM-mean_reversion-entry1-period30 (held-out run 2025-09-12 to 2026-11-05), IWM-mean_reversion-entry1-5-period10 (held-out run 2025-09-12 to 2026-11-05).
- **Promoted by desk OOS validation:** GLD-momentum-lookback30-threshold0 and NVDA-mean_reversion-entry1-period20.
- **Research, unvalidated (validation null):** XLE-trend-fast10-slow30 and JPM-mean_reversion-entry1-5-period10.

This tick produced no promotions and no state changes in `promotions`. All 8 live desk decisions resolved to `skipped`: 3 fell below the 5,000 IDR notional floor (XLE 10/20 trend, JPM 30-bar mean reversion, IWM 10-bar mean reversion), and 5 were already at target (XOM 10/30, GLD momentum, NVDA mean reversion, XOM 15/20, XOM 10/40).

## Anomalies

1. **Stale upstream data for 21 of 26 tradable instruments** (age 4 days; latest bar 2026-11-06) while state is dated 2026-11-10. Tradable flags remain true, so this is a freshness lag, not a hard exclusion, but it limits confidence in mark-to-market and re-entry signals.
2. **CL and GC are untradable** and cannot be quoted, hedged or ordered (CL is 7 days stale with 45 missing sessions; GC has no series).
3. **Unrealized equity losses of IDR -31,166** across XOM and NVDA, concentrated in NVDA's weaker 20-day return of -18.60%. The GLD short is flat at +IDR 218.57.
4. **Four promoted strategies carry out-of-sample Sharpe below 0.5** despite earlier promotion checks: XLE 10/20 at -0.08, XOM 10/30 at -0.11, XOM 15/20 at 0.46, and XOM 10/40 at 0.07. They remain active and were not gated this run.
5. **No new exposure this tick:** every decision resolved to `skipped`, leaving active exposure as the existing 3-position book and IDLE cash at 85.32%. Hold-versus-reduce is a strategy-review judgement, not a patrol decision.

## Next actions

- Maintain standing quotes and hold the 3-position book; place no new orders while all desk decisions remain `skipped`.
- Treat CL and GC as non-tradable until a fresh cached series lands; do not attempt quotes, hedges or orders in them.
- Do not consume the 4-day-stale Nasdaq and FX bars as if they were current: refresh the market cache to 2026-11-10, including weekend-gap reconciliation, before replaying entry signals or re-ranking strategies.
- Route NVDA's mark-down and the four promoted strategies' OOS Sharpe shortfalls to strategy review with evidence from `business-snapshot.json` and `business-market.json`, before considering redeployment of idle cash.
- Re-run this patrol at the next cadence and confirm `risk.killSwitch` remains false, trades-today remains within the 20-trade limit, and no position breaches the 20% cap.

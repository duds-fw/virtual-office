# Standing Settlement Report — 2026-11-10 01:25

Source: /home/stocks/state/business-snapshot.json, /home/stocks/state/business-market.json.

**PASS.** All mechanical invariants hold; no new settlement exceptions since the 01:15 patrol. Snapshot generatedAt `1794246295283`; market snapshot generatedAt `1794246295257`.

## Timestamp / realised PnL / fees

- As-of: 2026-11-10 01:25 patrol window (snapshot date 2026-11-10, starting capital 1 000 000 IDR).
- Realised PnL: **-23 689.54 IDR** (`-23689.53655960046`).
- Fees paid: **3 275.90 IDR** (`3275.897250612661`).
- Combined realised drag: -26 965.43 IDR; unrealised position PnL -30 947.97 IDR (XOM -17 840.14, NVDA -13 326.41, GLD +218.57) brings NAV to 942 086.59 IDR, i.e. drawdown 5.79 % against the 25 % limit.
- NAV change vs. starting capital: -57 913.41 IDR (-5.79 %).

## Cash / NAV reconciliation

- NAV `942086.5926397454` == cash `803751.6636221852` + net `138334.92901756018`. PASS.
- Gross `425638.52843045443` == XOM `137543.38333311654` + NVDA `144443.34539089078` + GLD `143651.79970644714`. PASS.
- Net = longs 281 986.73 − short GLD 143 651.80 = `138334.92901756018`. PASS.
- Leverage `0.4518` (gross / NAV); within `2.0` limit. Open positions 3, within 6.

## Open orders

- No orders currently open / pending. All 14 recorded orders carry status `"filled"`; fills count 14, order→fill id mapping 1:1.
- tradesToday `0`; risk.killSwitch `false`. Last fills: IWM sell and XLE sell at `1794025534151` / `1794025534127` (market orders, no warnings in either riskApproval block).
- Desk decisions this tick: 8 strategies skipped (XLE below notional floor; JPM below notional floor; IWM below notional floor; XOM/GLD/NVDA/XOM already at target). No promotions queued (promotions array empty).

## Settlement / readiness checks

- Risk limits: maxPositionPct 0.2 (GLD short 15.2 %, XOM 14.6 %, NVDA 15.3 % — all within), maxGrossExposurePct 1.0 (45.2 % used), maxDailyTrades 20 (0 used), maxDailyLossPct 0.05 (realised + fees -3.02 % of capital, within), maxDrawdownPct 0.25 (5.79 %, PASS).
- Market universe: 28 instruments in business-market.json; 26 flagged `tradable: true` with non-empty series; 2 non-tradable — **CL** (last bar 2026-11-03, 7 days old; 31 % expected sessions missing) and **GC** (no cached series, bars 0). Both correctly marked non-tradable. gaps array empty. All tradable instruments within maxMovePct limits; no flat-run anomalies beyond single-bar runs.
- Data currency: NASDAQ series ends 2026-11-06 (4 calendar days old, includes weekend); crypto series ends 2026-11-09 (1 day). Acceptable for this patrol; equity feeds are next-session pending.
- Strategy book: 10 strategies, 8 promoted (XLE 10/20, XOM 10/30, GLD momentum, NVDA mean reversion, XOM 15/20, XOM 10/40, JPM period30, IWM mean reversion) and 2 in research (XLE 10/30, JPM 10/1.5). 9 of them carry validation blocks; promotion decisions depend on QA rubric. Account riskApproval blocks show no warnings.

## Anomalies

1. Negative realised PnL of -23 689.54 IDR plus fees of 3 275.90 IDR (total -26 965.43 IDR) is the primary drag; combined with -30 947.97 IDR unrealised gives the 5.79 % drawdown. No order-level warnings, so this is mark-to-market / prior campaign cost rather than execution defect.
2. Two positions carry sizeable unrealised losses: XOM -17 840.14 IDR and NVDA -13 326.41 IDR (both long). GLD short is marginally profitable (+218.57 IDR). No stop-loss or risk breach is indicated; monitor at next patrol.
3. CL and GC remain non-tradable (stale / missing series). Nothing in the strategy set references them, so no execution impact, but universe hygiene is lagging.
4. XLE-trend-fast10-slow30 (research) shows out-of-sample Sharpe -1.82 and max drawdown 14.1 %; JPM-mean_reversion-entry1-5-period10 (research) is more encouraging (OOS Sharpe 1.63, drawdown 2.3 %) but unvalidated. Neither should be promoted without QA re-check.
5. Several promoted strategies report out-of-sample Sharpe below the 0.5 floor (XLE 10/20: -0.08; XOM 10/30: -0.11; XOM 15/20: 0.46; XOM 10/40: 0.07). This is a standing research caveat, not a settlement failure; positions here were built from promoted signals and are already marked.

## Next actions

- Hold current book (3 positions); re-check NAV/cash/gross reconciliation at 01:35 patrol. No reduce-only or discretionary exits triggered.
- Re-run market data quality to repair CL (Alpha Vantage gap) and backfill GC cached series, or formally exclude them from the tradable universe.
- Keep XLE 10/30 and the two research strategies in research; await QA validation runs before any promotion decision. Do not promote on in-sample metrics alone.
- Re-validate out-of-sample Sharpe for the four promoted strategies flagged below 0.5 floor before they drive further entries; desk should continue to skip entries where signals are "already at target" and only trade genuine sign changes.
- If equity feeds remain 4 days stale past the next session, flag feed latency as an anomaly at the next patrol. No code, board or commit changes made by this report.
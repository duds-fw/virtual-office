# Standing Intel — 2026-11-10 02:03

## Snapshot (unchanged since 01:21)
- NAV 942,086.59 IDR; cash 803,751.66 IDR; gross 425,638.53 IDR; leverage 0.45x (limit 2.0x); drawdown 5.79% (limit 25%); realised PnL -23,689.54 IDR; fees 3,275.90 IDR; tradesToday 0; open positions 3.
- XOM long 0.0458 @ 3,002,247 IDR (value 137,543.38; unrealised -17,840.14); NVDA long 0.0428 @ 3,378,184 (144,443.35; -13,326.41); GLD short 0.0213 @ 6,742,612 (143,651.80; +218.57).
- Desk decisions today: 8 promoted strategies generated signals; all skipped — XOM-trend (x3), GLD-momentum and NVDA-MR "already at target"; XLE-trend, JPM-MR30 and IWM-MR1.5 "below the notional floor". No orders placed.

## Intelligence refresh — promoted (8)
1. **XLE 10/20 trend** — total Sharpe 1.35, IS 1.96, **OOS -0.08**; hit rate 70.9%, PF 3.37, MDD 13.94%. Promoted by QA; OOS negative. Validation evidence cites IS/OOS Sharpe 1.81/2.26 on 61/14 trades, which does not reconcile with the measured OOS -0.08.
2. **XOM 10/30 trend** — total 1.17, IS 1.11, **OOS -0.11**; 50.0% hit rate, PF 5.08, MDD 22.66%.
3. **GLD 30-day momentum (thr 0)** — total 1.31, IS 1.60, **OOS 0.31**; hit rate 82.6%, but OOS PF 0.37 and +1.4% OOS return.
4. **NVDA mean-reversion 20/1** — total 1.06, MDD 18.95%; OOS 0.74 over 27 trades. Strongest pure-OOS MR on the book.
5. **XOM 15/20 trend** — total 1.74, IS 2.04, **OOS 0.46**; 66 OOS win rate 66.7%, but OOS Sharpe under 0.5.
6. **XOM 10/40 trend** — total 1.30, IS 1.43, **OOS 0.07**; only 23 trades total, below the 30-trade floor.
7. **JPM mean-reversion 30/1** — total 1.01, OOS **1.66** over 18 trades, MDD 8.88%; best risk-adjusted promoted MR.
8. **IWM mean-reversion 10/1.5** — total 1.60, OOS **1.30** over 22 trades, MDD 4.37%; cleanest live candidate.

Net: only #4, #7 and #8 clear a 0.5 OOS Sharpe floor; five promoted strategies remain live despite OOS Sharpe below 0.5.

## Research (2)
- **XLE 10/30 trend** — total Sharpe 1.00, IS 1.69, **OOS -1.82** (PF 0.0005); 90% IS hit rate collapses to 45% OOS. Do not promote; re-parameterise or archive.
- **JPM 10-bar mean-reversion 1.5σ** — newly added (createdAt 1794-11-09→2026); total Sharpe 1.01, IS 0.56, **OOS 1.63** over 14 trades, MDD 2.34%, OOS PF 6.30. Promising but IS weak and sample small; validate before promotion.

## Candidates / signals implied
- XOM-trend block is fully "at target" (fast10/30, fast15/20, fast10/40 all aligned) — no incremental XOM exposure justified at 5-day -11.42%.
- GLD short and NVDA long held at target; GLD spot -0.79% daily, NVDA +2.78% daily/-8.80% 5-day.
- XLE/JPM/IWM blocked by notional floor on a 1.0M IDR book with 3 open positions; either raise per-name floor logic or aggregate signals. Capacity is ample (leverage 0.45x vs 2.0x limit).
- Market backdrop: 20-day losers SOL -19.1%, GOOGL -19.0%, NVDA -18.6%, XLK -17.1%; leaders AMZN +7.9% (5d). Broad equity/tech weakness argues for holding MR names, not adding trend exposure.

## Blocked / data issues
- **Stale market data**: all equity/ETF/FX tape last bar 2026-11-06, ageDays 4; crypto to 2026-11-09; basket snapshot's daily leaders read off 4-day-old bars. Desk decisions and PnL are as-of 06 Nov, not "today".
- **CL futures unusable**: last bar 2026-11-03 (ageDays 7), 31.0% of sessions missing, not tradable; 1-day -1.86%.
- **GC futures missing**: "no cached series" despite the GLD short position in book.
- **Validation integrity**: XLE 10/20 validation numbers (IS/OOS Sharpe 1.81/2.26, 61/14 trades) contradict measured state; five promoted strategies carry OOS Sharpe <0.5, against the stated promotion criteria. QA pass evidence is stale or mis-recorded.
- Account-level: realised PnL -23,689.54 IDR on a 1.0M book (-2.37%); NVDA and XOM underwater; fees 3,275.90 IDR.

## Recommendations & next actions
1. Refresh market data (target <1 day staleness) before the next desk run; backfill CL and ingest GC, or mark both non-tradable and drop from the menu.
2. QA audit of promotion evidence: re-run OOS for XLE 10/20 and reconcile the cited IS/OOS Sharpe and trade counts; decide paper-only vs demotion for the five OOS-weak promoted strategies.
3. Hold XOM/NVDA/GLD at target; do not chase the 5-day losers. Re-run signals after data refresh.
4. Advance research JPM 10-bar MR 1.5σ: extend sample / run walk-forward; promotion decision pending validation criteria.
5. Fix notional-floor handling (aggregate or lower per-name floor for sub-0.15 weight deltas on a 1M book) so XLE/JPM/IWM signals can execute.
6. Archive XLE 10/30 research unless a parameter re-sweep lifts OOS Sharpe above 0.5.
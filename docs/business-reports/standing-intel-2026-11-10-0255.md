# Standing Intel — 2026-11-10 02:55

## Status

Snapshot unchanged since 02:45. NAV 942,086.59 IDR; cash 803,751.66; gross 425,638.53; leverage 0.45x (limit 2.0x); drawdown 5.79% (limit 25%); realised PnL -23,689.54 IDR; fees 3,275.90; tradesToday 0; openPositions 3. Holds: XOM long 0.0458 @ 3,002,247 (137,543.38; unrealised -17,840.14), NVDA long 0.0428 @ 3,378,184 (144,443.35; -13,326.41), GLD short 0.0213 @ 6,742,612 (143,651.80; +218.57). Desk signals recorded for all 8 promoted strategies: 5 at target (XOM 10/30, GLD momentum, NVDA MR, XOM 15/20, XOM 10/40), 3 below the notional floor (XLE trend, JPM MR30, IWM MR1.5). No fills today.

## Promoted strategies (8)

1. XLE 10/20 trend — total Sharpe 1.35 (IS 1.96, OOS -0.08); MDD 13.94%, hit 70.9%, PF 3.37; 15 OOS trades.
2. XOM 10/30 trend — total 1.17 (IS 1.11, OOS -0.11); MDD 22.66%, hit 50.0%; 11 OOS.
3. GLD 30-day momentum (threshold 0) — total 1.31 (IS 1.60, OOS 0.31); MDD 13.87%, OOS PF 0.37; 21 OOS.
4. NVDA MR 20/1 — total 1.06, OOS 0.74 over 27 trades, MDD 18.95% (strongest live MR).
5. XOM 15/20 trend — total 1.74 (IS 2.04, OOS 0.46); MDD 13.45%; 21 OOS.
6. XOM 10/40 trend — total 1.30 (IS 1.43, OOS 0.07); MDD 17.23%; only 23 total trades (<30 floor).
7. JPM MR 30/1 — OOS Sharpe 1.66, 18 trades, MDD 8.88% (best risk-adjusted MR).
8. IWM MR 10/1.5 — OOS 1.30, 22 trades, MDD 4.37% (cleanest candidate).

Only #4, #7 and #8 clear the 0.5 OOS floor; the rest are live regardless.

## Research strategies (2)

- XLE 10/30 trend — total 1.00 (IS 1.69, OOS -1.82), OOS PF 0.0005, IS hit 88.9% collapsing to 45.5% OOS over 11 held-out trades. Do not promote.
- JPM 10-bar MR 1.5 sigma — newest (created 2026-11-09); total 1.01, IS 0.56, OOS 1.63 over 14 trades, MDD 2.34% only. Strong OOS but weak in-sample and tiny sample. Validate before promotion.

## Candidate / rule assessment

Promotion gate: Sharpe >= 1.0, MDD <= 25%, trades >= 30, OOS trades >= 10, OOS Sharpe >= 0.5. Sweep tested 1,107 parameter sets across a 41-symbol menu (mostly 290 bars, 2025-09-15 to 2026-11-06). Three pass every gate: JPM MR 10/1.5 (1.01, OOS 1.63, 64 trades, 14 OOS), AAPL trend 10/20 (1.05, OOS 1.31, 40 trades, 12 OOS), and IWM MR 10/1.5 (1.67, OOS 1.24, 67 trades, 22 OOS, already promoted). The rest fail at least one check, most often in-sample Sharpe under 1.0; CL sets fail the trade-count floors (e.g. CL 10/1.5 MR at 2.87 Sharpe on 19 trades, 7 OOS). Many near-misses carry inflated OOS Sharpe on 1-7 trades and 2-4 OOS PF; these are overfitting, not edge. JPM 10/1.5 and AAPL 10/20 are pending QA validation; AAPL 10/20 is new to the passing set.

## OOS Sharpe risk

Five of eight promoted strategies sit below the 0.5 held-out floor: XLE 10/20 (-0.08), XOM 10/30 (-0.11), GLD (-0.31), XOM 15/20 (0.46), XOM 10/40 (0.07). Validation files conflict with measured data: XOM 15/20's QA note quotes 0.6079 OOS on 19 trades where measured is 0.46 on 21; XLE 10/20 cites 2.257 OOS on 14 against measured -0.08 on 15. promotions ran unblocked because enforcement does not check the criteria at execution time. Three promoted XOM variants are at target while the held long is down -17,840 IDR with a -11.42% twenty-day move. Recommended to demote or gate the below-floor five and to make the OOS floor a hard gate before any new promotion, not only paper-only compliance.

## Data-integrity exclusions

- Tape staleness: all equity/ETF/FX bars end 2026-11-06 (ageDays 4); crypto ends 2026-11-09. Twenty-day ranks and PnL are indicative until refresh.
- CL futures (Alpha Vantage) non-tradable: last bar 2026-11-03, 31.0% missing sessions; candidates are excluded and CL 10/1.5 MR at 2.87 Sharpe rejected on sample size and stale data.
- GC futures has no cached series; the GLD short (143,651.80 IDR) cannot be cross-checked. Ingest GC or drop from the menu.
- Validation-record integrity: XLE 10/20 and XOM 15/20 evidence fields do not match measured snapshots; treat validation output as advisory until reconciled.

## Recommendations & next actions

1. Refresh market data to under one day and backfill CL and GC before the next desk run, or mark both instruments non-tradable.
2. QA audit: re-run OOS for XLE 10/20 and XOM 15/20, reconcile cited vs measured Sharpe/trades, then decide paper-only vs demotion for the five below-floor promoted strategies.
3. Hold XOM, NVDA and GLD at target through the tech weakness (20-day SOL -18.7%, GOOGL -19.0%, NVDA -18.6%, XLK -17.1%); no new trend exposure; re-run signals after refresh.
4. Advance JPM 10-bar MR 1.5 sigma via walk-forward over a larger sample and validate AAPL 10/20 similarly before promotion.
5. Fix notional-floor handling: aggregate sleeve signals or lower the per-name floor (1M IDR book at 0.45x, 3 open positions) so XLE, JPM MR30 and IWM MR1.5 can actually execute sub-0.15 weight deltas.
6. Archive XLE 10/30 research unless a new sweep lifts OOS Sharpe above 0.5; enunciate a hard OOS floor in the admission policy.
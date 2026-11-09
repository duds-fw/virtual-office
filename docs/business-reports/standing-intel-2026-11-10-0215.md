# Standing Intel — 2026-11-10 02:15

## Snapshot (unchanged since 02:03)
NAV 942,086.59 IDR; cash 803,751.66; gross 425,638.53; leverage 0.45x (limit 2.0x); drawdown 5.79% (limit 25%); realised PnL -23,689.54 IDR; fees 3,275.90; tradesToday 0; open positions 3. Holds: XOM long 0.0458 @ 3,002,247 (value 137,543.38; unrealised -17,840.14), NVDA long 0.0428 @ 3,378,184 (value 144,443.35; -13,326.41), GLD short 0.0213 @ 6,742,612 (value 143,651.80; +218.57). Desk produced signals for all 8 promoted strategies; 5 skipped "already at target" (XOM fast10/30, GLD momentum, NVDA MR, XOM fast15/20, XOM fast10/40), XLE trend skipped "below notional floor", and JPM MR30 plus IWM MR1.5 "below the notional floor". No orders placed today.

## Promoted strategies (8)
1. XLE 10/20 trend — total Sharpe 1.35 (IS 1.96, OOS -0.08); MDD 13.94%, hit 70.9%, PF 3.37; 55 trades. QA promotion; OOS negative.
2. XOM 10/30 trend — total 1.17 (IS 1.11, OOS -0.11); MDD 22.66%, hit 50.0%, PF 5.08; 34 trades.
3. GLD 30-day momentum (threshold 0) — total 1.31 (IS 1.60, OOS 0.31); MDD 13.87%, hit 82.6%, OOS PF 0.37; 92 trades.
4. NVDA mean-reversion 20/1 — total 1.06, sortino 1.25, OOS Sharpe 0.74 over 27 trades, MDD 18.95%; strongest pure-OOS mean-reversion on the book.
5. XOM 15/20 trend — total 1.74 (IS 2.04, OOS 0.46); MDD 13.45%, hit 81.2%, OOS win 66.7%; 69 trades.
6. XOM 10/40 trend — total 1.30 (IS 1.43, OOS 0.07); MDD 17.23%, hit 69.6%, only 23 trades total (below 30-trade floor); 11 OOS trades.
7. JPM mean-reversion 30/1 — total 1.01, OOS Sharpe 1.66 over 18 trades, MDD 8.88%, hit 33.3%, PF 3.77; best risk-adjusted promoted MR.
8. IWM mean-reversion 10/1.5 — total 1.60, OOS Sharpe 1.30 over 22 trades, MDD 4.37%, hit 56.1%, PF 7.30; cleanest live candidate.

Only #4, #7 and #8 clear the 0.5 OOS Sharpe floor; five promoted strategies stay live with OOS Sharpe below 0.5.

## Research strategies (2)
- XLE 10/30 trend — total Sharpe 1.00 (IS 1.69, OOS -1.82); OOS PF 0.0005, IS hit 90% collapses to 45% OOS; 50 trades; 11 OOS. Do not promote; re-parameterise or archive.
- JPM 10-bar mean-reversion 1.5σ — newest (createdAt 2026-11-09); total 1.01 (IS 0.56, OOS 1.63 across 14 trades), MDD 2.34%, OOS PF 6.30, hit 57.1%. Promising, but weak in-sample and small sample; validate before promotion.

## Candidate / rule assessment
Promotion criteria: Sharpe >= 1.0, max drawdown <= 25%, trades >= 30, OOS trades >= 10, OOS Sharpe >= 0.5. The sweep evaluated 1,107 parameter sets across 41-menu symbols, bars typically 290. Only 3 candidates pass every check: JPM mean-reversion 10/1.5 (Sharpe 1.01, OOS 1.63, 64 trades, 14 OOS), AAPL trend 10/20 (1.05, OOS 1.31, 40 trades, 12 OOS), and IWM mean-reversion 10/1.5 (1.67, OOS 1.24, 67 trades, 22 OOS). Every other set fails at least one gate; common failure modes are in-sample Sharpe under 1.0 and — especially on CL — fewer than 30 total trades and 10 OOS trades. Many failing sets show inflated OOS Sharpe on tiny OOS samples (2–7 trades) with OOS profit factor on the order of 2–4, and should not be read as edge. The passing IWM set is already promoted and at target; JPM 10/1.5 and AAPL 10/20 are fresh candidates awaiting promotion validation.

## Promoted OOS Sharpe below 0.5 — risk
Five of eight promoted strategies fail the stated 0.5 OOS floor: XLE 10/20 (-0.08), XOM 10/30 (-0.11), GLD momentum (0.31), XOM 15/20 (0.46), XOM 10/40 (0.07). XOM fast15/20 also carries an internal validation note claiming 0.6079 OOS Sharpe on 19 trades, materially above the measured 0.46. XLE 10/20 validation cites IS/OOS Sharpe 1.81/2.26 on 61/14 trades versus measured 1.96/-0.08 on 43/15. STRATEGY files still reference these as QA passes, so there is no operational gate preventing below-floor live strategies from continuing; skill/thesis drift followed rather than triggered a pause. Elevated risk is concentrated in the XOM trend block (three promoted variants, all at target), where the held position is already underwater (-17,840 IDR, 5-day -11.42%). Recommend tightening to paper-only for the OOS-weak set pending a re-sweep, or explicit owner sign-off to retain.

## Data-integrity exclusions
- Tape staleness: all equity/ETF/FX bars last mark 2026-11-06 (ageDays 4); crypto to 2026-11-09; basket decisions and PnL are as-of 06 Nov, and the 20-day ranks read off 4-day-old bars. Treat desk commentary as indicative until refreshed.
- CL futures (alphavantage) non-tradable: last bar 2026-11-03 (age 7), 31.0% sessions missing, 1-day -1.86%; any CL candidates excluded from promotion consideration (CL 10/1.5 MR shows Sharpe 2.87 but only 19 total/7 OOS trades on stale data).
- GC futures: "no cached series"; cannot cross-check GLD short, which is live at 143,651.80 IDR. Either ingest or drop from menu.
- Validation integrity: documented promotion evidence does not reconcile with measured snapshot for XLE 10/20 and XOM 15/20; demotion criteria not enforced at execution time.

## Recommendations & next actions
1. Refresh market data to under one day of staleness before the next desk run; backfill CL and ingest GC, or mark both non-tradable and remove from the menu.
2. QA audit of promotion evidence: re-run OOS for XLE 10/20 and XOM 15/20, reconcile cited Sharpe and trade counts, and decide paper-only vs demotion for the five OOS-weak promoted strategies.
3. Hold XOM/NVDA/GLD at target during tech/equity weakness (20-day: SOL -19.1%, GOOGL -19.0%, NVDA -18.6%, XLK -17.1%); do not add trend exposure into weakness; re-run signals after data refresh.
4. Advance the JPM 10-bar MR (1.5σ) research: extend sample and walk-forward; promotion pending validation criteria. Candidate AAPL 10/20 similarly requires QA.
5. Fix notional-floor handling — aggregate signals or lower per-name floor for sub-0.15 weight deltas on a 1M IDR book (leverage only 0.45x, 3 open positions) — so XLE/JPM/IWM signals can execute.
6. Archive XLE 10/30 research unless a re-sweep lifts OOS Sharpe above 0.5.
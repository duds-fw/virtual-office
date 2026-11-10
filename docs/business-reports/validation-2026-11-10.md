# Independent validation — 2026-11-10

Validator: quality_assurance. The rule under test was written by the research
role in `thesis-2026-11-10.md`; this validator did not write it and validates
it independently against the measured shortlist.

## Candidate validated

- id: `IWM-mean_reversion-entry1-5-period10`
- Instrument: IWM (iShares Russell 2000 ETF), market `etfs`, provider `nasdaq`, USD
- Type: `mean_reversion`, params `{ period: 10, entry: 1.5 }`
- Measurement window: 290 bars, 2025-09-15 to 2026-11-06
- Held-out window: last 30% of bars, 87 bars

## Rule as argued (from the thesis, not authored here)

10-bar simple moving average of the close plus the sample standard deviation of
the last 10 closes; long when the close is at least 1.5 sigma below the mean,
short when at least 1.5 sigma above it, flat in between; target weight +/-1 on
each side; costs charged on both sides; signal re-evaluated per bar on data up
to and including that bar.

## Evidence checked

Sources: `/home/stocks/state/business-candidates.json` (shortlist dated
2026-11-10, generatedAt 1794269179200, menuSize 41, evaluated 1107),
`/home/stocks/state/business-snapshot.json` (dated 2026-11-10, generatedAt
1794275737226), and the thesis.

Promotion criteria recorded in the shortlist `criteria` block: `minSharpe` 1,
`maxDrawdown` 0.25, `minTrades` 30, `minOutOfSampleTrades` 10,
`requireOutOfSampleSharpe` 0.5.

Measured metrics on the candidate record, quoted verbatim:

- sharpe: 1.6650652627174385
- sortino: 2.8258847481676477
- totalReturn: 0.2008314720454143
- maxDrawdown: 0.04369570821762152
- trades: 67
- hitRate: 0.5671641791044776
- profitFactor: 7.4811020730388655
- turnoverPct: 109.23418028472216
- outOfSample: sharpe 1.2440333064847169, totalReturn 0.03863680967074723,
  maxDrawdown 0.0369803664950996, trades 22
- checks: sharpe true, outOfSampleSharpe true, trades true,
  outOfSampleTrades true, drawdown true
- passes: true

The snapshot's strategy record for the same id carries identical headline
numbers (sharpe 1.6650652627174385, maxDrawdown 0.04369570821762152, trades 67,
out-of-sample sharpe 1.2440333064847169 over 22 trades), plus in-sample sharpe
1.6266921137739259 over 42 trades. The two files agree.

## Criterion by criterion

1. **Sharpe >= 1.0** (`minSharpe`): measured 1.6650652627174385 >= 1.0 —
   **CLEARED** (margin +0.665). Shortlist check `sharpe: true`.
2. **Out-of-sample Sharpe >= 0.5** (`requireOutOfSampleSharpe`): measured
   1.2440333064847169 >= 0.5 — **CLEARED** (margin +0.744). Check
   `outOfSampleSharpe: true`.
3. **Trades >= 30** (`minTrades`): measured 67 >= 30 — **CLEARED** (margin
   +37). Check `trades: true`.
4. **Out-of-sample trades >= 10** (`minOutOfSampleTrades`): measured 22 >= 10 —
   **CLEARED** (margin +12). Check `outOfSampleTrades: true`.
5. **Max drawdown <= 0.25** (`maxDrawdown`): measured 0.04369570821762152 <=
   0.25 — **CLEARED** (4.37% against a 25% ceiling). Check `drawdown: true`.

No other gate is recorded in the shortlist; `checks` is all true and
`passes` is true.

## Cross-check of the thesis against the shortlist

- The thesis's measured-evidence line — Sharpe 1.6651, Sortino 2.8259, total
  return +20.08%, maximum drawdown 4.37%, 67 trades, hit rate 56.72%, profit
  factor 7.48, turnover 109.23% — matches the shortlist record on every figure.
- Held-out line — Sharpe 1.2440, total return +3.86%, maximum drawdown 3.70%,
  22 trades — matches `outOfSample` exactly.
- The thesis's comparison candidates also match the shortlist:
  AAPL-trend-fast10-slow20 sharpe 1.0497949172270773, held-out 1.3072695822902083
  over 12 trades, drawdown 0.1236806841735733; JPM-mean_reversion-entry1-5-period10
  sharpe 1.0108441137210273, held-out 1.6322417413410637 over 14 trades,
  drawdown 0.05214395738338747. The claim that IWM has the highest full-period
  Sharpe, the lowest drawdown and the largest held-out sample of the three is
  correct.
- The thesis's own falsifiers (Sharpe below 1.0, held-out Sharpe below 0.5,
  under 30 trades, under 10 held-out trades, drawdown above 25%) are the same
  five criteria; none fires.

## Account and risk context (snapshot)

- NAV 941,448.61 IDR, cash 662,156.05 IDR, gross 566,231.08 IDR, leverage
  0.6014, 4 open positions, account drawdownPct 0.05855138704589242.
- Risk limits: maxDrawdownPct 0.25, maxGrossExposurePct 1, maxLeverage 2,
  maxOpenPositions 6, maxDailyTrades 20; killSwitch false.
- This rule's own orders in the snapshot (`ord_mw4fm4yh011` buy,
  `ord_mw5whdjb015` sell) both carry empty `riskApproval.warnings`, so nothing
  in the live risk record contradicts the promotion.

Discrepancy noted, non-blocking: the thesis's "Standing in the office" section
quotes NAV 941,803.97 IDR, gross 566,951.52 and drawdown 5.82%, while the
snapshot records NAV 941,448.61, gross 566,231.08 and drawdown 5.86%. The files
were generated minutes apart; that section is marked "no trading is requested
here" and does not touch any promotion criterion.

## Verdict: PASS

All five promotion criteria clear with margin — Sharpe 1.67 vs 1.0 floor,
held-out Sharpe 1.24 vs 0.5 floor, 67 trades vs 30 floor, 22 held-out trades
vs 10 floor, drawdown 4.37% vs 25% ceiling. The shortlist's own checks and
`passes` flag agree, the snapshot carries the same numbers, and the thesis
quotes those numbers without distortion.

Residual risk, recorded but not gated: the held-out Sharpe rests on 22 trades
over 87 bars of one 14-month window with no stress regime in the sample, and
turnover of 109.23% means any cost-model error eats directly into the 7.48
profit factor. These are the thesis's own stated risks. The desk's
re-measurement at the moment of promotion remains the binding gate — a
re-measurement below any of the five floors voids this pass.

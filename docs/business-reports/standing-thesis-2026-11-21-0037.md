# Standing thesis refresh — 2026-11-21 00:37

Source: `state/business-candidates.json` (generatedAt 1795177064516, unchanged; date 2026-11-20; menu 41,
1107 evaluated, 40 shortlist of which 4 pass; criteria unchanged — minSharpe 1, maxDrawdown 0.25,
minTrades 30, minOutOfSampleTrades 10, requireOutOfSampleSharpe 0.5), `state/business-snapshot.json`
(generatedAt 1795192630756; promoted book: XOM-trend-fast10-slow30, IWM-mean_reversion-entry1-5-period10,
AAPL-trend-fast10-slow20, GLD-momentum-lookback30-threshold0). Simulated capital only. Source `date`
remains 2026-11-20 while this report is stamped 2026-11-21 00:37 UTC+8.

This is a thesis REFRESH only: no new strategy is promoted or demoted and no order is placed this tick;
both `promotions` and `demotions` are empty in the snapshot. The four passing candidates are all already
in the book. AAPL (promotedAt 1795192630526), IWM (1795192630530) and XOM (1795192630536) carry fresh
stamps from this refresh tick; GLD (1795154863611) is retained on its earlier stamp. These are
re-validations of existing book members, not new promotions: each passing row has `.passes == true` and
clears all five binary checks, and independent validation still records a pass for each. Every promoted
strategy operates in SIMULATED trading only. Boundaries: live trading OFF, real capital OFF, external
publishing OFF; no hard limit loosened. The office is not a licensed broker, investment adviser or fund manager.

## The strongest candidate now

The strongest candidate in the book is `IWM-mean_reversion-entry1-5-period10`. Its measured in-sample figures
are Sharpe 1.6208683495932947, Sortino 2.739281440806518, total return 0.19839266022710733, max drawdown
0.04369570821762152, 68 trades; out of sample it measures Sharpe 1.200713082676985 over 21 out-of-sample
trades, with total return 0.03778331845652483 and max drawdown 0.03698036649509932. The criterion that would
change this call is the out-of-sample Sharpe floor of 0.5: a re-measurement below 0.5 would remove it from
the book, while the trade-count and drawdown floors are met with wide margins. One ranking caution:
`AAPL-trend-fast10-slow20` (in-sample Sharpe 1.110850405133184, out-of-sample 1.515909358491995 over 11
trades, max drawdown 0.12368) is stronger out of sample but weaker in sample; `GLD-momentum-lookback30-threshold0`
(0.5500219845300406 over 24 trades, max drawdown 0.13868) and `XOM-trend-fast10-slow30` (0.5468649503131933
over 14 trades, max drawdown 0.22659) sit only just above that 0.5 floor.

## The strongest candidate not yet promoted

`CL-mean_reversion-entry1-5-period10` leads the shortlist on measured in-sample Sharpe at 2.392972885878568,
with Sortino 5.382617353984328, total return 0.09570581134610334 and max drawdown 0.01854013640595863, and
an out-of-sample Sharpe of 2.8085792250051433 on 6 out-of-sample trades. It is not promotable because it fails
two of the five criteria: the in-sample trade count, 22 against a floor of 30, and the out-of-sample trade
count, 6 against a floor of 10. It also rests on a shorter sample, 112 bars from 2026-06-12 to 2026-11-19,
than the 299-bar window behind the equity and ETF measurements, and it is not a tradable instrument under the
paper-trading policy. Its in-sample and out-of-sample numbers agree with each other, but the trade counts do
not yet establish that the edge is repeatable, and that is the evidence that would have to change before it
could enter the book.

## Book and risk posture this tick

NAV is 931748.8267951786 IDR against 1000000 IDR of simulated capital, with realized PnL -59725.28317502786
IDR and 6637.6737125798945 IDR of fees paid. The three open positions (AAPL, GLD, IWM) are each about 15% of
NAV (14.91–15.01%), under the 20% single-position cap; leverage is 0.4493181152128599 against a 2x ceiling,
drawdown 6.83% against a 25% ceiling, and 2 of 20 daily trades used. Kill switch is off. All ten hard limits
are unchanged — none loosened; no order opens risk without a promoted strategy, and risk-reducing orders are never blocked.

## Verdict

The thesis holds: keep the four validated strategies in the simulated book, keep CL out until its trade counts
clear the floors, and make no promotion, demotion or order this tick. This is a patrol/refresh tick only —
no order placed, nothing promoted — a refresh of the evidence, not a change in posture. VERDICT: REFRESH.

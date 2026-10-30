# Independent Validation — 2026-10-30

Candidate: XOM-trend-fast10-slow30
Market: equities (XOM, nasdaq, USD)
Rule: 10-bar fast / 30-bar slow moving-average crossover on XOM, trade the side implied by the crossover and reverse on the opposite crossover.
Sources: business-candidates.json (date 2026-10-30), business-snapshot.json, business-reports/thesis-2026-10-30.md.

Evidence checked:
- Sample: 2025-09-04 to 2026-10-28, bars 290
- IS Sharpe 1.6001 (criteria Sharpe > 1.0): pass
- IS max drawdown 22.66% (criteria drawdown < 25%): pass
- IS trades 33 (criteria trades > 30): pass
- OOS Sharpe 2.4090 (criteria OOS Sharpe > 0.5): pass
- OOS max drawdown 6.51% (criteria drawdown < 25%): pass
- OOS trades 11 (criteria OOS trades > 10): pass

Checks recorded by office: sharpe, outOfSampleSharpe, trades, outOfSampleTrades, drawdown all true; passes true.
Thesis evidence is consistent with the measured candidate: IS total return 43.58%, profit factor 5.0833, OOS return 16.82%.

Residual concerns: 11 OOS trades is the smallest qualifying sample; single-stock energy concentration remains. The criteria are satisfied; promotion stays subject to the office re-measuring the rule independently at promotion.

Verdict: pass
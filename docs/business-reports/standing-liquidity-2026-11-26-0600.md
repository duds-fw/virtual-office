# Standing liquidity patrol 2026-11-26 06:00

Task task_93vvcw | Phase Monitoring | Owner Market Maker (mm)
Scope: business-market.json, business-snapshot.json, business-candidates.json (2026-11-26; gen 1795643529879 / 1795643529891 / 1795642971863).

## Liquidity / spread
No state file carries spread, bid/ask, quote depth or resting-quote fields, so no spread or quote change can be measured or reported.
- Record-backed instead: 28 orders and 28 fills, all filled, no risk warnings.

## Coverage and tradability
29 covered, 26 tradable, 3 not; gaps list is empty.
- NVDA: "move of 31.5% on 2026-11-23 is beyond what a stocks can do".
- CL: "30.5% of expected sessions missing".
- GC: "no cached series".

## Deployable liquidity
NAV 933,396.19 IDR | cash 933,411.28 | gross 281,307.46 = 30.14% of NAV | drawdown 6.66% | 2 positions, 15.07% each.
Headroom vs fixed hard limits:
- whole book <=100% NAV: 69.86pp = 652,088.73 (binding, not cash); leverage <=2x: 1.70x (0.30x used).
- drawdown <=25%: 18.34pp; <=5% daily loss: no daily-P&L field, tradesToday 0, nothing consumed.
- one instrument <=20% NAV: 4.93pp (46,033) per open leg, 186,679 for a new name.
- one order <=20% NAV = 186,679 (largest so far 152,374).
- <=6 open positions: 4 free; <=20 trades/day: 20 free (0 today).

## Desk since last intake (cycle 1795643529xxx + prior cycle)
- Promoted (QA): XOM-trend-fast10-slow30, IWM-mean_reversion-entry1-5-period10, GLD-momentum-lookback30-threshold0-02, AAPL-trend-fast10-slow20.
- Demoted: CL-mean_reversion-entry1-period10 - promotion refused, 9 out-of-sample trades below the 10 floor.
- Decisions: 6 skips, no fill today - "no entry signal" XOM, IWM, XMRUSD; "already at target" GLD (both), AAPL.
- Refusals [] (count 0).

## Candidate rules
40 candidates measured; 6 pass all five criteria.
- GLD-momentum-lookback30-threshold0: sharpe 1.449 on 96 trades, OOS sharpe 1.302 on 25 OOS trades, maxDD 13.87%.
- IWM-mean_reversion-entry1-5-period10: sharpe 1.525 on 70 trades, OOS sharpe 0.807.
Ready for independent validation: none pending - all six passers are promoted (four this cycle); near-miss CL candidate fails on 9 OOS trades.

Verdict: FINDINGS - coverage 26 of 29 tradable (NVDA, CL, GC), no spread/quote data to judge market-making liquidity; risk headroom wide (gross 30.1% of NAV).

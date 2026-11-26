# Standing Portfolio Patrol — 2026-11-26 03:53 UTC

Paper/simulated only — live trading OFF, real capital OFF, external publishing OFF. Source: state/business-snapshot.json, state/business-market.json, state/strategies.json (2026-11-26T03:53:45Z).

## 1. CAPITAL

| Item | Value | Limit | Headroom |
|---|---|---|---|
| NAV (start 1,000,000) | 933,129.87 IDR | — | — |
| Cash | 933,411.28 IDR | — | — |
| Gross | 284,509.04 IDR (30.49%) | 100% NAV | 648,620.83 IDR (69.51 pp) |
| Leverage | 0.3049x | 2x | 1.6951x |
| Realised P&L / fees | -63,738.22 / 6,919.48 IDR | — | — |
| Drawdown | 6.69% | 25% | 18.31 pp |
| Instrument | AAPL 15.23%, GLD 15.26% | 20% NAV | 44,512.15 / 44,230.74 IDR (4.77 / 4.74 pp) |
| Day loss | +0.54% (desk engine) | 5% | 4.46 pp; unverified, no account-level field |
| Open positions | 2 | 6 | 4 free |
| Trades today | 0 | 20 | 20 free |
| One order | none | 20% NAV | 186,625.97 IDR |

Desk 03:53:45Z: 5 decisions, all skipped — GLD-momentum-lookback30-threshold0, -02 and AAPL-trend-fast10-slow20 at target; IWM-mean_reversion-entry1-5-period10 and XMRUSD-mean_reversion-entry2-period30 no signal. 0 orders, 0 risk-engine refusals, kill switch off; the desk run promoted and demoted nothing (the scheduled run 44 s earlier had demoted XOM-trend-fast10-slow30 at 03:53:01.064Z). Registry: 5 promoted, 12 in research (the tick sheet said 11; the file has 17 records and wins). Six validations refused at 03:53:45.4xxZ, including XOM-trend-fast10-slow30 (out-of-sample sharpe 0.31 < 0.5).

## 2. EXPOSURE

- AAPL buy 0.021791 units, entry 6,463,575.25, mark 6,521,692.78: 142,113.82 IDR (15.23% of NAV), unrealised +1,266.44
- GLD sell 0.023710 units, entry 6,112,093.76, mark 6,005,760.45: 142,395.23 IDR (15.26% of NAV), unrealised +2,521.14

By family: US Equities 142,113.82 IDR (15.23%); US ETFs 142,395.23 IDR (15.26%); indices, FX, crypto spot, Monero, futures 0.00 IDR each. Idle gross capacity 648,620.83 IDR (69.51% of the book cap). NVDA, CL, GC untradable; gaps list empty.

## 3. ONE RISK

**GLD short against the 20% instrument cap**: 15.26% of NAV (142,395.23 IDR) against 186,625.97 IDR, so 44,230.74 IDR / 4.74 pp free, the tightest verifiable margin in the book; no hard limit is close. Narrowest number in the system: the promoted XMRUSD-mean_reversion-entry2-period30 drawdown, 23.58% against the same 25% ceiling (1.42 pp), re-measured this cycle on 724 bars; no position, so not book risk yet.

## 4. ONE OPPORTUNITY

**The idle 648,620.83 IDR of gross capacity**: 69.51% of the book cap, 933,411.28 IDR cash, 4 slots and 20 trades unused. Two promoted strategies could fill it and neither has a signal: IWM-mean_reversion-entry1-5-period10 (sharpe 1.52, held-out 0.81, 22 held-out trades, drawdown 4.37%) and XMRUSD-mean_reversion-entry2-period30 (sharpe 1.07, held-out 1.43, 29 held-out trades, drawdown 23.58%).

## 5. ONE ACTION

**Measure the registry's status churn next cycle: record the promoted set at sweep start and at sweep end and count the flips.** The ledger promoted XOM-trend-fast10-slow30 at 03:42:09.705Z ("measured ... clears all five office criteria; 13 out-of-sample trades" — the re-validation stamp it carries every ten minutes) and demoted it eleven minutes later at 03:53:01.064Z, the refusal written 3 ms earlier at 03:53:01.061Z: "promotion refused: out-of-sample sharpe 0.31 is below 0.5". One re-measurement moved the rule across the floor, and the desk demoted it rather than let it open risk. IWM, GLD-02 and AAPL were re-promoted in the same minute, and an earlier IWM status flip produced the 135,833.29 IDR orphan exit ord_mwq1q9c9009 (2026-11-21 06:47:50Z, reason "orphan exit: strategy IWM-mean_reversion-entry1-5-period10 is not promoted"). Observation and measurement only: no order is placed or recommended by this patrol.

## 6. VERDICT

Every hard limit holds with nothing close: two offset positions, 30.49% gross, 0.3049x leverage, 6.69% drawdown, 648,620.83 IDR idle, no trades today. Tightest margin is GLD's 4.74 pp on the instrument cap; narrowest anywhere is the XMRUSD strategy's 23.58% drawdown against 25%.

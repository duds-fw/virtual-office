# Standing Compliance Patrol — 2026-11-16 04:23

**Scope.** Simulated book from `state/business-snapshot.json`. Capital 1,000,000 IDR; NAV 938,368.55; cash 655,926.73; gross 282,441.81; leverage 0.30x; drawdown 6.16%; realised P&L −57,186.75. Open positions: 2 (AAPL long 141,644.29; XOM long 140,797.52). History: 21 orders and 21 fills, all `filled`, none refused; 0 trades today (last order 2026-11-14). 13 strategies, 4 promoted.

| Rule | Ceiling | Measured | Result |
|---|---|---|---|
| One instrument | ≤ 20% NAV | AAPL 15.09%, XOM 15.01% (max 15%) | PASS |
| Whole book | ≤ 100% NAV | 30.1% now; peak 74.96% | PASS |
| Leverage | ≤ 2x | 0.30x now; peak 0.75x | PASS |
| Drawdown | ≤ 25% | 6.16% | PASS |
| Daily loss | ≤ 5% | worst −4.85% (2026-11-06) | ATTENTION |
| Open positions | ≤ 6 | 2 now; peak 5 | PASS |
| Trades per day | ≤ 20 | 0 today; peak 4 orders/day | PASS |
| Single order | ≤ 20% NAV | largest ≈15.8% of NAV | PASS |
| Promoted-strategy backing | all open positions | AAPL→AAPL-trend-fast10-slow20, XOM→XOM-trend-fast30-slow40 (both promoted) | PASS |
| No live/real-money use | none | simulated IDR book, internal matches, kill switch present, no venue/credential field | PASS |

**Notable.** Two orphan exits on 2026-11-13 (GLD 141,400.98; NVDA 135,009.24) followed desk demotions for failed out-of-sample Sharpe; XLE-trend-fast10-slow20 and XOM-trend-fast10-slow30 were demoted too. All 21 risk approvals carry empty warnings. Hygiene only: fills label currency `USD` in an IDR book, and `promotions`/`demotions` arrays are empty though strategy records carry the events.

**Verdict: CLEAR.** It would flip to EXCEPTIONS FOUND if any instrument exceeded 20% of NAV, gross 100%, leverage 2x, drawdown 25%, a session lost 5%, open positions 6, daily trades 20, one order 20% of NAV, an open position lost its promoted backing, or a live/real-money connection appeared.

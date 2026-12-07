# Portfolio construction and strategy review — 2026-12-07

Task: task_4w7zjc (Portfolio construction and strategy review). Sources: `business-snapshot.json` (strategies, book, desk decisions), `business-candidates.json` (measured shortlist), `business-config.js` (limits), `business-market.json` (integrity).

## What is running and why

Four strategies are promoted and on the registry; one position is actually on the book:

| Symbol | Strategy | Market | Side | Weight % of NAV | Status |
|---|---|---|---|---|---|
| GLD | GLD-momentum-lookback30-threshold0 | etfs | sell (short) | 15.30% | Running — only open position; promoted, re-measured, cleared all five criteria |
| IWM | IWM-mean_reversion-entry1-5-period10 | etfs | flat | 0% | Promoted, no entry signal today |
| AAPL | AAPL-trend-fast10-slow20 | equities | flat | 0% | Promoted, no entry signal today |
| XMRUSD | XMRUSD-mean_reversion-entry2-period30 | xmr | flat | 0% | Promoted (re-promoted via compliance after demotion); no entry signal today |

**Book state (snapshot date 2026-12-07):**
- NAV: 910,028.72 IDR (peak 1,000,000; drawdown 9.00%)
- Cash: 1,049,229.42 IDR
- Gross exposure: 139,200.70 IDR (15.30% of NAV)
- Leverage: 0.15x (limit 2.0x)
- Open positions: 1 / 6
- Trades today: 0 / 20
- Realized PnL: -80,532.42 IDR; fees 9,438.86 IDR

**Promoted strategy scorecard (from `business-candidates.json`):**

| Strategy | Sharpe | Sortino | Return | Max DD | Trades (OOS) | OOS Sharpe | Status |
|---|---|---|---|---|---|---|---|
| GLD-momentum-lookback30-threshold0 | 1.227 | 1.567 | 0.441 | 13.9% | 101 (30) | 0.735 | Promoted |
| IWM-mean_reversion-entry1-5-period10 | 1.508 | 2.137 | 0.203 | 4.4% | 70 (21) | 0.741 | Promoted |
| AAPL-trend-fast10-slow20 | 1.026 | 1.138 | 0.237 | 12.4% | 41 (12) | 1.247 | Promoted |
| XMRUSD-mean_reversion-entry2-period30 | 1.091 | 0.756 | 1.241 | 23.6% | 84 (31) | 1.181 | Promoted |

All four clear the five promotion criteria (sharpe ≥ 1, OOS sharpe ≥ 0.5, trades ≥ 30, OOS trades ≥ 10, max drawdown ≤ 25%). XMRUSD sits 1.4 points below the 25% drawdown ceiling — the tightest of the four.

## What the book should hold next

Hold the single GLD short at ~15.30% of NAV. It is the only position with a live signal and sits at 76.5% of the 20% per-instrument cap, leaving 4.70 points of headroom. No other promoted strategy fired an entry signal today, so no new position should be opened this week. Cash of ~1.05M IDR (115% of NAV) is available for the next promoted-signal entry; gross exposure at 15.30% leaves 84.70 points of headroom against the 100% cap and leverage at 0.15x against a 2.0x ceiling. No rebalancing or sizing change is required.

## What should be retired and why

Nothing is retired this week. The four promoted strategies all still clear the five promotion criteria on the latest re-measurement, and none has lost its backing instrument (GLD, IWM, AAPL and XMRUSD are all tradable with current data). Retirement is reserved for a rule that no longer holds or a risk that no longer fits, not for a quiet week.

Two candidates that should stay out of the book:

- **GLD-momentum-lookback30-threshold0-02** (research): demoted by quality assurance because its out-of-sample Sharpe measured 0.36 against a 0.5 floor. Do not re-promote without a fresh measurement that clears.
- **CL-mean_reversion-entry1-period10** (research, futures): passes four of five criteria but only has 9 out-of-sample trades against a floor of 10. One more OOS trade would clear it; until then it stays research. No retirement verdict is filed because the rule still measures well.

No retirement verdict JSON is written this week.

## What the office should research next week

1. **CL mean reversion (futures)** — closest to promotion; needs 10 OOS trades (has 9). Re-measure on the next bar window; if it clears, hand a validation verdict and promote.
2. **XMRUSD drawdown proximity** — at 23.6% against a 25% ceiling, a re-measurement that lifts it over would demote it and force an orphan exit of any XMRUSD position. Re-measure before promoting new risk on it.
3. **Candidate sweep refresh** — 17 research strategies, last evaluated on the 2026-12-04 bar window. Re-run the menu on refreshed bars and re-check the four promoted rules; promotion is not permanent and out-of-sample Sharpe drift can reassert (as seen with XLE and NVDA).
4. **Data integrity** — all equity/ETF/GLD series last bar 2026-12-04 (3 days old, within the 5-day staleness limit); XMRUSD last bar 2026-12-06. Keep the daily patrol running; a stale feed is the single blocker that would stop new risk even with a valid signal.
5. **Turnover** — IWM carries ~114% turnover and XMRUSD ~137%; both are within limits but worth monitoring for cost drag against the 20 bps one-way cost assumption.

## Checks run

Deliverable only (no desk, risk or strategy code touched). Limits cross-checked against `business-config.js` RISK (max position 20%, max gross 100%, max leverage 2.0x, max drawdown 25%, max daily loss 5%, max open positions 6, max daily trades 20, min notional 5,000 IDR, max order 20%) and the snapshot's measured book. No strategy retired; no verdict file written.
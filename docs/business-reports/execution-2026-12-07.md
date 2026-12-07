# Execution Report — 2026-12-07

**Snapshot:** `/home/stocks/state/business-snapshot.json` (date 2026-12-07, NAV 910,028.72 IDR).
**Config:** `/home/stocks/virtual-office/business-config.js` (limits: max position 20% NAV, max order 20% NAV, max gross 100% NAV, max leverage 2.0x, max open positions 6, max daily trades 20, min notional 5,000 IDR).

## Book at a glance

- Capital: 1,000,000 IDR (simulated; no live trading).
- NAV: 910,028.72 IDR; cash 1,049,229.42; gross 139,200.70 (15.30% of NAV); leverage 0.15x.
- Open positions: 1 — GLD short (139,200.70 IDR, 15.30% NAV).
- Realized PnL: -80,532.42 IDR; fees paid 9,438.86 IDR; drawdown 9.00% (limit 25%).
- Promoted strategies (4): `GLD-momentum-lookback30-threshold0`, `IWM-mean_reversion-entry1-5-period10`, `AAPL-trend-fast10-slow20`, `XMRUSD-mean_reversion-entry2-period30`.
- Trades today: 0 / 20. Desk decisions: all four promoted strategies skipped (GLD already at target; IWM, AAPL, XMRUSD no entry signal). No risk-engine refusals recorded (`refusalCount: 0`).

## Trades placed (30 filled orders, cumulative ledger)

All sizes are order notional as % of NAV at approval. Every order is within the 20% per-order and 20% per-position ceilings, min notional 5,000 IDR; peak gross at approval 30.3%, peak open positions 5, peak daily trades 3. Ten orders carried a promoted strategy on record; the remainder are reduce-only orphan exits (strategy demoted after placement) or orders whose backing strategy was not on record at placement.

| # | Instrument | Side | Size %NAV | Promoted strategy behind it | Reason (order reason) |
|---|-----------|------|-----------|----------------------------|-----------------------|
| 1 | XMRUSD | sell | 13.47% | none — orphan exit (reduce-only) | orphan exit: strategy "XMRUSD-mean_reversion-entry2-period30" is not promoted |
| 2 | XMRUSD | buy | 15.01% | XMRUSD-mean_reversion-entry2-period30 | XMRUSD-mean_reversion-entry2-period30: target weight 1.00 |
| 3 | AAPL | sell | 14.96% | AAPL-trend-fast10-slow20 | AAPL-trend-fast10-slow20: target weight changed sign |
| 4 | GLD | sell | 15.00% | GLD-momentum-lookback30-threshold0 | GLD-momentum-lookback30-threshold0: target weight -1.00 |
| 5 | GLD | buy | 15.63% | GLD-momentum-lookback30-threshold0 | GLD-momentum-lookback30-threshold0: target weight changed sign |
| 6 | GLD | sell | 15.00% | GLD-momentum-lookback30-threshold0 | GLD-momentum-lookback30-threshold0: target weight -1.00 |
| 7 | GLD | buy | 15.65% | GLD-momentum-lookback30-threshold0 | GLD-momentum-lookback30-threshold0: target weight changed sign |
| 8 | XMRUSD | sell | 15.75% | XMRUSD-mean_reversion-entry2-period30 | XMRUSD-mean_reversion-entry2-period30: target weight changed sign |
| 9 | XMRUSD | buy | 15.00% | XMRUSD-mean_reversion-entry2-period30 | XMRUSD-mean_reversion-entry2-period30: target weight 1.00 |
| 10 | GLD | sell | 0.55% | GLD-momentum-lookback30-threshold0 | GLD-momentum-lookback30-threshold0: target weight -1.00 |
| 11 | IWM | sell | 14.60% | none — orphan exit (reduce-only) | orphan exit: strategy "IWM-mean_reversion-entry1-5-period10" is not promoted |
| 12 | IWM | buy | 15.00% | none — no promoted strategy on record | IWM-mean_reversion-entry1-5-period10: target weight 1.00 |
| 13 | GLD | sell | 15.00% | none — no promoted strategy on record | GLD-momentum-lookback30-threshold0: target weight -1.00 |
| 14 | IWM | sell | 15.04% | IWM-mean_reversion-entry1-5-period10 | IWM-mean_reversion-entry1-5-period10: target weight changed sign |
| 15 | IWM | buy | 15.00% | none — no promoted strategy on record | IWM-mean_reversion-entry1-5-period10: target weight 1.00 |
| 16 | XOM | sell | 14.76% | none — orphan exit (reduce-only) | orphan exit: strategy "XOM-trend-fast30-slow40" is not promoted |
| 17 | XOM | buy | 15.00% | none — no promoted strategy on record | XOM-trend-fast30-slow40: target weight 1.00 |
| 18 | GLD | buy | 15.07% | none — orphan exit (reduce-only) | orphan exit: strategy "GLD-momentum-lookback30-threshold0" is not promoted |
| 19 | NVDA | sell | 14.39% | none — orphan exit (reduce-only) | orphan exit: strategy "NVDA-mean_reversion-entry1-period20" is not promoted |
| 20 | AAPL | buy | 15.00% | none — no promoted strategy on record | AAPL-trend-fast10-slow20: target weight 1.00 |
| 21 | AAPL | sell | 15.70% | none — no promoted strategy on record | AAPL-trend-fast10-slow20: target weight changed sign |
| 22 | XOM | sell | 14.63% | none — no promoted strategy on record | XOM-trend-fast15-slow20: target weight changed sign |
| 23 | AAPL | buy | 15.00% | none — no promoted strategy on record | AAPL-trend-fast10-slow20: target weight 1.00 |
| 24 | IWM | sell | 15.06% | none — no promoted strategy on record | IWM-mean_reversion-entry1-5-period10: target weight changed sign |
| 25 | XLE | sell | 14.78% | none — no promoted strategy on record | XLE-trend-fast10-slow20: target weight changed sign |
| 26 | IWM | buy | 15.00% | none — no promoted strategy on record | IWM-mean_reversion-entry1-5-period10: target weight 1.00 |
| 27 | NVDA | buy | 0.83% | none — no promoted strategy on record | NVDA-mean_reversion-entry1-period20: target weight 1.00 |
| 28 | GLD | sell | 15.00% | none — no promoted strategy on record | GLD-momentum-lookback30-threshold0: target weight -1.00 |
| 29 | GLD | buy | 15.82% | none — no promoted strategy on record | GLD-momentum-lookback30-threshold0: target weight changed sign |
| 30 | XLE | buy | 0.83% | none — no promoted strategy on record | XLE-trend-fast10-slow20: target weight 1.00 |

Notes: "none — orphan exit" orders are reduce-only exits of positions whose backing strategy was demoted/retired; the risk engine permits them because they reduce risk. "none — no promoted strategy on record" orders carry a strategy id in the reason text but no promoted strategy on record at placement; these are the only entries that do not satisfy the office's promotion acceptance criterion as recorded and are flagged for audit. The most recent fill is the XMRUSD orphan exit (order 1), triggered when XMRUSD-mean_reversion-entry2-period30 was demoted by desk re-measurement before being re-promoted via compliance.

## Week ahead (2026-12-07 → 2026-12-14)

1. **No new risk today.** All four promoted strategies skipped; the book holds cash plus one GLD short. Expect the desk to re-run signals on the next bar update.
2. **Data first.** Equity/ETF/GLD series last bar 2026-12-04 (3 days old, within the 5-day staleness limit); XMRUSD last bar 2026-12-06. A stale feed is the single blocker that would stop new risk even with a valid signal.
3. **XMRUSD drawdown proximity.** At 23.6% against a 25% ceiling, a re-measurement lifting it over would demote it and force an orphan exit of any XMRUSD position. Re-measure before opening new risk on it.
4. **Promotion pipeline.** CL mean reversion (futures) needs 10 OOS trades (has 9) — closest to promotion. AUDUSD momentum fails the Sharpe floor (0.84 vs 1.0). No new promotion expected without more bars.
5. **Audit follow-up.** 20 of 30 fills carried no promoted strategy on record at placement; the office should reconcile these against the strategy registry before the next promotion cycle.
6. **Standing cadence.** Daily digest 07:00 Asia/Jakarta, weekly report Monday 09:00, intake 06:00, standing work every 10 minutes. Simulation only — no live credentials, no real capital.

## What would change this plan

- A feed refresh that clears data integrity → desk resumes trading the four refused strategies; expect 2-4 new orders.
- A demotion of XMRUSD or IWM → reduce-only orphan exits, gross exposure falls, open positions drop to 1.
- Drawdown crossing 25% → new risk stops entirely; only exits allowed.
- A new promotion (most likely CL mean reversion once OOS trades reach 10) → one new position, up to 15% NAV.
- Owner authorizing live trading (not currently permitted) → would re-scope the whole book; out of scope for this report.
- Kill switch (`risk-kill-switch`) present → all new risk refused immediately.

*Source evidence: `/home/stocks/state/business-snapshot.json` (orders, fills, riskApproval, strategies, decisions, promotions, demotions); limits from `/home/stocks/virtual-office/business-config.js` (RISK, TRADING).*
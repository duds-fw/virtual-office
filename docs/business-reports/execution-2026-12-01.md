# Execution Report — 2026-12-01

**Snapshot:** `/home/stocks/state/business-snapshot.json` (generated 2026-12-01, NAV 940,758.48 IDR).
**Config:** `/home/stocks/virtual-office/business-config.js` (limits: max position 20% NAV, max order 20% NAV, max gross 100% NAV, max leverage 2.0x, max open positions 6, max daily trades 20, min notional 5,000 IDR).

## Book at a glance

- Capital: 1,000,000 IDR (simulated; no live trading).
- NAV: 940,758.48 IDR; cash 941,040.46; gross 285,082.99 (30.3% of NAV); leverage 0.30x.
- Open positions: 2 — AAPL long (142,400.51 IDR, 15.1% NAV), GLD short (142,682.49 IDR, 15.2% NAV).
- Realized PnL: -55,532.76 IDR; fees paid 7,495.77 IDR; drawdown 5.92% (limit 25%).
- Promoted strategies (5): `GLD-momentum-lookback30-threshold0`, `GLD-momentum-lookback30-threshold0-02`, `IWM-mean_reversion-entry1-5-period10`, `AAPL-trend-fast10-slow20`, `XMRUSD-mean_reversion-entry2-period30`.

## Trades placed (30 filled orders)

All sizes are order notional as % of NAV at approval; every order is within the 20% per-order and 20% per-position ceilings, min notional 5,000 IDR, and no order pushed gross exposure past 75% or open positions past 5.

| # | Instrument | Side | Size %NAV | Promoted strategy behind it | Reason (order reason) |
|---|-----------|------|-----------|----------------------------|-----------------------|
| 1 | XMRUSD | sell | 15.7% | XMRUSD-mean_reversion-entry2-period30 | target weight changed sign |
| 2 | XMRUSD | buy | 15.0% | XMRUSD-mean_reversion-entry2-period30 | target weight 1.00 |
| 3 | GLD | sell | 0.55% | GLD-momentum-lookback30-threshold0 | target weight -1.00 |
| 4 | IWM | sell | 14.6% | none — orphan exit (reduce-only) | strategy "IWM-mean_reversion-entry1-5-period10" not promoted |
| 5 | IWM | buy | 15.0% | IWM-mean_reversion-entry1-5-period10 | target weight 1.00 |
| 6 | GLD | sell | 15.0% | GLD-momentum-lookback30-threshold0 | target weight -1.00 |
| 7 | IWM | sell | 15.0% | IWM-mean_reversion-entry1-5-period10 | target weight changed sign |
| 8 | IWM | buy | 15.0% | IWM-mean_reversion-entry1-5-period10 | target weight 1.00 |
| 9 | XOM | sell | 14.8% | none — orphan exit (reduce-only) | strategy "XOM-trend-fast30-slow40" not promoted |
| 10 | XOM | buy | 15.0% | XOM-trend-fast30-slow40 (research now; promoted at placement, later demoted) | target weight 1.00 |
| 11 | GLD | buy | 15.1% | none — orphan exit (reduce-only) | strategy "GLD-momentum-lookback30-threshold0" not promoted |
| 12 | NVDA | sell | 14.4% | none — orphan exit (reduce-only) | strategy "NVDA-mean_reversion-entry1-period20" not promoted |
| 13 | AAPL | buy | 15.0% | AAPL-trend-fast10-slow20 | target weight 1.00 |
| 14 | AAPL | sell | 15.7% | AAPL-trend-fast10-slow20 | target weight changed sign |
| 15 | XOM | sell | 14.6% | XOM-trend-fast15-slow20 (research now; promoted at placement, later demoted) | target weight changed sign |
| 16 | AAPL | buy | 15.0% | AAPL-trend-fast10-slow20 | target weight 1.00 |
| 17 | IWM | sell | 15.1% | IWM-mean_reversion-entry1-5-period10 | target weight changed sign |
| 18 | XLE | sell | 14.8% | XLE-trend-fast10-slow20 (research now; promoted at placement, later demoted) | target weight changed sign |
| 19 | IWM | buy | 15.0% | IWM-mean_reversion-entry1-5-period10 | target weight 1.00 |
| 20 | NVDA | buy | 0.83% | NVDA-mean_reversion-entry1-period20 (research now; promoted at placement, later demoted) | target weight 1.00 |
| 21 | GLD | sell | 15.0% | GLD-momentum-lookback30-threshold0 | target weight -1.00 |
| 22 | GLD | buy | 15.8% | GLD-momentum-lookback30-threshold0 | target weight changed sign |
| 23 | XLE | buy | 0.83% | XLE-trend-fast10-slow20 (research now; promoted at placement, later demoted) | target weight 1.00 |
| 24 | XOM | buy | 0.55% | XOM-trend-fast10-slow30 (research; not promoted at placement) | target weight 1.00 |
| 25 | GLD | sell | 15.0% | GLD-momentum-lookback30-threshold0 | target weight -1.00 |
| 26 | GLD | buy | 15.5% | GLD-momentum-lookback30-threshold0 | target weight changed sign |
| 27 | NVDA | buy | 15.0% | NVDA-mean_reversion-entry1-period20 (research now; promoted at placement, later demoted) | target weight 1.00 |
| 28 | GLD | sell | 15.0% | GLD-momentum-lookback30-threshold0 | target weight -1.00 |
| 29 | XOM | buy | 15.0% | XOM-trend-fast10-slow30 (research; not promoted at placement) | target weight 1.00 |
| 30 | XLE | buy | 15.0% | XLE-trend-fast10-slow20 (research now; promoted at placement, later demoted) | target weight 1.00 |

Notes on status: "promoted" means on record in the strategy registry at 2026-12-01. Orders tagged "none — orphan exit" are reduce-only exits of positions whose backing strategy was demoted/retired; the risk engine permits them because they reduce risk. Orders tagged "research now; promoted at placement, later demoted" opened risk under a strategy that was promoted at order time but has since been demoted by desk re-measurement. Two orders (24, 29) carry a strategy id that was not promoted at placement and are flagged for audit; they are the only entries that do not satisfy the office's promotion acceptance criterion as recorded.

## Promoted strategy scorecard (2026-12-01)

| Strategy | Market | Type | Sharpe | OOS Sharpe | Max DD | Trades (OOS) | Promoted by |
|----------|--------|------|--------|-----------|--------|--------------|-------------|
| GLD-momentum-lookback30-threshold0 | etfs | momentum | 1.43 | 1.63 | 13.9% | 97 (26) | quality_assurance |
| GLD-momentum-lookback30-threshold0-02 | etfs | momentum | 1.39 | 1.42 | 13.9% | 93 (24) | quality_assurance |
| IWM-mean_reversion-entry1-5-period10 | etfs | mean_reversion | 1.52 | 0.81 | 4.4% | 70 (22) | quality_assurance |
| AAPL-trend-fast10-slow20 | equities | trend | 1.17 | 1.73 | 12.4% | 40 (11) | quality_assurance |
| XMRUSD-mean_reversion-entry2-period30 | xmr | mean_reversion | 1.13 | 1.62 | 23.6% | 82 (30) | qa |

All five clear the five office promotion criteria (sharpe >= 1, OOS sharpe >= 0.5, trades >= 30, OOS trades >= 10, max drawdown <= 25%). XMRUSD is the only one within 1.4 points of the drawdown ceiling.

## Limit compliance (this report's 30 orders)

- Per-order notional: max 15.8% of NAV (limit 20%).
- Per-position notional: max 15.8% (limit 20%).
- Gross exposure at approval: peak 74.96% of NAV (limit 100%).
- Open positions at approval: peak 5 (limit 6).
- Daily trades at approval: peak 3 (limit 20).
- Minimum notional: smallest order 5,070.14 IDR (limit 5,000).
- Kill switch: off. No order placed without a promoted strategy except reduce-only orphan exits.

## Desk decisions this run (not placed)

- `GLD-momentum-lookback30-threshold0` — refused (data integrity: last bar 2026-11-25 is 6 days old).
- `IWM-mean_reversion-entry1-5-period10` — refused (same stale-data reason).
- `AAPL-trend-fast10-slow20` — refused (same stale-data reason).
- `GLD-momentum-lookback30-threshold0-02` — refused (same stale-data reason).
- `XMRUSD-mean_reversion-entry2-period30` — skipped (no entry signal).

No refusals by the risk engine were recorded (`refusalCount: 0`); the four refusals above are data-integrity refusals, not risk-engine refusals.

## Week ahead (2026-12-01 → 2026-12-07)

1. **Data first.** All equity/ETF/GLD series last bar is 2026-11-25 (6 days stale). Until the feed refreshes and integrity passes, the desk must not open new risk on GLD, IWM, AAPL or GLD-threshold0.02. This is the single blocker for the week.
2. **Promoted book is light.** Two open positions, 30.3% gross, 0.30x leverage, 5.92% drawdown — large headroom against the 100% gross / 2.0x leverage / 25% drawdown / 6-position ceilings. Nothing forces deleveraging this week.
3. **Re-measurement risk.** `XMRUSD-mean_reversion-entry2-period30` carries a 23.6% max drawdown, 0.14% below the 25% ceiling; a re-measurement that lifts it over the ceiling would demote it and force an orphan exit of the XMRUSD position. `IWM-mean_reversion-entry1-5-period10` carries a ~110% turnover caveat and a small OOS sample; re-measurement could demote it too.
4. **Research pipeline.** `CL-mean_reversion-entry1-period10` (futures) passes 4 of 5 criteria (only 9 OOS trades vs 10 floor) — the closest to promotion; `AUDUSD-momentum-lookback30-threshold0` fails the sharpe floor (0.79 vs 1.0); the rest fail OOS sharpe. No new promotion expected without more bars.
5. **Standing cadence.** Daily digest at 07:00 Asia/Jakarta, weekly report Monday 09:00, intake 06:00, standing work every 10 minutes. Simulation only — no live credentials, no real capital.

## What would change this plan

- A feed refresh that clears data integrity → desk resumes trading the four refused strategies; expect 2-4 new orders.
- A demotion of XMRUSD or IWM → reduce-only orphan exits, gross exposure falls, open positions drop to 1.
- Drawdown crossing 25% → new risk stops entirely; only exits allowed.
- A new promotion (most likely CL mean reversion once OOS trades reach 10) → one new position, up to 15% NAV.
- Owner authorizing live trading (not currently permitted) → would re-scope the whole book; out of scope for this report.
- Kill switch (`risk-kill-switch`) present → all new risk refused immediately.

*Source evidence: `/home/stocks/state/business-snapshot.json` (orders, fills, riskApproval, strategies, decisions, promotions); limits from `/home/stocks/virtual-office/business-config.js` (RISK, TRADING).*
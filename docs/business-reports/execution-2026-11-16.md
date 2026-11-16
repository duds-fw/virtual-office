# Execution review for the week — 2026-11-16

Source: `/home/stocks/state/business-snapshot.json` (orders, fills, strategies,
desk decisions), limits from `business-config.js` / the risk state. Context:
`weekly-2026-11-16.md`, `reconciliation-2026-11-16.md`.

## The book at review time

NAV 938,368.55 IDR · cash 655,926.73 (69.90%) · gross 282,441.81 (30.10%) ·
leverage 0.301x · realised P&L −57,186.75 IDR · fees paid 5,241.61 IDR ·
drawdown 6.16% · 2 open positions · 0 trades today · kill switch off.

## Trades placed this week (2026-11-10 → 2026-11-16)

| Date | Instrument | Side | Size (% NAV) | Promoted strategy | Reason |
|---|---|---|---|---|---|
| 11-11 | XOM | sell | 14.63% | XOM-trend-fast15-slow20 (since demoted) | target weight changed sign |
| 11-12 | AAPL | sell | 15.70% | AAPL-trend-fast10-slow20 (promoted) | target weight changed sign |
| 11-12 | AAPL | buy | 15.00% | AAPL-trend-fast10-slow20 (promoted) | target weight 1.00 |
| 11-13 | GLD | buy (orphan exit) | 15.07% | GLD-momentum-lookback30-threshold0 (not promoted) | strategy no longer promoted |
| 11-13 | NVDA | sell (orphan exit) | 14.39% | NVDA-mean_reversion-entry1-period20 (not promoted) | strategy no longer promoted |
| 11-14 | XOM | buy | 15.00% | XOM-trend-fast30-slow40 (promoted) | target weight 1.00 |
| 11-15 / 11-16 | — | — | 0 trades | — | weekend, then no entry signal |

Five fills this week; every one was sized between 14.39% and 15.70% of NAV —
inside the 20% per-order limit — and every one carried a strategy reason. The
two orphan exits on 11-13 are risk-reducing forced closes after demotion, exactly
the path the office expects. Largest order on record: 15.82% of NAV (11-05).

## Refused orders

**None.** All 21 orders in the window filled; the risk engine refused nothing.
Today's desk decisions were skips, not refusals: IWM and JPM "no entry signal",
AAPL and XOM "already at target".

## Cost and result

Realised P&L on the book is −57,186.75 IDR with 5,241.61 IDR of fees paid
(lifetime of the simulated book, not this week alone). Fill records carry no
per-order fee field; fees are reported at account level. Unrealised on the two
open positions: AAPL +796.91 IDR, XOM 0.00 IDR.

## Week ahead

- **Hold** AAPL (15.09% NAV) and XOM (15.00% NAV) — both promoted strategies are
  at target; the desk correctly skips.
- **Watch for entry** IWM-mean_reversion-entry1-5-period10 and
  JPM-mean_reversion-entry1-5-period10 — both promoted, both currently "no
  signal". An entry would be sized at ~15% of NAV from the target weight, taking
  gross to ~45%, still far inside the 100% book limit and 6-position cap.
- **Stay inside limits**: no order above 20% NAV, no more than 6 positions, day
  loss under 5%, drawdown 6.16% against 25%.
- **What would change the plan**: a demotion of either held strategy (forces an
  orphan exit), a fast/slow crossover flipping a target weight to zero (closes
  the position), an entry signal on IWM/JPM (adds a position), or any
  data-integrity gap in `business-market.json` (currently none — market gaps: none).

No limit is recommended for change; all limits above are enforced in code by
`risk-engine.js`.

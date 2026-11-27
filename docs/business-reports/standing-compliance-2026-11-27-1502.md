# Standing compliance — 2026-11-27 15:02

Source: `state/business-snapshot.json`, generatedAt 1795762930036.

**Events.** No order rejections: every recorded order is `filled`, latest createdAt 1795487567779 — none today. Top-level `refusals` is empty (`refusalCount` 0); `killSwitch` false. Six strategy validation refusals at 2026-11-27T07:02:09Z, reasons verbatim: XLE-trend-fast10-slow20 "out-of-sample sharpe -1.14 is below 0.5"; XOM-trend-fast10-slow30 "out-of-sample sharpe 0.31 is below 0.5"; XOM-trend-fast15-slow20 "out-of-sample sharpe -0.36 is below 0.5"; XOM-trend-fast10-slow40 "out-of-sample sharpe 0.02 is below 0.5", "24 trades is below 30"; JPM-mean_reversion-entry1-5-period10 "sharpe 0.55 is below 1"; CL-mean_reversion-entry1-period10 "9 out-of-sample trades is below 10". Five decisions `skipped`: "already at target" (3), "no entry signal" (2).

**Hard limits.** Largest position GLD 142,806.71 IDR ≈15.3% of NAV 933,129.06 (limit 20%); gross 285,331.19 IDR ≈30.6% NAV (100%); leverage 0.3057789149199403 (2×); drawdown 0.0668709444010664 (25%); openPositions 2 (6); highest recorded orderPctOfNav 0.1501351216094485 (20%). None breached. Daily loss 5%: no same-day loss figure exists in the snapshot — unverified; the last recorded dailyChangePct -0.000003869702596246478 belongs to the 2026-11-24 order.

**Trades today.** `risk.tradesToday` 0 against cap 20.

**Live trading / capital.** The file shows capital 1,000,000 IDR, NAV, cash, orders and fills in IDR (fills tagged "USD" with `priceIdr`), and one strategy note citing "paper_only". It contains no broker or external-execution evidence: it supports a simulated book, not proof of live trading or deployment of real capital.

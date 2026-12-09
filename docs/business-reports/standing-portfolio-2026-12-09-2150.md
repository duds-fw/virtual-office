# Standing Portfolio Patrol — 2026-12-09 21:50 UTC

Source: `/home/stocks/state/business-snapshot.json`, `/home/stocks/state/business-market.json`.

**Capital:** NAV 910,745.92 IDR (of 1,000,000 simulated) | cash 912,303.23 | gross 274,863.08 (30.2% of NAV) | net -1,557.31 | realized PnL -80,532.42 | fees 9,712.17 | drawdown 8.93% (limit 25%) | leverage 0.303x (limit 2x) | open 2/6 | trades today 0/20 | kill switch off.

**Positions:** GLD short (sell) and AAPL long (buy); per-position mark/qty/unrealized fields null in snapshot (exposure carried at account level).

**One risk:** Concentration/visibility risk — two positions but per-position marks are blank, so live PnL attribution is opaque; GLD short sits against a gold tape that can gap, while drawdown is already 8.9%.

**One opportunity:** AAPL-trend-fast10-slow20 remains the top passing candidate (OOS Sharpe 1.39, DD 12.4%) and aligns with the existing AAPL long; XMRUSD momentum (+9.46% 1d) is the standout mover but mean-reversion candidate carries 23.6% DD (near limit).

**One action:** Keep book as-is (no new risk); require next desk/snapshot to populate per-position mark/qty/PNL for GLD and AAPL before adding exposure. No order.

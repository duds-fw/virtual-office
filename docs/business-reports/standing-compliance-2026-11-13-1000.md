Standing compliance 2026-11-13 10:00 — CLEAR; no orders or refusals worth noting

Compliance patrol of /home/stocks/state/business-snapshot.json against risk-engine.js hard limits:

RULE RESULTS:
- one instrument 20% of NAV: CLEAR — AAPL position at 15.05% of NAV; no single instrument exceeds 20%
- whole book 100% of NAV: CLEAR — gross exposure 15.05% of NAV
- leverage 2x: CLEAR — current leverage 15.05%
- drawdown 25%: CLEAR — drawdownPct 6.18% < 25%
- a day may not lose 5%: CLEAR — max observed dailyChangePct ~4.85% < 5%
- at most 6 open positions: CLEAR — 1 open position
- 20 trades a day: CLEAR — tradesToday: 2 < 20
- one order 20% of NAV: CLEAR — max orderPctOfNav ~15.01% < 20%

SPECIFIC ORPHAN ORDERS FOUND (2):
1. ord_mwe95qfj003 (GLD buy) — reason: "orphan exit: strategy \"GLD-momentum-lookback30-threshold0\" is not promoted"
2. ord_mwe95qen001 (NVDA sell) — reason: "orphan exit: strategy \"NVDA-mean_reversion-entry1-period20\" is not promoted"

These two orders reference strategies that are not promoted (GLD strategy demoted due to OOS sharpe 0.31 < 0.5; NVDA strategy demoted due to sharpe 0.57 < 1 and OOS sharpe -0.63 < 0.5). All other orders reference promoted or research-status strategies with valid thesis paths.

No other rule violations detected. Daily trade count (2) well within 20/trade limit. Gross exposure (15.05% of NAV) well within 100% limit. Per-instrument exposure concentrated in AAPL at 15.05%, safely under 20% threshold.
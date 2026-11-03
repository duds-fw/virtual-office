# Standing Thesis — 2026-11-03 20:31

Strongest candidate: XOM trend (fast=10, slow=40)
ID: `XOM-trend-fast10-slow40` (equities / NASDAQ / USD)

Validation (passes all 5 checks: sharpe, OOS sharpe, trades, OOS trades, drawdown):

- In-sample Sharpe: 1.776 (Sortino 2.174)
- Total return: 50.0% over 290 bars (2025-09-09 to 2026-11-02)
- Max drawdown: 17.2%
- Trades: 36 (hit rate 77.8%, PF 9.50)
- **Measured OOS Sharpe: 1.9198** (11 trades, +12.4%, 6.5% max DD)

Limitation: out-of-sample estimate rests on only 11 trades over one
~13-month window in a single energy equity; no pre-2025 or cross-asset
validation. High profit factor / hit rate may reflect a regime-specific
trend rather than a general edge; expect overfit risk and degradation
outside 2025-2026 XOM conditions.

Standing recommendation: proceed only in paper size; demand >=30 OOS
trades and a second symbol/period before allocating real capital.

# Standing Portfolio Patrol — 2026-11-26 02:52

## Capital

Starting capital 1,000,000 IDR. NAV 933,396 IDR (-6.66% drawdown, well inside the 25% limit). Cash 933,411 IDR. Gross exposure 281,307 IDR (30.1% of NAV). Net exposure -15 IDR (near flat). Realized PnL -63,738 IDR; fees paid 6,919 IDR. Leverage 0.30x against a 2.0x ceiling. Two open positions, zero trades today, kill switch off.

## Exposure

- AAPL (equities, long): 0.0218 units, 140,646 IDR, unrealized -201 IDR.
- GLD (etfs, short): 0.0237 units, 140,661 IDR, unrealized +4,255 IDR.

Each position sits at ~15% of NAV, within the 20% per-position cap. Combined gross is ~30% of NAV, leaving ample headroom under the 100% gross / 2.0x leverage limits. The short GLD leg is the only position carrying unrealized profit; AAPL is marginally underwater.

## Risk

NVDA is flagged non-tradable in the market snapshot: a 31.5% single-session move on 2026-11-23 exceeds the stocks asset-class limit. The NVDA mean-reversion strategy was already demoted on re-measurement (in-sample Sharpe 0.57, OOS Sharpe -0.63). Separately, CL futures data is unusable — 30.7% of expected sessions missing — and the desk refused a CL entry on data-integrity grounds. The standing risk is that a promoted or candidate strategy could still reference these instruments and misfire. Mitigation in place: CL entry refused; NVDA strategy demoted. No capital is currently exposed to either.

## Opportunity

Seven strategies are promoted and validated: XOM 10/30 trend, IWM 10-bar mean reversion 1.5σ, GLD 30-bar momentum (and its +2% threshold variant), AAPL 10/20 trend, CL mean reversion (entry 1, period 10), and XMRUSD mean reversion (entry 2, period 30). AAPL trend shows the strongest out-of-sample profile (OOS Sharpe 1.67, drawdown 4.9%) and is already in the book. GLD momentum is the portfolio's best total-return candidate (total return +53.9% over 302 bars) with a held-out Sharpe of 1.30. Today both AAPL and GLD positions were held at target — no rebalance needed.

## Action

Hold both positions; no orders today (tradesToday 0). Watch NVDA and CL data feeds and exclude them from new candidate screening until integrity is restored. Re-evaluate the XLE 10/20 trend candidate before any promotion — its validation passed but OOS Sharpe is -0.97, so it stays in research. Next patrol: confirm GLD short continues to track momentum and AAPL trend does not breach the 20% position cap on a price move.
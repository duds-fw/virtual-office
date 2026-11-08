# Standing Liquidity Report — 2026-11-09 01:45

**Sources:** `state/business-market.json`, `state/business-snapshot.json` (date 2026-11-09).

## Net assessment
No spread data is present in the inputs. Liquidity is ample (cash 85.3% of NAV, gross exposure 45.2%), no kill switch, drawdown 5.8% vs 25% limit. Two instruments are non-tradable and merit notice.

## Notices
- **CL (futures, alphavantage): non-tradable** — last bar 2026-11-03 (6 days old); 31.0% of expected sessions missing (reasons in market file). Energy futures liquidity stale; XOM long exposure has no fresh futures hedge leg.
- **GC (futures, alphavantage): non-tradable** — no cached series. Precious-metals futures leg unavailable; GLD short is held via ETF only.
- **Unrealised PnL:** −30,947.98 IDR across 3 open positions (XOM −17,840; NVDA −13,326; GLD short +219). Realised PnL −23,689.54; fees 3,275.90.
- **Utilisation:** gross 425,638.53 IDR / NAV 942,086.59 = 45.18%; net 138,334.93 = 14.68%; cash 803,751.66 = 85.32%; open positions 3 of 6 limit; trades today 0.
- **Desk decisions today:** all 8 promoted-strategy evaluations skipped (6 "already at target", 2 "below the notional floor"); prominence is idle rather than liquidity-constrained.

## One-line
Standing liquidity adequate (cash 85.3% NAV, 0.45x leverage, no kill switch); only CL and GC futures are non-tradable due to stale/missing cache.

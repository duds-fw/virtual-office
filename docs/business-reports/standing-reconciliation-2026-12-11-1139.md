# Standing Reconciliation Patrol — 2026-12-11 11:39 UTC

Scope: `/home/stocks/state/business-snapshot.json` (settlement/cash integrity patrol).

## Book snapshot
- NAV: 911,274 IDR
- Cash: 911,274 IDR
- Gross exposure: 273,468 IDR (30.0% of NAV)
- Open positions: 2
- Realised PnL: -83,471 IDR | Fees: 10,824 IDR
- Trades today: 2/20 | Kill switch: off

## Positions (book)
| Symbol | Side | Value (IDR) | Unrealised PnL (IDR) |
|---|---:|---:|---:|
| GLD | sell | 136,734.03 | +5,569.24 |
| IWM | buy  | 136,734.03 | 0.00 |

Position value sum = 273,468.06 IDR, which matches reported gross exposure (273,468 IDR). Cash equals NAV with no negative cash signal; no orphaned position without a mark.

## Recent order/settlement signals
- Last fills include strategy-driven entries (IWM mean_reversion, AAPL trend, GLD momentum) and orphan exits (XOM trend-fast30-slow40, GLD momentum-lookback30-threshold0, NVDA mean_reversion) plus a sign-change exit (AAPL/IWM/XOM). All shown as `filled` with recorded notional; no stuck/pending order visible in snapshot tail.

## Verdict
**CLEAR (no cash/position mismatch observed).** Gross exposure reconciles to position sum; cash/NAV consistent; no settlement exception flagged in snapshot.

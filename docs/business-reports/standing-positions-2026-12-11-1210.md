# Standing Execution-Book Patrol — 2026-12-11 12:10

Scope: routine execution/book patrol (file-read only). Source: `/home/stocks/state/business-snapshot.json` (tick summary).

## Book
- NAV 911,274 IDR | Cash 911,274 IDR | Gross 273,468 IDR (30.0% NAV) | Open positions 2 | Realised -83,471 IDR | Fees 10,824 IDR | DD 8.9% | Trades today 2/20 | Kill switch OFF

## Open positions (all)
| Symbol | Market | Side | Units | Avg (IDR) | Mark (IDR) | Value (IDR) | Unrealised PnL (IDR) | Action | Rationale |
|---|---|---:|---:|---:|---:|---:|---:|---|---|
| GLD | etfs | sell | 0.021998 | 6,468,857 | 6,215,689 | 136,734 | +5,569 | HOLD | Short is profitable (+5.6k) and within risk (15% NAV). Close/reduce only if GLD momentum signal flips long or drawdown/risk budget tightens; no signal change evidenced. |
| IWM | etfs | buy | 0.028162 | 4,855,238 | 4,855,238 | 136,734 | 0 | HOLD | Flat PnL, position sized at 15% NAV (within 20% cap). Hold while mean-reversion entry thesis intact; exit on signal flip or if daily loss/drawdown approaches limits. |

## Execution / risk constraints
- No position exceeds 20% NAV cap (both 15.0%). Gross 30% << 100% cap. Leverage ~0.30x << 2x. Open positions 2/6.
- A risk-reducing close would be allowed any time; no risk-increasing order may be opened without a promoted strategy behind it and risk-engine approval.
- Recent activity: AAPL trend flip (sell then buy) completed same day; no pending orders requiring action.

**Verdict: NOTHING TO CLOSE.** Both positions within limits, no forced-exit signal, no kill switch. Hold GLD short / IWM long; next action is signal-driven via desk/risk engine.

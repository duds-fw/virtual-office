# Standing compliance report — 2026-10-30 07:47

## Limits (risk.limits)
- maxPositionPct 20%, maxGrossExposurePct 100%, maxLeverage 2.0x
- maxDrawdownPct 25%, maxDailyLossPct 5%, maxOpenPositions 6
- maxDailyTrades 20, minNotionalIdr 5,000, maxOrderNotionalPct 20%
- killSwitch false

## Current book (snapshot, date 2026-10-30)
- NAV 1,600,784.43 IDR; cash 427,604.64; gross 1,173,179.79; net 1,173,179.79
- leverage 0.73x; drawdown 0%; realizedPnl -36,762.22; feesPaid 4,466.75
- openPositions 5 of 6 (JPM 14.4%, XOM/XLE/NVDA/GLD ~14.7% each)
- gross/NAV 73.3% (vs 100% limit); all positions under 20% cap
- tradesToday 16 of 20 (4 remaining)

## Order outcomes
- orders 16 — all status filled; fills 16

## Near-limit warnings (order riskApproval)
- ord_mvu0iw87003 GLD sell: near_max_gross — gross 80.7% vs 100% limit
- ord_mvsg6886001 JPM sell: near_max_position — 20.0% vs 20% limit (reduceOnly)
- No kill switch; no open position exceeds 20%; trades 16/20.
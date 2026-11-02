# Standing reconciliation — 2026-11-03 02:51

- Cash + signed positions: cash 698,800 + (XLE +150,000 + XOM +150,000 + GLD -150,000 + NVDA +150,000) = 698,800 + 300,000 = 998,800 = reported NAV 998,800 -> reconciles, delta 0 IDR.
- Capital - fees: 1,000,000 - 1,200 fees = 998,800 = NAV -> reconciles, delta 0 IDR. Gross 600,000 / NAV = 0.6007 (leverage 0.6007), net 300,000, drawdown 0.12% = 1,200/1,000,000.
- Orders: 4 orders, all status filled, 1 fill each (4 orders = 4 fills), no unsettled, partial, duplicated or rejected order. Notional 150,000 IDR each: XLE buy 0.11804303905864737, XOM buy 0.04414084696868619, GLD sell 0.02323169822611302, NVDA buy 0.04038982405632569.
- Risk approval: all 4 fills carry warnings [] (no warnings). approvals measured nav 1,000,000 -> 999,400 -> 999,700 -> 999,100, postLeverage 0.15/0.30/0.45/0.60 (<2), postOpenPositions 1-4 (<6), orderPctOfNav 0.15 (<0.20).
- Realised P&L 0; unrealised P&L 0; fees 1,200; cash drag 698,800/998,800 = 69.96% of NAV idle.
- Unrealised P&L is 0 because every mark equals the fill price (2026-10-30 close) - not because nothing moved.
- Labelling (not valuation): all 4 fills carry currency "USD" while price/notional are IDR (priceIdr, notionalIdr) - fill-currency label disagrees with the IDR notional; position valueIdr is unsigned so GLD's short needs a side sign to reach net 300,000; risk.tradesToday = 0 on 2026-11-03 while the 4 fills (createdAt 1793560499599-9758 = 2026-10-31) recorded tradesToday 0-3 in their approvals - day-scoped counter reset, not an unrecorded trade.
- FOLLOW-UP: fill currency label "USD" on all 4 IDR-notional fills (fil_mvy7m2kv002, -mj004, -nz006, -pa008); valuation unaffected.

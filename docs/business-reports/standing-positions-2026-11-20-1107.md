# Standing positions — patrol 2026-11-20 11:07

Source: /home/stocks/state/business-snapshot.json only (date 2026-11-20, generatedAt 1795144030709). account.openPositions = 1; positions[] has one entry (L17-29). Patrol/observation only: no order placed, no new trade named, no risk limit claimed looser than recorded.

## Open positions
| Symbol | Side | Quantity (units) | Value (IDR) | % of NAV |
|---|---|---|---|---|
| AAPL (equities) | buy | 0.02179093985297899 | 140,194.67657608434 | 15.02% |

- Quantity/value/price: positions[0].units, valueIdr, priceIdr 6,433,622.3 (L24-26).
- % of NAV = 140,194.67657608434 / 933,543.7251075566 (account.nav, L9) = 0.1502 → 15.02%.
- Unrealised P&L -652.7029318692911 IDR (L27), ~0.47% of position value.

## Would-close assessment
NO CLOSE. Nothing has changed since the last intake (standing-positions-2026-11-20-1047.md, generatedAt 1795142830705): same AAPL buy, units, price, value, unrealised P&L and NAV — all fields identical.

Recorded limits (risk.limits L1007-1018): maxPositionPct 0.2, maxGrossExposurePct 1, maxLeverage 2, maxDrawdownPct 0.25, maxOpenPositions 6, maxDailyTrades 20. Exposure 15.02% < 20%; 1 of 6 positions; drawdown 6.65% (L16) < 25%; tradesToday 0 (L1019) < 20. No exit/stop trigger recorded. Hold.

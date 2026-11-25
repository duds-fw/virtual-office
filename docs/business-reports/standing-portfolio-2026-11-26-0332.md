# Standing portfolio patrol — 2026-11-26 03:32

Sources: `/home/stocks/state/business-snapshot.json`, `/home/stocks/state/business-market.json` (both dated 2026-11-26).

## Capital (simulated, IDR)

| Measure | Value |
|---|---|
| NAV | 933,396.19 |
| Cash | 933,411.28 |
| Realised P&L | -63,738.22 |
| Fees paid | 6,919.48 |

Cash sits 15.10 IDR above NAV because the short leg's proceeds are held as cash. Starting capital was 1,000,000.

## Exposure

Gross 281,307.46 = 30.14% of NAV. Leverage 0.30x. Net -15.10 IDR. Open positions: 2.

| Symbol | Market | Side | Units | Value (IDR) | % NAV | Unrealised |
|---|---|---|---|---|---|---|
| AAPL | equities | buy | 0.021791 | 140,646.18 | 15.07% | -201.20 |
| GLD | etfs | sell | 0.023710 | 140,661.28 | 15.07% | +4,255.09 |

## Risk, opportunity, action

**Risk.** Both legs are ~equal and the tape is falling across the book's universe: 20-day returns are -6.62% MSFT, -28.71% NVDA, -12.58% GLD, -25.68% BTCUSDT. Drawdown stands at 6.66% of NAV against a 25% ceiling.

**Opportunity.** The GLD short carries +4,255.09 IDR unrealised and is the only profitable leg; GLD's -12.58% 20-day return keeps the momentum signal on the short side.

**Action.** Place nothing this tick. Re-measure GLD-momentum-lookback30 at the next tick; both legs are 15.07% of NAV, inside the 20% single-instrument cap.

## Status

No order was placed in this patrol. All capital is simulated. Limits observed: one instrument 20% of NAV, book 100% of NAV, leverage 2x, drawdown 25%, day loss 5%. Trades today: 0. Kill switch: not set.

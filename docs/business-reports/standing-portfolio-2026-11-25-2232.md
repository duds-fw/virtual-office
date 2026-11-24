# Standing portfolio patrol — 2026-11-25 22:32

Source: `state/business-snapshot.json`, `state/business-market.json` (generatedAt 1795559529857 / 1795559529834). Simulated IDR book.

## Book
- Start capital: 1,000,000 IDR (simulated).
- NAV 928,144.25 IDR (-71,855.75 vs start); cash 933,411.28 IDR (100.57% NAV).
- Gross 282,488.57 IDR (30.44% NAV); leverage 0.304x.
- Net -5,267.03 IDR; realised P&L -63,738.22 IDR; fees paid 6,919.48 IDR.
- Drawdown 7.19%; open positions 2; trades today 0; kill switch off.

## Exposure
- Equities: AAPL long 0.02179094 units, 138,610.77 IDR = 14.93% NAV; unrealised -2,236.61.
- ETFs: GLD short 0.02370978 units, 143,877.80 IDR = 15.50% NAV; unrealised +1,038.57.
- No positions in other families; cash is the residual.

## Risk (one)
Tightest live limit is `maxPositionPct` 20%: GLD short is 15.50% of NAV, 4.50pp below cap (AAPL 14.93%). Gross 30.44% < 100%, leverage 0.304 < 2, drawdown 7.19% < 25%, 2/6 open positions, 0/20 daily trades.

## Failures observed
- CL decision: `refused` — "data integrity: 30.9% of expected sessions missing"; market row: 114 bars, 51 missing sessions, `tradable: false`.
- NVDA: +31.5% on 2026-11-23 exceeds 30% stocks move cap; `tradable: false`.
- GC: "no cached series", `tradable: false`. Book is down 7.19% with -63,738.22 IDR realised P&L.

## Opportunity (research only — not a trade)
2026-11-23 rebound: XLK +8.97% 1d, QQQ +7.00%, SPY +4.71%; 20d returns still -12.85%, -8.59%, -5.63%. All three `tradable: true`. Measured move, not an entry signal.

## Action inside mandate
Hold both positions; place no orders. Keep the GLD short under the 20% position cap and re-check XLK/QQQ/SPY momentum at the next tick before any promotion-backed entry.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

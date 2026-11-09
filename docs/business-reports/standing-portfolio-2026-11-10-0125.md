# Standing Portfolio Report — 2026-11-10 01:25

Source: `/home/stocks/state/business-snapshot.json`, `/home/stocks/state/business-market.json`. Prior report: `standing-portfolio-2026-11-10-0115.md`.

## Capital

- NAV: 942,086.59 IDR · Cash: 803,751.66 IDR · Gross: 425,638.53 IDR · Net: 138,334.93 IDR
- Leverage: 0.45x · Open positions: 3 · Trades today: 0 · Kill switch: off
- Realized PnL: -23,689.54 IDR · Fees paid: 3,275.90 IDR · Drawdown: 5.79% (limit 25%) · Starting capital: 1,000,000 IDR

Cash is 85.3% of NAV, leaving 138,334.93 IDR of deployed net exposure after the long-short match. Gross exposure is 45.18% of NAV, well below the 100% gross cap and the 2.0x leverage ceiling. The account is below the 60% gross exposure common target, so no de-grossing is required and reserve is intact.

## Positions (unrealised PnL)

| Symbol | Side | Market | Units | Value (IDR) | % NAV | Unrealised PnL (IDR) |
|---|---|---|---|---|---|---|
| XOM | long | equities | 0.045813 | 137,543.38 | 14.60% | -17,840.14 |
| NVDA | long | equities | 0.042758 | 144,443.35 | 15.33% | -13,326.41 |
| GLD | short | etfs | 0.021305 | 143,651.80 | 15.25% | +218.57 |
| **Total** | | | | 425,638.53 | 45.18% | **-30,947.98** |

Equity longs are 29.93% of NAV; the GLD short is 15.25% of NAV. Gross exposure 45.18% of NAV, below the 100% cap. Combined unrealised loss -30,947.98 IDR, or 3.30% of NAV, is concentrated in the two equity longs; the GLD short is marginally positive. No position exceeds the 20% instrument cap, with NVDA largest at 15.33%.

## Concentration and rebalancing limits

Limits in force: max position 20% of NAV, max gross 100%, max leverage 2x, max open positions 6, max daily trades 20, max order notional 20% of NAV (188,417 IDR on current NAV), min notional 5,000 IDR, max drawdown 25%, max daily loss 5%. Status: max position 15.33% (pass), gross 45.18% (pass), leverage 0.45x (pass), open positions 3 of 6 (pass), trades today 0 of 20 (pass), drawdown 5.79% (pass). Desk evaluations this run declined all eight signaled trades: XLE, JPM, and IWM below the notional floor of 5,000 IDR; XOM (twice), GLD, NVDA, and the second XOM skipped as already at target. No breaker raised and no risk approval carried warnings.

## Drawdown

Drawdown 5.79% (57,913.41 IDR) on starting capital of 1,000,000 IDR against the 25% halt limit (250,000 IDR) leaves 19.21 percentage points of headroom. The 5% daily-loss limit (47,104 IDR on current NAV) is not breached. The 5.79% drawdown combines with -23,689.54 IDR realized losses and -30,947.98 IDR unrealized losses; fees total 3,275.90 IDR. Recovery to the high-water mark requires roughly 6.15% of NAV (57,913 / 942,087).

## Market data and data-integrity exclusions

Tradable universe check: equities and ETFs carry 290 bars from 2025-09-15 to 2026-11-06 with 10 missing sessions each, longest hole 1 bar, 4 days since last refresh. FX (EURUSD, JPYUSD, GBPUSD, SGDUSD, AUDUSD) carry 294 bars with 6 missing sessions and longest hole 2 bars. Crypto spot and perps (BTC, ETH, SOL and perps) carry 1,000 bars with no gaps. Max single-session move within each asset's band (NVDA 9.26% of 30% cap, XOM 5.23% of 30%, XLE 4.74%, XOM max 5.23%, FX under 3%). Freshness rule excludes two instruments: CL futures (Alpha Vantage) — 100 bars, last bar 2026-11-03, seven days stale, 45 missing sessions, longest hole three, marks 31.0% of expected sessions missing; and GC futures — no cached series at all. Both carry tradable=false and sit outside the active universe. Indices (COMP, NDX) and SPY, QQQ, IWM remain tradable with identical gap profiles. Age across all listed series is one to seven days; only CL and GC exceed the staleness threshold.

## One risk

NVDA is down 18.60% over 20 days (ret20d -0.1860, ret5d -0.0880, ret1d +0.0278) and carries -13,326.41 IDR unrealised loss on a 15.33% NAV long. Continued broad equity weakness, alongside XOM ret5d -11.42% (ret20d -1.82%), threatens to breach the 5% daily-loss guard and to widen the drawdown beyond 10%. The two equity longs together hold 29.93% of NAV, so a correlated leg down directly drives drawdown.

## One opportunity

The GLD short (+218.57 IDR) is the only profitable open leg; gold is up 4.71% over five days and down 3.14% over twenty. The short offsets falling equities and preserves negative correlation. Adding GLD exposure on signal confirmation would re-enter a short on strength, not on this mark; any commodity basket re-entry must exclude the non-tradable CL and GC series.

## Actions

Hold the risk budget and the three open positions. Do not add to NVDA or XOM while positions remain open; let the NVDA mean-reversion leg and the XOM trend leg close on signal reversal. Keep GLD short while momentum confirms. Report back if drawdown exceeds 10% or the NVDA leg reaches -26,000 IDR, double the current unrealised loss. Re-check CL series: either confirm a fresh series before re-inclusion or remove it from the candidate list. No rebalancing trade is triggered this run because all open weights sit inside the 20% cap and all signaled trades were declined on floor or at-target grounds. The next standing patrol is due to refresh data and capital after the next desk cycle.
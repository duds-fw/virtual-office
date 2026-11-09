# Standing Portfolio Report — 2026-11-10 02:33 UTC

Source: `/home/stocks/state/business-snapshot.json`, `/home/stocks/state/business-market.json`. Prior report: `standing-portfolio-2026-11-10-0208.md`. No trades or state changes in the intervening cycle; headline figures are unchanged.

## Capital

- NAV: 942,086.59 IDR · Cash: 803,751.66 IDR · Gross: 425,638.53 IDR · Net: 138,334.93 IDR
- Leverage: 0.45x · Open positions: 3 · Trades today: 0 · Kill switch: off
- Realized PnL: -23,689.54 IDR · Fees paid: 3,275.90 IDR · Drawdown: 5.79% (limit 25%) · Starting capital: 1,000,000 IDR

Cash is 85.3% of NAV, leaving 138,334.93 IDR of deployed net exposure after the long-short match. Gross exposure is 45.18% of NAV, well below the 100% gross cap and the 2.0x leverage ceiling. The account stays below the 60% gross exposure target, so no de-grossing is required and the reserve remains intact.

## Positions (unrealised PnL)

| Symbol | Side | Market | Units | Value (IDR) | % NAV | Unrealised PnL (IDR) |
|---|---|---|---|---|---|---|
| XOM | long | equities | 0.045813 | 137,543.38 | 14.60% | -17,840.14 |
| NVDA | long | equities | 0.042758 | 144,443.35 | 15.33% | -13,326.41 |
| GLD | short | etfs | 0.021305 | 143,651.80 | 15.25% | +218.57 |
| **Total** | | | | 425,638.53 | 45.18% | **-30,947.98** |

Equity longs are 29.93% of NAV and the GLD short is 15.25% of NAV. Combined unrealised loss is -30,947.98 IDR (3.29% of NAV), concentrated in the two equity longs; the GLD short is marginally positive. No position exceeds the 20% instrument cap, with NVDA largest at 15.33%.

## Concentration and rebalancing limits

Limits in force: max position 20% of NAV, max gross 100%, max leverage 2x, max open positions 6, max daily trades 20, max order notional 20% of NAV (188,417.32 IDR on current NAV), min notional 5,000 IDR, max drawdown 25%, max daily loss 5%. Status: max position 15.33% (pass), gross 45.18% (pass), leverage 0.45x (pass), open positions 3 of 6 (pass), trades today 0 of 20 (pass), drawdown 5.79% (pass). Desk evaluations this run declined all eight signaled trades: XLE, JPM, and IWM below the 5,000 IDR notional floor; XOM twice, GLD, NVDA, and the second XOM skipped as already at target. No breaker raised and no risk approval carried warnings.

## Drawdown

Drawdown is 5.79% (57,913.41 IDR) on starting capital of 1,000,000 IDR against the 25% halt limit (250,000 IDR), leaving 19.21 percentage points of headroom. The 5% daily-loss limit (47,104 IDR on current NAV) is not breached. Losses split into -23,689.54 IDR realized, -30,947.98 IDR unrealized, and 3,275.90 IDR in fees. Recovery to the high-water mark requires 6.15% of NAV (57,913 / 942,087).

## CL/GC exceptions and market-data readiness

Two futures feeds remain quarantined. CL (Alpha Vantage): tradable=false, last bar 2026-11-03 (seven days stale), 45 missing sessions (~31%), longest hole three days, assetClass metadata incorrectly tagged crypto. GC (Alpha Vantage): tradable=false, zero bars, "no cached series". Both sit outside the active universe and no promoted strategy depends on either. Equities and ETFs carry 290 bars (2025-09-15 to 2026-11-06, 10 missing sessions each, four days since refresh), FX 294 bars (6 missing, two-day holes), and crypto 1,000 bars with no gaps. Single-session moves stay within band (NVDA 9.26% of 30% cap, XOM 5.23%, XLE 4.74%, FX under 3%).

## Risk and opportunity

NVDA is down 18.60% over 20 days (ret20d -0.1860, ret5d -0.0880, ret1d +0.0278) and carries -13,326.41 IDR unrealised on a 15.33% NAV long. XOM is down 11.42% over five days. The two equity longs hold 29.93% of NAV, so a correlated leg down directly drives drawdown and threatens the 5% daily-loss guard. The GLD short (+218.57 IDR) is the only profitable open leg; gold is up 4.71% over five days and down 3.14% over twenty, offsetting equity weakness.

## Next actions

1. Hold the risk budget and the three open positions; no rebalance is required this cycle.
2. Do not add to NVDA or XOM while positions remain open; let the mean-reversion and trend legs close on signal reversal.
3. Keep the GLD short while momentum confirms; route any new commodity signal through paper validation.
4. Keep CL and GC quarantined from desk routing; refresh or remove CL from the candidate list, and correct the CL assetClass metadata when the feed is repaired.
5. Raise the alarm if drawdown exceeds 10% or the NVDA leg reaches -26,000 IDR; track realized loss drift toward the -47,104.33 IDR daily cap (currently 50.3% consumed).
6. Re-check kill switch and drawdown at the next standing patrol; refresh data and capital after the next desk cycle.

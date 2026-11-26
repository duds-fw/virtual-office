# Standing Portfolio Patrol - 2026-11-26 16:23 (UTC+8)

Source: `state/business-snapshot.json` (generated 16:22:59 UTC+8), `state/business-market.json`. Simulated paper office: live trading OFF, real capital OFF, no real broker or real-money credentials, no live orders; not a licensed broker, adviser or fund manager. All money is simulated IDR.

## 1. Capital

| Item | Value | Limit | Headroom |
| --- | --- | --- | --- |
| Simulated capital (start) | 1,000,000 IDR | - | - |
| NAV | 933,130 IDR | - | - |
| Cash | 933,411 IDR | - | 648,621 IDR idle |
| Gross exposure | 284,509 IDR (30.49% NAV) | 100% NAV = 933,130 | 648,621 IDR |
| Net exposure | -281 IDR (-0.03% NAV) | leverage 2.0x | 0.305x used |
| Realised P&L | -63,738 IDR | - | -6.37% of capital |
| Fees paid | 6,919 IDR | - | 247 IDR/fill, 28 fills |
| Unrealised P&L | +3,788 IDR | - | +0.41% NAV |
| Open positions | 2 | 6 | 4 free |
| Drawdown | 6.69% = -66,870 IDR | 25% (floor 750,000) | 183,130 IDR |
| Leverage | 0.305x | 2.0x | 1.695x |
| Trades today | 0 | 20 | 20 |

Limits: one order <=20% NAV (186,626 IDR); desk target weight 15% (139,969 IDR), so six positions at target cap gross at 839,817 IDR (90% NAV); a day may not lose 5% (46,656 IDR).
28 orders, 28 fills, 3,459,740 IDR notional (3.46x capital). Last order 53.8 h ago (2026-11-24); 2026-11-25 had zero orders. All 5 promoted strategies skipped.

**Ledger gaps.** `refusals: []`, `refusalCount: 0`, yet 6 strategies carry a `validation.refused` block stamped 2026-11-26T08:22:59Z and only 2 appear in `demotions` (XOM-10/30, CL-10bar). `promotions` holds 50 records for 3 ids re-promoted every ~10 min for 160 min. Two promoted strategies target GLD (thresholds 0 and +2%).

## 2. Exposure

| Symbol | Family | Side | Units | Value (IDR) | % of NAV | Unrealised (IDR) |
| --- | --- | --- | --- | --- | --- | --- |
| AAPL | equities | long | 0.021791 | 142,114 | 15.23% | +1,266 |
| GLD | etfs | short | 0.023710 | 142,395 | 15.26% | +2,521 |
| **Gross** | | | | **284,509** | **30.49%** | **+3,788** |

| Family | Value (IDR) | % of NAV |
| --- | --- | --- |
| Equities | 142,114 | 15.23% |
| ETFs | 142,395 | 15.26% |
| Indices | 0 | 0.00% |
| FX | 0 | 0.00% |
| Crypto | 0 | 0.00% |
| XMR | 0 | 0.00% |
| Futures | 0 | 0.00% |

Equities hold AAPL long only, ETFs GLD short only. COMP/NDX bars end 2026-11-24; CL (30.5% sessions missing) and GC (no series) are untradable, as is NVDA (31.5% move on 2026-11-23 over the 30% stock limit): 26 of 29 instruments tradable, no market gaps. Per-instrument cap 186,626 IDR; AAPL headroom 44,512, GLD 44,231 IDR.

## 3. One risk

**One factor bet wearing a hedge costume.** AAPL long 142,114 IDR against GLD short 142,395 IDR nets -281 IDR (0.03% NAV), yet 284,509 IDR (30.49% NAV) rides one long-tech/short-gold spread with nothing else in the book.
Not a hedge: over 20 sessions AAPL +3.42% and GLD -12.33%, both legs in profit at once. GLD's worst session in record, 10.27%, is 14,626 IDR on the short leg (1.57% NAV, 31% of the 46,656 IDR daily-loss budget). Currency hole open: both legs USD, FX family empty, so 5% IDR depreciation costs 14,225 IDR (1.52% NAV), 3.8x the whole 3,788 IDR unrealised profit. Realised P&L -63,738 IDR; nothing traded for 53.8 h.

## 4. One opportunity

**648,621 IDR idle (69.51% NAV), 4 of 6 slots empty, and a promoted, tradable strategy one signal away.** Gross is 30.49% of a 100%-NAV cap, so the book can roughly triple inside every limit.
Vehicle `IWM-mean_reversion-entry1-5-period10`, promoted today: sharpe 1.52 (floor 1), held-out sharpe 0.81 over 22 held-out trades, 70 trades, max drawdown 4.37% (shallowest of the five promoted). IWM is tradable: -4.42% over 20 sessions against +0.65% today and -0.46% over 5, a 20-day slide that has stalled. Skipped for "no entry signal": live, not yet triggered. Runner-up `AUDUSD-momentum-lookback30-threshold0`, refused 2026-11-26 (sharpe 0.868 vs floor 1.0), cannot be traded.

## 5. One action

**Next tick: one IWM long of 139,969 IDR (15.00% NAV, the strategy's target weight), single fill, at the 1.5 sigma / 10-bar trigger of `IWM-mean_reversion-entry1-5-period10`.** Post-fill gross 424,479 IDR (45.48% NAV), 3 of 6 slots, net +139,688 IDR (14.97%), cash 793,442 IDR: every limit intact, one factor spread split over a third sleeve. Whole fill only: 247 IDR of fees is 4.94% of a 5,000 IDR fill and 0.18% of a 139,969 IDR fill. If the trigger has not fired, place nothing rather than something small.

## 6. Verdict

Small, flat, inside every limit: 30.49% gross, 0.305x leverage, 6.69% drawdown against 25%, 0 trades today, kill switch off. Also idle and concentrated: 69.51% of NAV in cash, 4 of 6 slots empty, 284,509 IDR on one unhedged USD spread, -63,738 IDR realised against +3,788 IDR unrealised. One full-size IWM fill on its own trigger is the highest-value move next tick.

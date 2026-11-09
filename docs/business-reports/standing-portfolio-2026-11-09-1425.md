# Standing Portfolio Report — 2026-11-09 14:25

## Capital

- Base capital: 1,000,000 IDR
- NAV: 942,086.59 IDR (drawdown 5.79%)
- Cash: 803,751.66 IDR
- Realized PnL: -23,689.54 IDR; fees 3,275.90 IDR

## Exposure

- Gross: 425,638.53 IDR (45.2% of NAV); net: 138,334.93 IDR (14.7% of NAV)
- Leverage 0.45x; 3 open positions (~15% NAV each): XOM long 137,543, NVDA long 144,443, GLD short 143,652
- Unrealized PnL: XOM -17,840.14; NVDA -13,326.41; GLD +218.57 (combined -31,147.98)
- CL futures stale 6 days and GC series missing; market data otherwise tradable.

## Risk

Equity longs XOM and NVDA are both underwater (-31,166 IDR, 3.3% of NAV) while NVDA is down 18.6% over 20 days; drawdown at 5.79% against a 25% limit leaves headroom but two trend/mean-reversion triggers ("already at target") are holding losers instead of exiting.

## Opportunity

JPM mean_reversion-entry1-period30 is promoted with OOS Sharpe 1.66, OOS return 5.7%, OOS max drawdown 3.9% — strongest idle candidate, only blocked by the 5,000 IDR notional floor. Also IWM-mean_reversion-entry1-5-period10 (OOS Sharpe 1.30, 4.4% max drawdown).

## Action

Scale JPM and IWM to their promoted target weights once notional floor is met (or raise allowance), and require XOM/NVDA longs to re-justify against updated fast/slow signals before holding through another session.
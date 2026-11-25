# Standing portfolio patrol — 2026-11-25 09:52

Source: `business-snapshot.json`, `business-market.json`; simulated IDR book.

## Book
- Start 1,000,000 IDR. NAV 933,396.19; cash 933,411.28; gross 281,307.46 (30.14% NAV); net -15.10 (-0.0016% NAV).
- Realised P&L -63,738.22; fees 6,919.48; drawdown 6.66%; leverage 0.30; 2 positions; 0 trades today.
- Family: equities 140,646.18 (15.07% NAV); ETFs 140,661.28 (15.07% NAV).
- AAPL long 0.02179094 @ 6,454,342.03: 140,646.18 = 15.07% NAV; unrealised -201.20.
- GLD short 0.02370978 @ 5,932,628.05: 140,661.28 = 15.07% NAV; unrealised +4,255.09.

## Risk
- Tightest: position 15.07% vs unchanged 20% cap. Gross 30.14%/100%, leverage 0.30/2, drawdown 6.66%/25%, positions 2/6, day trades 0/20.
- Integrity: CL 51 missing sessions (30.7%), longest hole 3, non-tradable; desk refused `CL-mean_reversion-entry1-period10` while it still shows pass and OOS Sharpe 4.87 on 10 trades.

## Opportunity — research only, no trade
- GLD -7.67% 5d, -12.58% 20d (last 325.45); `GLD-momentum-lookback30-threshold0` measures Sharpe 1.45, OOS 1.30 (302 bars). Existing short at target.
- CL OOS 4.87 is unusable: CL is non-tradable (30.7% sessions missing).

## Failures
- `XLE-trend-fast10-slow20`: pass + nested refused 2026-11-25T09:52:09.591Z (OOS -0.97 < 0.5), demotedAt 1794261521858.
- `XOM-trend-fast15-slow20`: pass + refused (OOS -0.24 < 0.5), demotedAt 1794468977279; XOM, not XLE.
- `XOM-trend-fast10-slow40`: pass + refused (OOS 0.40 < 0.5; 24 trades < 30), demotedAt 1794261521872.
- `JPM-mean_reversion-entry1-5-period10`: pass + refused (Sharpe 0.55 < 1), demotedAt 1794977870840; the 0.55 refusal is JPM, not `AAPL-trend-fast10-slow20`.
- `demotions: []` / `refusalCount: 0` disagree with four nested refusals and the CL decision refusal.
- NVDA demoted (Sharpe 0.57, OOS -0.63) and non-tradable after 31.5% move on 2026-11-23.

## Action
- Keep AAPL/GLD at target (desk: already at target); escalate record contradiction. No order.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

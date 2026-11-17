# Standing Liquidity & Spread Patrol — 2026-11-17 15:03

**Verdict: CLEAR, with one caveat — 26 of 28 instruments are tradable; the two indices COMP and NDX carry a 4-day stale series despite `tradable: true`.**

## Method

This office holds **no order-book depth, spread or volume data** — neither `business-market.json` nor `business-snapshot.json` contains bid/ask, size or turnover fields. Liquidity was therefore judged from **bar count, freshness (`ageDays`/`to`) and observed move sizes (`ret1d`, `maxMovePct`)**. No spread or volume figure is estimated. Simulated data only; live trading and real capital are off.

## Tradable instruments (`tradable: true`, 26)

| symbol | market | last | ret1d | ret5d | ret20d | maxMovePct | ageDays | liquidity note |
|---|---|---|---|---|---|---|---|---|
| AAPL | equities | 352.78 | -0.98% | +0.60% | +2.87% | 7.35% | 1 | Fresh, 296 bars — ok |
| MSFT | equities | 517.99 | -1.12% | -4.99% | -2.91% | 15.51% | 1 | Fresh; wide 15% day |
| NVDA | equities | 156.14 | -4.12% | -12.61% | -28.08% | 9.26% | 1 | Fresh, but fast tape |
| AMZN | equities | 257.75 | -3.34% | -3.44% | -1.79% | 15.32% | 1 | Fresh; wide 15% day |
| GOOGL | equities | 283.72 | -4.07% | -1.54% | -17.57% | 12.64% | 1 | Fresh; wide 12% day |
| META | equities | 626.41 | -2.38% | -2.33% | -11.20% | 11.34% | 1 | Fresh, 296 bars — ok |
| JPM | equities | 338.21 | -2.31% | -1.13% | +1.40% | 4.66% | 1 | Fresh, calm — ok |
| XOM | equities | 166.87 | -2.18% | +1.30% | -6.40% | 5.23% | 1 | Fresh, calm — ok |
| SPY | etfs | 739.95 | -1.91% | -1.69% | -3.46% | 4.41% | 1 | Fresh, calm — ok |
| QQQ | etfs | 661.75 | -2.67% | -2.59% | -7.88% | 6.49% | 1 | Fresh, 296 bars — ok |
| IWM | etfs | 272.94 | -1.66% | -3.39% | +0.61% | 4.59% | 1 | Fresh, calm — ok |
| XLK | etfs | 164.76 | -3.24% | -3.58% | -11.40% | 8.00% | 1 | Fresh, 296 bars — ok |
| XLE | etfs | 63.69 | -1.96% | +2.83% | -6.06% | 4.74% | 1 | Fresh, calm — ok |
| GLD | etfs | 352.93 | -0.71% | -7.01% | -7.05% | 10.27% | 1 | Fresh, 296 bars — ok |
| COMP | indices | 25136.27 | -0.91% | +2.27% | -3.84% | 5.52% | 4 | **Stale 4d (last bar 2026-11-13)** |
| NDX | indices | 27943.74 | -1.22% | +3.53% | -4.26% | 6.36% | 4 | **Stale 4d (last bar 2026-11-13)** |
| EURUSD | fx | 1.1014 | -0.34% | -1.60% | -1.88% | 1.29% | 1 | Fresh, 300 bars, small moves |
| JPYUSD | fx | 0.0062658 | +0.25% | -1.03% | -0.85% | 2.56% | 1 | Fresh, small moves |
| GBPUSD | fx | 1.3198 | -0.22% | -1.62% | -1.00% | 1.71% | 1 | Fresh, small moves |
| SGDUSD | fx | 0.77591 | -0.06% | -0.68% | -0.76% | 0.93% | 1 | Fresh, small moves |
| AUDUSD | fx | 0.67566 | -0.42% | -1.99% | -3.28% | 1.85% | 1 | Fresh, small moves |
| BTCUSDT | crypto | 64882.87 | -0.72% | -12.34% | -19.81% | 14.02% | 1 | Fresh, 1007 bars, volatile |
| ETHUSDT | crypto | 1820.67 | -0.80% | -11.46% | -22.54% | 21.88% | 1 | Fresh, volatile (22% day) |
| SOLUSDT | crypto | 71.58 | -1.64% | -14.05% | -29.37% | 24.40% | 1 | Fresh, volatile (24% day) |
| BTCUSDT-PERP | futures | 64856 | -0.69% | -12.33% | -19.80% | 14.04% | 1 | Fresh, volatile |
| ETHUSDT-PERP | futures | 1819.64 | -0.80% | -11.47% | -22.55% | 21.90% | 1 | Fresh, volatile |

## Not tradable or stale

- **CL** (futures, alphavantage) — `tradable: false`: "31.0% of expected sessions missing"; only 109 bars from 2026-06-12, `longestHole` 3.
- **GC** (futures, alphavantage) — `tradable: false`: "no cached series"; 0 bars, no price at all.
- **COMP** and **NDX** (indices) — tradable but **stale**: last bar 2026-11-13, `ageDays` 4, one bar short of the other indices (295 vs 296). Provider lag, not a gap.
- Minor: the nasdaq series show `missingSessions: 10` over 296 bars with `longestHole` 1; FX show 6 missing with `longestHole` 2 (weekends).

## Open positions (1 of max 6)

- **AAPL** buy, 0.021791 units @ 6,441,410.02 IDR, value 140,364.38 IDR, unrealised **-483.00 IDR**. **Exit liquidity acceptable**: series fresh (ageDays 1, last bar 2026-11-16), 296 bars, normal daily move (-0.98% ret1d, 7.35% max observed day). Position is 15.0% of NAV (gross = net = 140,364.38 vs NAV 933,848.32), leverage 0.15x, drawdown 6.62%, `killSwitch: false`, `tradesToday: 1` — all inside the office's limits (20% single instrument, 100% book, 2x leverage, 25% drawdown, 6 positions, 20 trades/day, 20% per order).

No order is placed by this patrol; the risk engine approves every order.

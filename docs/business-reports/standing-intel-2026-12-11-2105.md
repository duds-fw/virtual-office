# Standing intelligence refresh

- Timestamp (UTC): 2026-12-11-2105
- Sources: `/home/stocks/state/business-snapshot.json` (2026-12-11), `/home/stocks/state/business-market.json` (29 instruments, 0 gaps)

## Markets that moved most
- Market snapshot carries 29 instruments across US equities/ETFs/FX/crypto/indices/futures; 0 gaps, all tradable. Bar-level close series not embedded in `business-market.json` (bars field is count-only), so intraday move ranking unavailable from this file alone. No gap or integrity flag suggests a dislocation.

## Standing positions
| Symbol | Side | Units | Avg (IDR) | Mark (IDR) | Value (IDR) | Unrealised (IDR) |
|---|---:|---:|---:|---:|---:|---:|
| GLD | sell | 0.0220 | 6,468,857 | 6,215,689 | 136,734 | +5,569 |
| IWM | buy | 0.0282 | 4,855,238 | 4,855,238 | 136,734 | 0 |

- Book: NAV 911,274 IDR, cash 911,274, gross 273,468 (30% NAV), drawdown 8.87%, 2 trades today.

## One thing that changed since last report
- No material change: same 2 open positions (GLD short, IWM long), 0 open orders, 0 new fills/rejections visible in snapshot, kill switch off, risk within limits.

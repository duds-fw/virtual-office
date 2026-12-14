# Standing portfolio patrol — 2026-12-14 12:13

Scope: routine portfolio patrol. Sources: `/home/stocks/state/business-snapshot.json`, `/home/stocks/state/business-market.json`. Simulated only.

## Capital & exposure
- Capital: 1,000,000 IDR | NAV: 908,844.51 IDR (-9.12% from capital)
- Cash: 1,047,469.32 IDR | Gross exposure: 684,050.38 IDR (75.3% of NAV, limit 100%)
- Net: -138,624.81 IDR | Leverage: 0.76x (limit 2x) | Committed notional: 688,787.13 IDR
- Realised PnL: -83,470.68 IDR | Fees: 11,643.90 IDR | Unrealised PnL: +3,959.09 IDR
- Open positions: 5/6 | Trades today: 0/20 | Refusals: 0 | Kill switch: off

## Positions
| Symbol | Mkt | Side | Value (IDR) | Unrealised (IDR) | Note |
|---|---|---:|---:|---:|---|
| GLD | etfs | sell | 137,873 | +4,430 | only meaningful winner; short aligned |
| IWM | etfs | buy  | 136,345 | -389 | small drift against |
| MXNUSD | fx | sell | 136,758 | -67 | flat |
| CAT | equities | sell | 136,706 | -15 | 5d -9.62% but PnL flat (entry near current) |
| EEM | etfs | buy | 136,368 | 0 | flat at entry |

## One risk
Concentration in short-equity/ETF theme (GLD, CAT shorts) with realised drawdown already -8.35% of capital and NAV drawdown 9.12% (limit 25%). A correlated risk-on reversal (GLD/MXNUSD squeeze) would hit multiple legs at once while gross sits at 75% of NAV.

## One opportunity
XMRUSD leads 1d +8.05% / 5d +7.36% with no book exposure; promoted strategy XMRUSD-mean_reversion-entry2-period30 exists but last desk decision was "no entry signal" (holds 0). Monitor for a mean-reversion entry that matches the promoted rule rather than chasing momentum.

## One action
No new order. Keep positions as-is (all 8 promoted strategies skipped: "already at target" / "no entry signal"). Reconfirm CAT short thesis at next desk run — 5d slide (-9.62%) has not translated to PnL, signalling entry timing/price capture issue worth a data-check, not a size increase.

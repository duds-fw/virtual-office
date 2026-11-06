# Standing Compliance Report

Date: 2026-11-06
Snapshot: `/home/stocks/state/business-snapshot.json`
Generated at: 1793954694717 (epoch ms)
Status: **NO HARD LIMIT BREACH**

## Account summary

- NAV: IDR 935,051.25
- Cash: IDR 523,032.56
- Gross exposure: IDR 701,116.89 (74.98% of NAV)
- Net: IDR 412,018.69
- Leverage: 0.7498
- Drawdown: 6.495%
- Open positions: 5
- Trades today: 2
- Realized P&L: IDR -6,731.66
- Fees paid: IDR 2,713.33
- Kill switch: OFF (false)

## Risk limits vs. measured state

| Limit | Threshold | Measured | Headroom | Status |
|---|---|---|---|---|
| maxPositionPct | 0.20 (20% of NAV) | max 15.46% (GLD) | 4.54 pts | OK |
| maxGrossExposurePct | 1.00 (100% of NAV) | 74.98% | 25.02 pts | OK |
| maxLeverage | 2.00 | 0.7498 | 1.2502 | OK |
| maxDrawdownPct | 0.25 (25%) | 6.495% | 18.505 pts | OK |
| maxDailyLossPct | 0.05 (5%) | ~0.72% | 4.28 pts | OK |
| maxOpenPositions | 6 | 5 | 1 | OK |
| maxDailyTrades | 20 | 2 | 18 | OK |
| maxOrderNotionalPct | 0.20 (20% of NAV) | latest 15.00% (IWM) | 5.00 pts | OK |
| minNotionalIdr | IDR 5,000 floor | JPM skip noted (below floor) | n/a | OK (enforced) |
| killSwitch | file `risk-kill-switch` | false (not triggered) | n/a | OK |

## Position concentration (value / NAV)

| Symbol | Market | Side | Value IDR | % of NAV | Limit 20% |
|---|---|---|---|---|---|
| XLE | etfs | buy | 139,127.61 | 14.88% | OK |
| XOM | equities | buy | 136,835.96 | 14.63% | OK |
| NVDA | equities | buy | 140,302.11 | 15.00% | OK |
| GLD | etfs | sell | 144,549.10 | 15.46% | OK |
| IWM | etfs | buy | 140,302.11 | 15.00% | OK |

## Breach assessment

No hard limit was breached on 2026-11-06. All measured exposures, concentration, leverage, drawdown, daily loss, position counts, and trade counts sit within configured thresholds, and the kill switch is not engaged. The single desk decision to skip JPM (below notional floor) reflects correct enforcement of `minNotionalIdr` rather than a breach.
" 
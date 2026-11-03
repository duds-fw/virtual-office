# Standing Reconciliation — 2026-11-03 20:21

Source: /home/stocks/state/business-snapshot.json (generatedAt 1793708468150)

## Account / NAV
- Capital: 1,000,000 IDR
- NAV: 981,640.95 | Cash: 693,162.61 | Gross: 583,150.45 | Net: 288,478.34
- Leverage: 0.594 | Drawdown: 1.836% | Realized PnL: -2,374.02 | Fees paid: 1,799.42
- Open positions: 4

## Positions (4) — sum market values = 583,150.45 = gross ✓
| Symbol | Side | Units | Price (IDR) | Value (IDR) | Unreal. PnL (IDR) |
| XLE    | buy  | 0.1180430 | 1,219,646.00 | 143,970.72 | -6,029.28 |
| XOM    | buy  | 0.0441408 | 3,258,495.12 | 143,832.73 | -6,167.27 |
| NVDA   | buy  | 0.0403898 | 3,664,560.16 | 148,010.94 | -1,989.06 |
| GLD    | sell | 0.0224636 | 6,558,884.40 | 147,336.06 | 0.00 |

## NAV reconciliation (cash + longs − short liability)
693,162.61 + (143,970.72 + 143,832.73 + 148,010.94) − 147,336.06 = 981,640.94 ≈ 981,640.95 ✓ (rounding 0.01)
Net exposure 143,970.72 + 143,832.73 + 148,010.94 − 147,336.06 = 288,478.33 ≈ 288,478.34 ✓

## Orders (6) / Fills (6) — 1:1 match
| Order ID        | Symbol | Side | Units       | Fill price (IDR) | Fill ID         | Match |
| ord_mvy7m2kv001 | XLE    | buy  | 0.1180430 | 1,270,722.96 | fil_mvy7m2kv002 | ✓ |
| ord_mvy7m2mj003 | XOM    | buy  | 0.0441408 | 3,398,213.00 | fil_mvy7m2mj004 | ✓ |
| ord_mvy7m2pa007 | NVDA   | buy  | 0.0403898 | 3,713,806.72 | fil_mvy7m2pa008 | ✓ |
| ord_mvy7m2nz005 | GLD    | sell | 0.0232317 | 6,456,695.44 | fil_mvy7m2nz006 | ✓ |
| ord_mw0eheuq001 | GLD    | buy  | 0.0232317 | 6,558,884.40 | fil_mw0eheuq002 | ✓ (closes the above) |
| ord_mw0ehexn003 | GLD    | sell | 0.0224636 | 6,558,884.40 | fil_mw0ehexn004 | ✓ (opens short) |

All 6 orders status=filled; fill/order IDs, symbol, side, units, price correspond.
Net GLD position = sell 0.0224636 (open) matches position record ✓.

## Risk
- killSwitch: false; tradesToday: 2 of maxDailyTrades 20; openPositions 4 of 6
- Limits not breached; realized PnL −2,374.02 on fees 1,799.42

## Conclusion
Cash, positions, NAV and fills/orders reconcile; no breaks. GLD short 0.0224636 open at 6,558,884.40 IDR; realized loss −2,374.02 vs capital 1,000,000 (−0.24%).
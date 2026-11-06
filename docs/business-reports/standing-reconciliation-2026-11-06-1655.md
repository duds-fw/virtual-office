# Standing Reconciliation — 2026-11-06 16:55

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1793955294726).

## NAV components (IDR)

| Component | Value |
|---|---:|
| Cash | 523,032.56 |
| Net exposure (signed positions) | 412,018.69 |
| **Cash + net exposure** | **935,051.25** |
| Reported NAV | 935,051.25 |
| Difference | 0.00 |

## Check: cash + net exposure = NAV

- 523,032.56 + 412,018.69 = 935,051.25 = NAV → **PASS**

## Position contribution to net exposure

| Symbol | Side | Value (IDR) | Contribution (IDR) | Unrealised PnL (IDR) |
|---|---|---:|---:|---:|
| XLE | buy | 139,127.61 | +139,127.61 | -18,809.82 |
| XOM | buy | 136,835.96 | +136,835.96 | -18,547.56 |
| NVDA | buy | 140,302.11 | +140,302.11 | -17,467.64 |
| IWM | buy | 140,302.11 | +140,302.11 | 0.00 |
| GLD | sell | 144,549.10 | -144,549.10 | -678.73 |
| **Total** | | gross 701,116.89 | **412,018.69** | **-55,503.75** |

- Gross exposure: 701,116.89 (= longs 556,567.79 + shorts 144,549.10).
- Net exposure: 412,018.69 (= longs 556,567.79 − shorts 144,549.10) = account.net 412,018.69.
- Leverage (gross/NAV): 0.75. Open positions: 5. Realized PnL: -6,731.66. Fees paid: 2,713.33. Drawdown: 6.49%.

## Reconciliation result

PASS — cash + net exposure equals reported NAV within rounding (difference 0.00 IDR).

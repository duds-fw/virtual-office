# Standing Reconciliation — 2026-11-06 17:25

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1793957094761, date 2026-11-06)

## NAV reconciliation (cash + net exposure = NAV)

| Item | IDR |
|---|---:|
| Cash | 523,032.56 |
| Net exposure (signed position values) | 412,018.69 |
| Cash + net exposure | 935,051.25 |
| Reported NAV | 935,051.25 |
| Difference | +0.00 |

Result: **PASS** (within floating-point precision).

## Gross exposure

- Gross exposure: 701,116.89 (= sum of |valueIdr|; matches `account.gross`)
- Leverage: 0.7498 (= gross / NAV; matches `account.leverage`)
- Open positions: 5 (limit 6)
- Trades today: 2 (limit 20)

## Position breakdown (signed)

| Symbol | Market | Side | Value IDR | Signed contribution | Unrealised PnL |
|---|---|---|---:|---:|---:|
| XLE | etfs | buy | 139,127.61 | +139,127.61 | -18,809.82 |
| XOM | equities | buy | 136,835.96 | +136,835.96 | -18,547.56 |
| NVDA | equities | buy | 140,302.11 | +140,302.11 | -17,467.64 |
| GLD | etfs | sell | 144,549.10 | -144,549.10 | -678.73 |
| IWM | etfs | buy | 140,302.11 | +140,302.11 | 0.00 |
| **Net** | | | **701,116.89 (gross)** | **412,018.69** | **-55,503.75** |

## PnL reconciliation

| Item | IDR |
|---|---:|
| Realised PnL (gross of fees) | -6,731.66 |
| Fees paid | -2,713.33 |
| Unrealised PnL | -55,503.75 |
| Total PnL | -64,948.75 |
| Capital | 1,000,000.00 |
| NAV (capital + total PnL) | 935,051.25 |
| Drawdown | 6.49% |

Cross-check: 1,000,000.00 - 64,948.75 = 935,051.25 = reported NAV. **PASS**.

## Risk state

- Kill switch: off
- Max drawdown limit: 25.00% (current 6.49%)
- Max leverage: 2.00 (current 0.75)
- Max gross exposure: 100.00% (current 74.98%)

## Notes

- No open orders besides historical fills; all 5 open positions have matching filled orders in the snapshot.
- GLD is the only short exposure; all other positions are long.
- No anomalies detected in cash + net exposure vs NAV.

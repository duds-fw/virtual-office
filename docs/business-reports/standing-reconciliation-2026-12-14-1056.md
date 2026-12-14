# Standing settlement patrol — reconciliation — 2026-12-14 10:56

**Task:** task_x26oo7 (owner fin)
**Source:** `/home/stocks/state/business-snapshot.json` (generated 2026-12-14).

## Account (IDR)

| Measure | Value |
|---|---|
| Net asset value | 908,844.51 |
| Cash | 1,047,469.32 |
| Open position value | 684,050.38 |
| Gross exposure | 684,050.38 |
| Net exposure | -138,624.81 |
| Leverage | 0.76x (limit 2.0x) |
| Realised P&L | -83,470.68 |
| Fees paid | 11,643.90 |
| Unrealised P&L | +3,959.09 |
| Open positions | 5 |
| Drawdown | 9.12% vs 1,000,000 peak (limit 25%) |

## Deterministic checks (snapshot figures)

All consistent:

1. NAV = cash + net exposure — 908,844.51 = 908,844.51.
2. Sum of 5 position values = 684,050.38 = snapshot gross.
3. Position count 5 = snapshot openPositions.
4. All 5 positions priced; no stale-mark flag.
5. Drawdown 9.12% within 25% limit.

## Order-to-fill settlement

- 30 orders, 30 fills, 30 with status `filled`.
- Filled orders without a matching fill: 0.
- Trades today: 0; no new fills to settle.

## Findings

No cash or position mismatch. Book, ledger and fills agree; every filled order settled. No figure was changed. No action required; reconcile on next fill.
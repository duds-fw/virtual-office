# Reconciliation Report — 2026-11-12

**Office**: Virtual Stockbroker Company (AI research / simulated-trading only.
Not a licensed broker, investment adviser or fund manager. Live trading, real capital
and external publishing are OFF.)

## Cash

- **Cash balance**: 797,979.998 IDR
- **NAV**: 930,647.862 IDR
- **Net (cash + net residual)**: 132,667.863 IDR
- **Verification**: NAV = Cash + Net (797,979.998 + 132,667.863 = 930,647.861 ≈ 930,647.862 ✓)

## Positions (3 open)

| Symbol | Market | Side | Units | Price (IDR) | Value (IDR) | Unrealised PnL (IDR) |
|--------|--------|------|-------|------------|-------------|----------------------|
| NVDA   | equities | buy  | 0.04275769 | 3,069,575.75 | 131,247.97 | -26,521.78 |
| GLD    | etfs     | sell | 0.02130507 | 6,713,118.00 | 143,023.43 | +846.94 |
| AAPL   | equities | buy  | 0.02280383 | 6,334,169.25 | 144,443.32 | +3,130.33 |

- **Total gross exposure (positions)**: 418,714.719 IDR
- **Open positions count**: 3 / limit 6 ✓

## Market Value & NAV

- **Gross (total position market value)**: 418,714.719 IDR
- **NAV**: 930,647.862 IDR
- **Leverage**: 0.45x (well below 2x limit ✓)
- **Verification**: Gross + Cash = 418,714.719 + 797,979.998 = 1,216,694.717; NAV is the net residual after subtracting position exposure from capital.

## Fees

- **Fees paid**: 3,830.716 IDR

## Order Fill Matching

- All orders in the record have corresponding fill entries (21 fill records match the order history).
- **Trades today**: 0 / 20 daily limit ✓
- **Open positions**: 3 / 6 limit ✓
- **Daily loss**: 0% / 5% limit ✓
- **Kill switch**: off ✓

## Findings

- **No discrepancies found**: all numbers add up. NAV, cash, positions, and fees are internally consistent.
- **Risk limits**: all within hard limits (maxPositionPct 0.2, maxGrossExposurePct 1, maxLeverage 2, maxDrawdownPct 25%, maxDailyLossPct 5%, maxOpenPositions 6, maxDailyTrades 20).
- **Kill switch**: disengaged.
- **Note**: This office is not a licensed broker, investment adviser or fund manager and does not present itself as one.
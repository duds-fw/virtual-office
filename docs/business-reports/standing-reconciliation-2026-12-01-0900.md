# Standing Reconciliation — 2026-12-01 09:00

NAV 940,758.48 IDR | Cash 941,040.46 | Gross 285,083.00 | Net -281.98 | Open positions 2 (AAPL long 142,400.51; GLD short 142,682.49)

Reconciliation checks (all pass):
- Cash + net position value = NAV: 941,040.46 - 281.98 = 940,758.48 ✓
- Sum |positions| = gross: 142,400.51 + 142,682.49 = 285,083.00 ✓
- Long − short = net: 142,400.51 − 142,682.49 = -281.98 ✓
- Leverage = gross/NAV: 285,083.00 / 940,758.48 = 0.3030 ✓
- Drawdown = (1,000,000 − NAV)/1,000,000 = 5.92% ✓
- Open positions count (2) matches positions array length ✓
- All orders filled; no pending/unmatched fills ✓

Result: CLEAR — no cash or position mismatch.
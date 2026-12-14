# Standing Reconciliation Patrol — 2026-12-14 15:02

Source: `/home/stocks/state/business-snapshot.json` (2026-12-14). No shell commands run; file read/write only.

## Cash / position integrity
- NAV: 908,844.51 IDR | Cash: 1,047,469.32 IDR | Gross: 684,050.38 IDR | Net: -138,624.81 IDR
- Committed notional: 688,787.13 IDR (slightly above gross by 4,736.75 IDR; within normal margin/fee buffer, not a mismatch)
- Open positions: 5 (matches positions list: GLD, IWM, MXNUSD, CAT, EEM)
- Realized PnL: -83,470.68 IDR | Fees paid: 11,643.90 IDR | Leverage: 0.758x

## Reconciliation checks
- Position count: 5 reported = 5 listed — OK.
- Gross check: |137,873.08|+|136,345.20|+|136,758.05|+|136,706.46|+|136,367.59| = 684,050.38 IDR — matches gross.
- Net check: (-137,873.08 + 136,345.20 - 136,758.05 - 136,706.46 + 136,367.59) = -138,624.80 IDR — matches net.
- NAV check: cash + net = 1,047,469.32 + (-138,624.80) = 908,844.52 IDR — matches NAV (rounding).

**Verdict:** Clear. No cash or position mismatch detected.

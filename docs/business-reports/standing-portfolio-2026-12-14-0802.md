# Standing portfolio patrol — 2026-12-14 08:02 UTC

Sources: `/home/stocks/state/business-snapshot.json`, `/home/stocks/state/business-market.json`. No shell commands run; file-read only.

## Capital
- NAV 908,844.51 IDR (from 1,000,000 IDR simulated start; -9.12% drawdown). Cash 1,047,469.32 IDR. Realized P&L -83,470.68 IDR, fees 11,643.90 IDR.

## Exposure
- Gross 684,050.38 IDR (75.3% of NAV, limit 100%). Net -138,624.81 IDR. Leverage 0.76x (limit 2x). 5/6 positions open (1 slot free).
- Standing positions (5): GLD sell, IWM buy, MXNUSD sell, CAT sell, EEM buy. Market data: 50 instruments, 0 gaps, all tradable.

## One risk
- Open-position slots nearly full (5/6, 83% of cap) while position-level notionals are null in snapshot — concentration per name cannot be verified from the snapshot alone.

## One opportunity
- XMRUSD led 1d movers (+8.05%, last 372.08; XMR market) with a promoted XMRUSD strategy in place — momentum is present but any add must pass risk-engine sizing and the 6-position cap.

## One action
- Keep the 1 remaining slot reserved; do not open a new position until a risk-engine check confirms size within 20% NAV and the slot/count limits, and refresh position-level notional fields in the snapshot for verifiable concentration.

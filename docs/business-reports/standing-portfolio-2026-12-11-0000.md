# Standing portfolio patrol (2026-12-11)

- Capital (seed): 1,000,000 IDR (simulated). Current NAV ~905,991 IDR; cash ~1,042,014 IDR; realized PnL ~ -83,471 IDR; fees paid ~10,538 IDR.
- Exposure: 1 open position (GLD, ETFs, short/sell position 0.020987749 units @ ~6.481M IDR/unit, value ~136,023 IDR). Gross exposure ~15.0% of NAV (leverage ~0.15x). Book is mostly cash.
- One risk: Concentrated single-asset exposure in GLD (and recent strategy churn visible in orders/promotions history) means a sharp GLD move can drive drawdown; current drawdown ~9.4% vs 25% limit (headroom exists but watch).
- One opportunity: High cash balance (~1.04M IDR) allows selective re-entry if promoted strategies (GLD/AAPL/IWM/XMRUSD variants) produce fresh signals while staying within 20% single-instrument and 6-position limits.
- One action: Run `node business-desk.js run` (or desk sweep) during next intake to refresh market data and re-evaluate promoted strategies; verify no orphan/unbacked risk before adding exposure.

Standing reconciliation 2026-12-14 10:16

Source: `/home/stocks/state/business-snapshot.json`

Checks:
- NAV 908,844.51 = cash 1,047,469.32 + net exposure -138,624.81; gross 684,050.38 = sum of 5 position values; units x price ties for all 5.
- committedNotional 688,787.13 = sum of units x avgPrice (cost basis); leverage 0.76x = committed/NAV; drawdown 9.12% vs peak.
- Cash rebuild: 1,000,000 + realised PnL -83,470.68 - fees 11,643.90 - cost basis 688,787.13 = 1,047,469.32; cash ties.
- 30 orders = 30 fills, all filled, each fill references an order; openPositions 5 = positions length.
- Position/fill mismatch: GLD fills net -0.000693 units vs position -0.021998 (delta -0.021305 units, ~IDR 133,529); AAPL fills net -0.022804 units vs no open position (~IDR 147,394); NVDA fills net -0.042758 units vs no open position (~IDR 135,009). IWM, MXNUSD, CAT, EEM, XMRUSD, XOM tie out.

Result: cash reconciles; position mismatch on GLD, AAPL and NVDA (~IDR 415,932 total) between the fill ledger and open positions.
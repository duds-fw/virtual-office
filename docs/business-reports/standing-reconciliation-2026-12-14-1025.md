Standing reconciliation 2026-12-14 10:25

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1797214948837)

Checks:
- NAV 908,844.51 = cash 1,047,469.32 + net exposure -138,624.81; gross 684,050.38 = sum of 5 position values; units x price ties for all 5.
- committedNotional 688,787.13; leverage 0.76x = committedNotional / NAV; drawdown 9.12% vs peak; openPositions 5 = positions length.
- 30 orders = 30 fills, all filled, each fill references an order.
- Position/fill replay: IWM, MXNUSD, CAT and EEM tie to fills; XMRUSD and XOM net to zero.

Mismatches (fill ledger vs open positions):
- GLD: fills net -0.000693 units vs position -0.021998 (delta -0.021305 units, ~IDR 133,529).
- AAPL: fills net -0.022804 units vs no open position (~IDR 147,394).
- NVDA: fills net -0.042758 units vs no open position (~IDR 135,009).
Total ~IDR 415,932.

Cash: account.cash 1,047,469.32; no independent cash ledger in snapshot beyond account fields; NAV ties to cash + net exposure, so cash is not flagged.

Result: cash not flagged; position mismatch on GLD, AAPL and NVDA (~IDR 415,932 total) between the fill ledger and open positions.
# Trade, Position and Cash Reconciliation — 2026-10-29

## Account
- Owner capital: IDR 1,000,000 (simulated).
- NAV: IDR 1,082,557.43
- Cash: IDR 554,198.53
- Gross market value: IDR 528,358.89 (= 48.8% of NAV)
- Net market value: IDR 528,358.89
- Leverage: 0.49x
- Realised PnL: IDR 56,295.69
- Fees paid: IDR 1,194.40
- Drawdown: 6.01%
- Open positions: 3

## Positions (mark-to-market)
| Symbol | Market | Side | Units | Price (IDR) | Value (IDR) | Unrealised PnL (IDR) |
|---|---|---|---|---|---|---|
| JPM | equities | buy | 0.0375 | 5,428,800 | 203,580.00 | +143,580.00 |
| XLE | etfs | buy | 0.1483 | 1,095,200 | 162,389.45 | -97,285.62 |
| XOM | equities | buy | 0.0558 | 2,912,320 | 162,389.45 | -18,838.24 |
Sum of position values = IDR 528,358.89, which ties to gross; cash + gross = NAV within rounding (IDR 1,082,557.43). No break.

## Orders and fills
Seven orders in the ledger, all status "filled"; seven matching fill records exist (one per order). ids:
ord_mvtj4m88003 -> fil_mvtj4m88004 (XOM buy)
ord_mvtj4m65001 -> fil_mvtj4m65002 (XLE buy)
ord_mvsg6886001 -> fil_mvsg6886002 (JPM sell)
ord_mvseyvfn003 -> fil_mvseyvfn004 (XOM buy)
ord_mvseyver001 -> fil_mvseyver002 (XLE buy)
ord_mvsew8ai017 -> fil_mvsew8ai018 (XLE buy)
ord_mvsew86v015 -> fil_mvsew86v016 (JPM buy)
Every order has a matching fill. No orphan order or fill.

## Findings
1. `risk.tradesToday` reads 0 while the ledger holds 7 filled orders dated 2026-10-29; the daily trade counter is stale/wrong. Reported here, not edited (limits are enforced in code by risk-engine.js).
2. JPM position has no promoted strategy behind it (harness / null rule); flagged for compliance and risk review; engine refused no risk-reducing order, only refused non-risk-reducing orders where applicable.
3. No numeric breaks in cash/position/NAV accounting this run.

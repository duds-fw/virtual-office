# Standing reconciliation — 2026-11-25 01:42

Source: `/home/stocks/state/business-snapshot.json` (generatedAt 1795570929852). Method: independent read-only arithmetic over positions, orders and fills; |Δ| < 1e-9 treated as floating-point, not a break.

## NAV bridge (IDR)
- Capital: 1,000,000.000000000
- Realised P&L: -63,738.224991430
- Fees paid: -6,919.480564494
- Unrealised P&L: -1,198.044191054 (AAPL -2,236.610953130; GLD +1,038.566762076)
- Computed NAV (capital + realised - fees + unrealised): 928,144.250253022
- Stated `account.nav`: 928,144.250253022
- Difference: ~-4.0e-10 — floating-point.
- Cross-check `cash + net` = 928,144.250253022 (Δ ~5.7e-14).

## Cash bridge from fills (IDR)
- Sell proceeds, Σ(units × priceIdr) over 13 sells: 1,700,035.522760378.
- Buy cost, Σ(units × priceIdr) over 15 buys: 1,759,704.759486465.
- Net fill flow: -59,669.236726087.
- Fees: -6,919.480564494; independent check 0.002 × (sells + buys) = 6,919.480564494 (Δ ~1e-15).
- Computed cash (capital + net fill flow - fees): 933,411.282709419.
- Stated `account.cash`: 933,411.282709419; Δ ~-4.0e-10 — floating-point.
- Realised P&L (-63,738.22) is closed-trade P&L, not cash flow; it need not equal net fill flow, and both bridges close independently.

## Positions and exposure
- Gross: AAPL 138,610.768554823 + GLD 143,877.801011221 = 282,488.569566044 vs stated 282,488.569566044 (Δ ~1.7e-11).
- Net: AAPL long 138,610.768554823 − GLD short 143,877.801011221 = -5,267.032456397 vs stated -5,267.032456397 (Δ ~-3e-12).
- Leverage gross/nav = 0.304358476 vs stated 0.304358476.
- Drawdown (capital − nav)/capital = 0.071855750 vs stated 0.071855750.
- Position count: 2 entries in `positions` vs `account.openPositions` 2 — match.

## Fills vs orders
- Orders: 28, all `status: filled`. Fills: 28.
- Every `fill.orderId` maps 1:1 to an order id; no orphan or duplicate fills.

## Non-numeric defect
- All 28 fills carry `currency: "USD"` beside IDR-denominated `priceIdr` (e.g. `fil_mwu2xtwj002`: priceIdr 5,883,337.14, currency USD). Capital, account and orders are IDR; the label is wrong but has no numeric effect on the bridges above.

Verdict: RECONCILED
Read-only patrol: no state changed; simulated book only, live trading and real capital off.

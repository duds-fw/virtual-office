# Standing reconciliation — 2026-11-25 07:52

Source: `/home/stocks/state/business-snapshot.json`, generatedAt `1795593129858`. All money IDR. Deltas ≤1e-9 are float residue, not breaks.

## NAV bridge

| Component | Value |
|---|---:|
| capital | 1,000,000.000000000000 |
| realised P&L | −63,738.224991430330 |
| fees paid (subtracted) | −6,919.480564493683 |
| unrealised P&L (AAPL −201.20054166931698; GLD +4,255.091505926049) | +4,053.890964256732 |
| derived NAV | 933,396.185408332719 |
| stated `account.nav` | 933,396.185408333100 |
| difference | −3.81e−10 |

## Cash bridge from fills

| Component | Value |
|---|---:|
| sell proceeds (13 fills) | 1,700,035.522760377514 |
| buy cost (15 fills) | −1,759,704.759486464530 |
| net trade flow | −59,669.236726087016 |
| fees paid (subtracted) | −6,919.480564493683 |
| derived cash = capital + flow − fees | 933,411.282709419302 |
| stated `account.cash` | 933,411.282709419700 |
| difference | −3.99e−10 |

Realised P&L (−63,738.22) is lot-basis, not cash flow; it is not expected to equal net trade flow − fees (−66,588.72).

## Gross, net, counts

- Gross = AAPL 140,646.17896628432 + GLD 140,661.27626737094 = **281,307.455233655260**; stated `account.gross` 281,307.4552336553; Δ −4.0e−11.
- Net = long 140,646.17896628432 − short 140,661.27626737094 = **−15.09730108661662**; stated `account.net` −15.097301086614607; Δ −2.0e−12.
- NAV cross-check: cash 933,411.2827094197 + net −15.097301086614607 = 933,396.1854083331 = stated NAV exactly.
- Position count: `account.openPositions` 2 = `positions.length` 2 (AAPL buy 0.02179093985297899; GLD sell 0.023709775007278763).
- Fills vs orders: 28 fills, 28 orders; every order `status: "filled"`; 28 unique `fill.orderId` values map 1:1 to order ids; no orphan fill, no unfilled order.
- Fill notional (`units × priceIdr`) agrees with order `notionalIdr` for all 28; seed fills booked at 150,000 carry the same float residue.

## Non-numeric defect

All 28 fills declare `currency: "USD"` while pricing in `priceIdr` (e.g. `fil_mwu2xtwj002` at 5,883,337.14). The label contradicts the denomination; numeric reconciliation uses `priceIdr`, so there is no numeric break, but FX/currency consumers could misread the book.

Verdict: RECONCILED — every numeric bridge ties within 4e−10; only finding is the non-numeric USD label on IDR fills.
Read-only patrol: no state changed; simulated book only, live trading and real capital off.

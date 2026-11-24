# Standing settlement patrol — 2026-11-25 23:35

Source: `/home/stocks/state/business-snapshot.json`, generatedAt 1795556529804. Prior `/home/stocks/state/business-reconciliation.json` absent — no prior record to compare. Read-only: no state written.

## NAV bridge (IDR)

| Component | Value |
|---|---:|
| Capital | 1,000,000.000000000 |
| Realised P&L | -63,738.224991430 |
| Fees paid | -6,919.480564494 |
| Unrealised P&L (AAPL -2,236.610953130; GLD +1,038.566762076) | -1,198.044191054 |
| Expected NAV (sum of above) | 928,144.250253022 |
| Stated `account.nav` | 928,144.2502530223 |
| Difference | ~5e-13 (hand-sum residual) |

No break: difference far below the 1e-9 tolerance.

## Cash bridge from fills (IDR)

No explicit `ledger` array in the snapshot; the 28 fills are used as the cash ledger, valued `units × priceIdr` (identical to the matching `order.notionalIdr`): 13 sells, 15 buys.

| Component | Value |
|---|---:|
| Capital | 1,000,000.000000000 |
| Sell proceeds | +1,700,035.522760377 |
| Buy cost | -1,759,704.759486465 |
| Fees paid | -6,919.480564494 |
| Expected cash | 933,411.282709419 |
| Stated `account.cash` | 933,411.2827094197 |
| Difference | ~5e-13 (hand-sum residual) |

No break. Cross-check: open-position cash effect = GLD short proceeds 144,916.367773297 − AAPL long cost 140,847.379507954 = +4,068.988265343, equal to unrealised − net and to cash − (capital + realised − fees).

## Positions and exposure

| Check | Derived | Stated | Difference |
|---|---:|---:|---:|
| Gross (sum absolute values) | 282,488.569566044 | 282,488.5695660438 | ~2e-13 |
| Net (long 138,610.768554823 − short 143,877.801011221) | -5,267.032456397 | -5,267.032456397457 | ~5e-13 |
| Open positions | 2 (`positions.length`) | 2 (`account.openPositions`) | 0 |

Gross/net derived from the two positions AAPL (buy, 138,610.768554823) and GLD (sell, 143,877.801011221).

## Findings (labelling, not numeric breaks)

1. All 28 fills carry `"currency": "USD"` next to IDR-denominated `priceIdr`, while capital and account balances are IDR. The cash bridge only ties when the field is ignored and `priceIdr` is read as IDR. Misleading label; fix belongs to the fill writer, not the arithmetic.
2. No prior `business-reconciliation.json` exists and no explicit `ledger` array is present in the snapshot; fill-level cash flow was reconstructed, so this patrol cannot compare against a previous settlement record.
3. The snapshot carries no per-fill fee field; fees were taken solely from `account.feesPaid`, so fee allocation per fill remains unverified.

Verdict: RECONCILED — all four numeric bridges tie within floating-point tolerance; the USD/IDR label mismatch is recorded as a finding, not a break.

Read-only patrol: no state changed; simulated book only, live trading and real capital off.

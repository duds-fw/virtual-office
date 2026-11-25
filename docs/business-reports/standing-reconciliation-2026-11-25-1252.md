# Standing reconciliation — 2026-11-25 12:52

Source: `/home/stocks/state/business-snapshot.json`, `generatedAt` `1795611129857`. Independent re-derivation from this snapshot only.

## NAV bridge (IDR)

| Component | Value |
|---|---|
| Capital | 1,000,000.000000000 |
| Realised P&L | -63,738.224991430 |
| Fees paid | -6,919.480564494 |
| Unrealised P&L | +4,053.890964257 |
| └ AAPL | -201.200541669 |
| └ GLD | +4,255.091505926 |
| Derived NAV | 933,396.185408333 |
| Stated `account.nav` | 933,396.1854083331 |
| Difference | ~3e-10 (floating point) |

## Cash bridge from fills (IDR)

| Component | Value |
|---|---|
| Sell proceeds (13 fills) | 1,700,035.522760377 |
| Buy cost (15 fills) | -1,759,704.759486465 |
| Net trade cash | -59,669.236726087 |
| Fees paid | -6,919.480564494 |
| Capital | 1,000,000.000000000 |
| Derived cash | 933,411.282709419 |
| Stated `account.cash` | 933,411.2827094197 |
| Difference | ~5e-10 (floating point) |

Fill notionals reproduced from `units × priceIdr` match the order `notionalIdr` values.

## Positions, gross and net (IDR)

- AAPL long value 140,646.178966284; GLD short value 140,661.276267371.
- Derived gross 281,307.455233655 vs stated `gross` 281,307.4552336553 — diff ~4e-11.
- Derived net (long − short) -15.097301087 vs stated `net` -15.097301086614607 — diff <1e-9.
- Derived leverage `gross / nav` 0.301380549472239 vs stated 0.30138054947223897 — diff ~0.
- Positions array length 2 vs `account.openPositions` 2 — diff 0.

## Counts and pairing

- Fills 28 vs orders 28 — diff 0; all orders `status: "filled"`.
- 13 sell / 15 buy fills; each `fill.orderId` maps 1:1 to an order id; no orphan or duplicate.

## Non-numeric defect

All 28 fills carry `currency: "USD"` beside IDR-denominated `priceIdr`. This is a labelling defect only: no numeric drift, and the IDR arithmetic above reconciles.

Differences at ~1e-9 or below are floating-point noise, not accounting breaks.

**Verdict: RECONCILED**

Read-only patrol: no state changed; simulated book only, live trading and real capital off.

# STANDING EXECUTION-BOOK REPORT — 2026-11-13 04:17

Source: /home/stocks/state/business-snapshot.json (`date` 2026-11-13, `generatedAt` 1794514649922).
Cross-checked `docs/business-reports/exchange/strategies/` (9 records) and `.../verdicts/` (6) — the
promotion register, no order/fill/fee data. No shell command run; all figures read or ratio'd from the snapshot.

## ORDER / FILL LEDGER
18 orders, 18 fills, 1:1 by `orderId`; all 18 orders `status: "filled"` — no order without a fill, no fill
without an order. Every fill is full-size at the order's own `priceIdr` (units and price identical
order→fill), so the files carry **no slippage and no spread figure**; none is inferred.
Last 6 orders by `createdAt`, newest first — order / symbol / side / notional IDR / matched fill:
1. `ord_mwd8hwod005` AAPL buy 140,847.38 → `fil_mwd8hwod006` @ 6,463,575.25 × 0.02179093985297899
2. `ord_mwd8hwme003` AAPL sell 147,394.27 → `fil_mwd8hwme004` @ 6,463,575.25 × 0.022803830513232964
3. `ord_mwbrmhnn001` XOM sell 136,096.14 → `fil_mwbrmhnn002` @ 2,970,657.14 × 0.045813480147741524
4. `ord_mw9t6cic001` AAPL buy 141,312.99 → `fil_mw9t6cic002` @ 6,196,897 × 0.022803830513232964
5. `ord_mw5whdjb015` IWM sell 141,937.98 → `fil_mw5whdjb016` @ 4,953,427 × 0.028654500576201256
6. `ord_mw5whdin013` XLE sell 139,343.69 → `fil_mw5whdin014` @ 1,115,322 × 0.12493583702277021

## DESK DECISIONS
3 entries, all `action: "skipped"`, none `"blocked"`: `IWM-mean_reversion-entry1-5-period10` / IWM —
below the notional floor; `JPM-mean_reversion-entry1-5-period10` / JPM — below the notional floor;
`AAPL-trend-fast10-slow20` / AAPL — already at target. Nothing skipped is hidden. The two floor skips
carry no notional, so the shortfall size is not recoverable here; the floor is `minNotionalIdr` 5,000 and
the smallest executed order was 5,383.52 IDR (`ord_mw1i3kdg001`), consistent with it.

## COST
`feesPaid` 4,407.1988202598195 IDR vs `realizedPnl` −36,895.632838392994 IDR: fees are **11.9% of the
realised P&L magnitude** (4,407.20 / 36,895.63), 0.47% of NAV (938,406.05), 0.44% of the 1,000,000 capital.
The snapshot does not say whether fees are netted into `realizedPnl`, so 11.9% is the reported ratio, not a
proven incremental drag. High-turnover rules do **not** pay for themselves at this result: realised P&L is
negative, so 4,407 IDR of trading cost was not covered by realised gains. The heaviest `turnoverPct`
strategies — IWM 109.23, JPM 87.18, NVDA 79.53, GLD 36.33 (share of capital) — traded most and the desk
still realised −36,896 IDR. No per-strategy fee attribution exists, so none can be charged individually.

## RISK-ENGINE RESPECT
Every order carries `riskApproval` with `warnings: []`. All 12 opening orders (`reduceOnly` null or false)
were pre-cleared: `checkedAt` ≤ `createdAt` on every one. All 6 risk-reducing orders (`reduceOnly: true` —
`ord_mwd8hwme003`, `ord_mwbrmhnn001`, `ord_mw5whdjb015`, `ord_mw5whdin013`, `ord_mw2yqwkb005`,
`ord_mw0eheuq001`) filled; none blocked, each with `postPositionPctOfNav` 0.

## ANOMALIES
- Duplicate / orphan: none — 18 orders ↔ 18 fills, 1:1.
- Oversized vs the 20% NAV order cap: none. Largest `orderPctOfNav` 0.15013 (`ord_mvy7m2pa007`);
  largest `postGrossPctOfNav` 0.74959 (`ord_mw4fm4yh011`) vs the 1.0 gross cap; `postLeverage` 0.74959 vs 2.0.
- Same-instant round trip, not a duplicate: `ord_mwd8hwme003` (AAPL sell, 1794468977510) and
  `ord_mwd8hwod005` (AAPL buy, 1794468977581) — 71 ms apart, opposite sides, both at the identical price
  6,463,575.25, i.e. `AAPL-trend-fast10-slow20` flipping sign then re-entering: ~288,242 IDR two-way
  turnover in 71 ms at one price. The buy is 4.4% smaller (0.02179094 vs 0.02280383 units); the sell closed
  exactly the 0.022803830513232964 units bought by `ord_mw9t6cic001` at 6,196,897.
- Out-of-order: the `orders` array is not in `createdAt` order (`ord_mw9t6cic001` sits 4th with the
  15th-newest timestamp) — presentation only; execution order is sound, `checkedAt` ≤ `createdAt` throughout.

**VERDICT:** Execution is clean — 18/18 orders filled 1:1 at full size, zero risk warnings, no oversized or
duplicate order, all 3 skips reported — but the book is losing money: 4,407 IDR of fees on a 36,896 IDR
realised loss means the high-turnover rules are not paying for themselves.

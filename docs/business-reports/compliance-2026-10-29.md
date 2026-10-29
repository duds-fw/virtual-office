# Compliance Report — 2026-10-29 (internal)

This office is **not a licensed broker** and does not present itself as one. This report checks the office's own rules only.

## Orders placed today (7, all filled)

| ID | Symbol | Side | Notional IDR | Risk approval carried |
|---|---|---|---|---|
| ord_mvsew86v015 | JPM | buy | 80,000 | none; order 8.00% NAV, post pos 8.00%, post gross 8.00%, tradesToday 0 |
| ord_mvsew8ai017 | XLE | buy | 149,976 | none; 15.00%/15.00%/23.00%, trades 1 |
| ord_mvseyver001 | XLE | buy | 99,355 | none; 8.66%/15.00%/41.59%, trades 2 |
| ord_mvseyvfn003 | XOM | buy | 172,128 | none; 15.00%/15.00%/56.60%, trades 3 |
| ord_mvsg6886001 | JPM | sell | 76,296 | warning `near_max_position` (JPM near 20% limit); reduceOnly; post pos 19.96%, gross 49.97%, trades 4 |
| ord_mvtj4m65001 | XLE | buy | 10,344 | none; 0.96%/15.00%/47.96%, trades 5 |
| ord_mvtj4m88003 | XOM | buy | 9,100 | none; 0.84%/15.00%/48.81%, trades 6 |

All carried measured riskApproval blocks (orderPctOfNav/postPositionPctOfNav/postGrossPctOfNav). Kill switch false; leverage 0.488 < 2; drawdown 6.01% < 25%.

## Orders refused today

None recorded in the snapshot (no cancelled/refused orders). Refusal log not evidenced.

## Orders opening risk without a promoted strategy (compliance: none allowed)

- ord_mvsew86v015 (JPM buy, reason "harness", source office): opened risk with **no strategy id** -> violation.
- ord_mvtj4m65001 / ord_mvseyver001 / ord_mvsew8ai017 (XLE buys via `desk_promoted`): `desk_promoted` has status promoted but `promotedAt=null`, `promotedBy=null`, no metrics/validation -> not a validly promoted strategy -> openings not substantiated.

Correctly substantiated: ord_mvseyvfn003 and ord_mvtj4m88003 (XOM via `XOM-trend-fast10-slow30`, promoted by quality_assurance, OOS Sharpe 2.409, MD 22.66%).

## Gaps found

1. `risk.tradesToday = 0` contradicts 7 filled orders; daily trade counter stale/unreconciled.
2. `desk_promoted` strategy marked promoted without promotion provenance (promotedAt/promotedBy null, no metrics/validation) — 3 XLE buys rest on it.
3. JPM `harness` buy opened risk with no promoted strategy.
4. `reduceOnly` is null (not boolean) on 3 opening buys — incomplete audit metadata.
5. No refused-order trail in the snapshot; cannot evidence refusals.
6. Fills recorded `currency: USD` while amounts/notional are IDR-denominated — unit labelling mismatch.

Recommendation: reconcile trade counter; validate strategy promotion metadata before desk use; block risk-opening orders lacking a promoted strategy id.
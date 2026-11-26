# Standing compliance patrol — 2026-11-26 19:22 (office clock)

Verdict: No live limit breach and no new refusals or orders; the historical evidence gap flagged at 19:13 is unchanged.

Source: `state/business-snapshot.json` only (generatedAt 1795692129976). Bounds: live trading OFF, real capital OFF, external publishing OFF; the company is not a licensed broker or adviser.

## Refusals and orders
- Refusal count 0, reasons: none recorded (`refusals: []`). Risk-reducing orders were not blocked: all 11 recorded `reduceOnly` exits are filled.
- Trades today 0 against the 20 trades/day cap; no order today worth noting. All 28 recorded orders are filled; four historical "orphan exit" reasons are not refusals.

## Live limits (as enforced in code)
- One instrument ≤20% of NAV: AAPL 142,113.82 and GLD 142,395.23 IDR, about 15.2% each.
- Whole book ≤100% of NAV: gross 284,509.04 IDR on NAV 933,129.87 (~30.5%). Leverage 0.305x vs 2x; drawdown 6.69% vs 25%; day loss -281.41 IDR (~0.03%) vs 5%.
- Open positions 2 vs at most 6; trades today 0 vs 20. Largest recorded order notional is ~15.2% of NAV vs the one-order 20% cap. Kill switch false.

## Approval and strategy evidence
- All 28 recorded orders carry a `riskApproval` record with `warnings: []`; none shows a risk-engine block.
- Both open positions have promoted-strategy backing in the snapshot: AAPL via `AAPL-trend-fast10-slow20` (status promoted), GLD via `GLD-momentum-lookback30-threshold0` and `-02` (both promoted).
- Unchanged from 19:13: 16 of 17 historical risk-opening orders (`reduceOnly: false`) lack on-order promotion proof (`backingStrategy` / `strategyPromotedAt`); only the GLD opening order at line 41 records it. This is a proof gap, not a proven unbacked open.
- Unchanged from 19:13: all 11 `reduceOnly` exits omit `orderPctOfNav` from the measured risk approval. Exits remain filled and within the other recorded checks, but the order-size measurement is not recorded for them.

No change was made to trading state; no test or git action was run by this patrol.

# Standing settlement patrol — 2026-11-24 20:52

**Result: CLEAR.** No cash or position mismatch found between scheduled intakes. Every figure below comes from `/home/stocks/state/business-snapshot.json`, `generatedAt` 1795524729795. All amounts are simulated IDR.

## Baseline checked
NAV 928,144.25; cash 933,411.28; gross 282,488.57; net -5,267.03; leverage 0.3044x; drawdown 7.19%; realised P&L -63,738.22; fees 6,919.48; open positions 2.

Positions: AAPL long 138,610.77 (14.93% of NAV, unrealised -2,236.61) and GLD short 143,877.80 (15.50% of NAV, unrealised +1,038.57). Gross = 138,610.77 + 143,877.80 = 282,488.57 and net = 138,610.77 - 143,877.80 = -5,267.03, tying exactly to the account. No orphan or duplicated position.

NAV bridge: capital 1,000,000 - realised 63,738.22 - fees 6,919.48 + unrealised -1,198.04 (-2,236.61 + 1,038.57) = 928,144.25. Zero residual.

Cash vs NAV: cash 933,411.28 = NAV 928,144.25 + 5,267.03, i.e. NAV less the net short (-5,267.03). Short-sale proceeds are held as cash, so cash sits above NAV by precisely the net short magnitude. That is the expected sign for a net short book, not a discrepancy.

## Order/fill integrity
28 orders / 28 fills; every order is type `market` with status `filled`. Each order has exactly one distinct fill referencing its `orderId`, with matching symbol, side, units and price. No duplicate fill id, no fill without an order, no order without a fill. The newest fill remains `fil_mwu2xtwj002` (`ord_mwu2xtwj001`, GLD sell) at 2026-11-24T02:32:47Z. No new order or fill occurred since the prior intake.

## Fees
Only the aggregate `account.feesPaid` 6,919.48 is recorded. No fill carries a fee field, so per-fill fee attribution cannot be derived from this snapshot; none is invented here.

## Decisions
Seven decisions: six skipped — three "no entry signal" (XOM, IWM, XMRUSD) and three "already at target" (GLD twice, AAPL) — and one refused — CL, "data integrity: 30.9% of expected sessions missing". The separate `refusals` array is empty (`refusalCount: 0`); the CL refusal is recorded only under `decisions`.

## Currency label
Fills carry `currency: "USD"` while all amount fields are `*Idr` and `capital.currency` is `"IDR"` (the `account` object has no currency field). All amounts are treated as simulated IDR, no FX conversion is applied, and this label inconsistency is not classified as a cash mismatch.

## Not measurable
Per-fill fee allocation and any off-book settlement timing are outside the snapshot.

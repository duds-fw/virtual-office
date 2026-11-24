# Standing settlement patrol — 2026-11-24 18:52

**Clear report: no cash or position mismatch found.** Source: `/home/stocks/state/business-snapshot.json`, `generatedAt` 1795517529757. All amounts below are simulated IDR; no FX conversion was applied.

## What was checked

`account`: NAV 928,144.25; cash 933,411.28; gross 282,488.57; net −5,267.03; leverage 0.3044x; drawdown 7.19%; realised P&L −63,738.22; fees paid 6,919.48; 2 open positions.

Positions reconcile to the account: AAPL long 138,610.77 (14.93% of NAV, unrealised −2,236.61) and GLD short 143,877.80 (15.50% of NAV, unrealised +1,038.57). Gross = 138,610.77 + 143,877.80 = 282,488.57; net = 138,610.77 − 143,877.80 = −5,267.03; leverage = gross/NAV = 0.3044x. `openPositions: 2` matches the two records; there is no third or orphan position.

NAV bridge: 1,000,000 capital − 63,738.22 realised − 6,919.48 fees + (−1,198.04) unrealised = 928,144.25, closing to zero difference. Cash exceeds NAV by exactly 5,267.03 because the book is net short: short-sale proceeds sit in cash while the short is a negative mark in NAV, so cash = NAV + 5,267.03. This is expected, not a mismatch.

## Orders and fills

28 orders, all `status: filled` and `type: market`; 28 fills. Every fill has a distinct `id` and a distinct `orderId`: each order appears exactly once, with matching symbol, side, units and price, and no order is unfilled or doubly filled. The newest fill remains `fil_mwu2xtwj002` at 02:32:47Z (order `ord_mwu2xtwj001`, GLD sell). No new order or fill has occurred since the prior intake.

## Fees

Only the aggregate `feesPaid` 6,919.48 is present. Fills carry no fee field, so no per-fill fee attribution can be verified or inferred; none is claimed.

## Decisions

Seven recorded: six skipped — "no entry signal" (XOM, IWM, XMRUSD) and "already at target" (GLD twice, AAPL) — and one refused, CL: "data integrity: 30.9% of expected sessions missing". `refusals` is empty; the refusal appears only in `decisions`.

## Convention note

Fills label `currency: "USD"` while every amount field is `*Idr` and `capital.currency` is `"IDR"` (the `account` object has no currency field). Per the standing ruling, all amounts are treated as simulated IDR; the label is not counted as a mismatch.

## Not measurable

Per-fill fees and intraday cash movements cannot be reconstructed from one snapshot.

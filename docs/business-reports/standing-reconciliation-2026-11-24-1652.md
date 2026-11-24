# Standing settlement patrol — 2026-11-24 16:52

Snapshot: `/home/stocks/state/business-snapshot.json`, `generatedAt` 1795510329757. Source of every number below is that file only. All amounts are simulated IDR (`capital.currency: IDR`).

**CLEAR — no cash or position mismatch found in the current snapshot.**

## Account reconciliation

NAV 928,144.25; cash 933,411.28; gross exposure 282,488.57; net exposure -5,267.03; leverage 0.3044x; drawdown 7.19%; realised P&L -63,738.22; fees paid 6,919.48; open positions 2.

NAV composition ties exactly: 1,000,000 initial capital - 63,738.22 realised P&L - 6,919.48 fees + (-2,236.61 AAPL unrealised + 1,038.57 GLD unrealised) = 928,144.25.

Cash relates to NAV through the net book: cash - NAV = 933,411.28 - 928,144.25 = 5,267.03 = -net exposure. The book is net short by 5,267.03 because the GLD short credit (143,877.80) exceeds the AAPL long debit (138,610.77); the short side therefore lifts cash above NAV. Equivalently NAV = cash + net = 933,411.28 - 5,267.03 = 928,144.25. No residual.

## Positions and exposure

AAPL long 0.02179093985 units at 6,360,935.76 = 138,610.77 (14.93% of NAV), unrealised -2,236.61. GLD short 0.02370977501 units at 6,068,290.44 = 143,877.80 (15.50% of NAV), unrealised +1,038.57. Gross = 138,610.77 + 143,877.80 = 282,488.57; net = 138,610.77 - 143,877.80 = -5,267.03. Both agree with `account`, and `openPositions: 2` matches the two records. Each position is under the 20% limit.

## Orders, fills and fees

28 orders, all `status: filled`, all `type: market`; 28 fills. Every fill carries a distinct `orderId` matching one filled order, every fill ID is unique, and symbol, side, units and price agree in each pair. No duplicate, orphan or unfilled record. Newest fill remains `fil_mwu2xtwj002` (`ord_mwu2xtwj001`, GLD sell, at 1795487567779 = 02:32:47Z); the latest order `createdAt` is the same instant. Counts are unchanged at 28/28, so **no new order or fill occurred since the prior intake**.

Fees: only the aggregate `account.feesPaid` of 6,919.48 is present. Neither `orders` nor `fills` records a per-fill fee, so no fee is attributed to any fill here.

## Decisions and risk

Seven decisions: six skipped — three "no entry signal" (XOM fast10/slow30, IWM, XMRUSD) and three "already at target" (GLD momentum, AAPL, GLD +2%) — and one CL mean-reversion refusal with reason "data integrity: 30.9% of expected sessions missing". The `refusals` array is empty (`refusalCount: 0`); the CL item is a decision-level refusal. Risk: kill switch false, tradesToday 1, within all recorded limits.

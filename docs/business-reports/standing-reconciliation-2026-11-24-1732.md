# Standing settlement patrol — 2026-11-24 17:32

**Source:** `/home/stocks/state/business-snapshot.json`, `generatedAt` 1795512729740. All amounts below are simulated IDR.

**Clear report:** CLEAR — no cash or position mismatch found; every account identity closes exactly on the current snapshot.

## What was checked

NAV 928,144.25; cash 933,411.28; gross 282,488.57; net -5,267.03; leverage 0.3044x; drawdown 7.19%; realised P&L -63,738.22; fees paid 6,919.48. Starting capital 1,000,000 plus realised P&L (-63,738.22), plus unrealised P&L (-1,198.04 = AAPL -2,236.61 + GLD +1,038.57), less fees (6,919.48) equals 928,144.25 — NAV to the cent. Gross = 138,610.77 (AAPL) + 143,877.80 (GLD) = 282,488.57. Net = 138,610.77 - 143,877.80 = -5,267.03. Leverage = gross / NAV = 0.3044x. `openPositions` = 2 matches the two position records (AAPL long 14.93% of NAV, GLD short 15.50%; both under the 20% limit).

Cash exceeds NAV because the book is net short: cash 933,411.28 minus the 5,267.03 net short equals NAV 928,144.25; equivalently cash = NAV + |net|. A long consumes cash, a short credits it. That is the expected relation here, not a mismatch.

## Order/fill pairing

28 orders, every one `type: market` and `status: filled`; 28 fills. Each fill carries a distinct `orderId` matching exactly one order: no duplicate fill, no order filled twice, no orphan order or fill. The newest fill remains `fil_mwu2xtwj002` (order `ord_mwu2xtwj001`, GLD sell) at 02:32:47Z. No new order or fill occurred since the prior intake.

## Fees and decisions

Fees are recorded only as the account total 6,919.48; no fill has a per-fill fee field, so no per-fill fee attribution is asserted. Fill records are labelled `currency: "USD"` while all amount fields are `*Idr` and the book currency is IDR (`capital.currency: "IDR"`; the `account` object has no `currency` field); this report treats every amount as simulated IDR and applies no FX conversion. `refusals` is empty and `refusalCount` is 0.

Decisions number seven: six skipped — "no entry signal" ×3 (XOM-trend-fast10-slow30, IWM-mean_reversion-entry1-5-period10, XMRUSD-mean_reversion-entry2-period30) and "already at target" ×3 (GLD-momentum-lookback30-threshold0, AAPL-trend-fast10-slow20, GLD-momentum-lookback30-threshold0-02) — and one refused: CL-mean_reversion-entry1-period10, "data integrity: 30.9% of expected sessions missing". That refusal is a data-integrity decision, not a settlement refusal.

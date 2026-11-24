# Standing Execution-Book Patrol — 2026-11-24 18:22

**Mode: observation only.** No orders placed, no closes recommended on mark movement or loss duration. Source: `state/business-snapshot.json`, `generatedAt` 1795515729809. All capital is simulated IDR. Marks are **unchanged** from the 18:12 intake.

## Account

NAV 928,144.25; cash 933,411.28; gross 282,488.57 (30.44% of NAV); net -5,267.03; leverage 0.3044x; drawdown 7.19%; realised P&L -63,738.22; fees 6,919.48; 2 open positions; tradesToday 1; kill switch off.

## Open positions — every one

**AAPL** (equities, buy): 0.02179093985297899 units at 6,360,935.76 IDR = 138,610.77 IDR = **14.93% NAV**; unrealised -2,236.61. Backed by promoted `AAPL-trend-fast10-slow20`; latest decision `skipped — already at target`. **No close.** The loss is a mark move only, not a rule, risk-limit, data-integrity or strategy-backing failure.

**GLD** (etfs, sell): 0.023709775007278763 units at 6,068,290.44 IDR = 143,877.80 IDR = **15.50% NAV**; unrealised +1,038.57. Backed by promoted `GLD-momentum-lookback30-threshold0`; decision `skipped — already at target`. **No close.** This short is the closest measurable constraint: ~4.5 pp / 41,751.05 IDR below the 20% single-instrument cap — headroom, not a breach.

## Hard-limit audit

One instrument ≤20% (max 15.50%); whole book 30.44% ≤100% (gross and leverage 0.3044x ≤2x); drawdown 7.19% ≤25%; 2 ≤6 positions; 1 ≤20 trades/day; no new order. The **5% one-day loss ceiling is NOT measurable from this snapshot** and is not declared clear; stale per-order `dailyChangePct` fields are rejected as a proxy.

## Book activity

28 orders / 28 fills; no new order or fill, newest still `fil_mwu2xtwj002` at 02:32:47Z. Seven decisions: six `skipped`, one `refused` (CL — data integrity: 30.9% of expected sessions missing). Fresh five-entry promotion batch present. Carry-forward order `ord_mwu2xtwj001` is a GLD sell marked `reduceOnly:false` — risk-increasing, not a risk-reducing exit, and not fresh; not treated as an exit signal.

## Watch item

NVDA is an untradable data-integrity failure (31.5% move beyond its 0.3 limit), but there is **no NVDA position or decision** — monitor only; it adds no new book risk. No position qualifies for a rule- or risk-grounded close.

# Standing execution-book patrol — 2026-11-24 18:42

**Observation only. No trades placed; no strategy retirement recommended.** Source: `/home/stocks/state/business-snapshot.json`, generatedAt 1795516929789. All capital simulated IDR.

## Book state

NAV 928,144.25; cash 933,411.28; gross 282,488.57 (30.44% of NAV); net -5,267.03; leverage 0.3044x; drawdown 7.19%; realised P&L -63,738.22; fees 6,919.48. Two open positions, tradesToday 1, kill switch off. Marks are unchanged from the 18:32 intake.

## Every open position

1. **AAPL buy** — 0.02179093985297899 units at 6,360,935.76 IDR = 138,610.77 IDR = **14.93% NAV**, unrealised -2,236.61. Backed by promoted `AAPL-trend-fast10-slow20`; latest decision is "skipped — already at target". **Do not close.** No rule, limit or integrity breach; strategy backing intact.
2. **GLD sell** — 0.023709775007278763 units at 6,068,290.44 IDR = 143,877.80 IDR = **15.50% NAV**, unrealised +1,038.57. Backed by promoted `GLD-momentum-lookback30-threshold0`; decision "skipped — already at target" (the promoted `-02` variant likewise). **Do not close.** This is the closest measurable constraint: 4.50 pp / 41,751.05 IDR below the 20% single-instrument cap, not a breach.

## Limits and activity

Whole-book gross 30.44% vs 100% cap; leverage 0.3044x vs 2x; drawdown 7.19% vs 25%; 2 of 6 positions; 1 of 20 daily trades; newest order notional 0.55% NAV vs 20% cap. The 5% one-day loss ceiling is **not measurable** from this snapshot: no same-day opening NAV is provided, and stale `dailyChangePct` values inside historical order risk approvals are not a proxy — it is not declared clear.

Orders 28, fills 28; newest fill `fil_mwu2xtwj002` at 02:32:47Z. Carry-forward `ord_mwu2xtwj001` is a GLD sell marked `reduceOnly:false`: it increases the short, is not a risk-reducing exit, and is not fresh. Seven decisions: six skipped, one CL data-integrity refusal (30.9% of expected sessions missing). Fresh five-entry promotion batch (AAPL, XOM, IWM, CL, GLD-02).

Watch item only: NVDA is untradable on a data-integrity failure (31.5% move beyond its 0.3 limit), but this snapshot holds no NVDA position and records no NVDA decision — it adds no book risk here.

**Conclusion: nothing has changed; hold both positions.**

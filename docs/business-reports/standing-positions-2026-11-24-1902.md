# Standing Positions Patrol — 2026-11-24 19:02

**Observation only.** No trades placed; no retirement recommended for a one-week loss or a mark move. Source: `/home/stocks/state/business-snapshot.json`, generatedAt `1795518129754`. All capital is simulated IDR.

## Book state (current snapshot only)

NAV 928,144.25; cash 933,411.28; gross 282,488.57 (30.44% of NAV); net -5,267.03; leverage 0.3044x; drawdown 7.19%; realised P&L -63,738.22; fees 6,919.48. Two open positions; tradesToday 1; kill switch off. Per-instrument (20%), whole-book (100%), leverage (2x), drawdown (25%), position-count (6) and daily-trade (20) limits are all inside their ceilings. The **5% one-day loss ceiling is not measurable** from this snapshot: the embedded `dailyChangePct` values are stale order-time fields and are rejected as a proxy, so it is not called clear.

## Every open position

1. **AAPL** buy 0.02179093985297899 units at 6,360,935.76 IDR = 138,610.77 IDR = **14.93% NAV**; unrealised -2,236.61. Backed by promoted `AAPL-trend-fast10-slow20`; decision skipped ("already at target"). **No close.** No rule, risk-limit, data-integrity or backing failure; an unrealised loss or mark move alone is not a ground.
2. **GLD** sell 0.023709775007278763 units at 6,068,290.44 IDR = 143,877.80 IDR = **15.50% NAV**; unrealised +1,038.57. Backed by promoted `GLD-momentum-lookback30-threshold0`; decision skipped ("already at target"). **No close.** This is the closest measurable constraint: ~4.5 pp / 41,751.05 IDR of headroom to the 20% single-instrument ceiling — still compliant.

**Both marks are unchanged from the 18:52 intake. Nothing has changed; I would close neither on rule or risk grounds.**

## Activity and watch items

28 orders / 28 fills; newest fill still `fil_mwu2xtwj002` at 02:32:47Z — no new order or fill between intakes. Seven decisions: six skipped, one CL data-integrity refusal (30.9% of expected sessions missing). Fresh five-entry promotion batch (AAPL, GLD-02, CL, IWM, XOM). Carry-forward order `ord_mwu2xtwj001` is a GLD sell marked `reduceOnly:false` — risk-increasing, not a risk-reducing exit, and not fresh; it is not treated as a close signal. NVDA is an untradable data-integrity failure (31.5% move beyond its 0.3 limit) but has **no position and no decision** — a watch item only, not new book risk.

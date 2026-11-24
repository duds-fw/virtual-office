# Standing execution-book patrol — 2026-11-24 17:42

**Observation only.** No order was placed, no fill occurred, and no retirement is recommended in this patrol. Source of every figure below: `/home/stocks/state/business-snapshot.json`, `generatedAt 1795513329775`. All capital is simulated IDR.

## Account

NAV 928,144.25; cash 933,411.28; gross 282,488.57 (30.44% of NAV); net -5,267.03; leverage 0.3044x; drawdown 7.19%; realised P&L -63,738.22; fees 6,919.48. Two open positions; tradesToday 1; kill switch off.

## Every open position

1. **AAPL buy** — 0.02179093985297899 units at 6,360,935.76 IDR = 138,610.77 IDR = **14.93% NAV**, unrealised **-2,236.61 IDR**. Backed by promoted `AAPL-trend-fast10-slow20`; latest decision `skipped — already at target`. **Do not close.** The negative mark and any one-week loss are not a close rule, no risk limit is breached, and the strategy backing is intact (snapshot lines 20–27, 2615–2620).
2. **GLD sell** — 0.023709775007278763 units at 6,068,290.44 IDR = 143,877.80 IDR = **15.50% NAV**, unrealised **+1,038.57 IDR**. Backed by promoted `GLD-momentum-lookback30-threshold0`; latest decision `skipped — already at target`. **Do not close.** It is the closest measurable constraint — about 4.5 pp below the 20% single-instrument ceiling — but not a breach (lines 29–37, 2604–2608).

Both marks are **unchanged from the 17:22 intake**. Nothing has changed in either position.

## Limits, flow and decisions

Gross 30.44% < 100% NAV; leverage 0.3044x < 2x; drawdown 7.19% < 25%; 2/6 positions; 1/20 trades; no new order, so the 20%-of-NAV order cap was not engaged. The **5% daily-loss ceiling is not measurable from this snapshot** — do not call it clear.

Orders 28 / fills 28; newest fill still `fil_mwu2xtwj002` at 02:32:47Z, so no new activity. Carry-forward order `ord_mwu2xtwj001` is a GLD sell with `reduceOnly: false` — risk-increasing, **not** a risk-reducing exit, and not fresh; no action taken on it.

Seven decisions: six `skipped` (XOM, GLD, IWM, AAPL, XMRUSD, GLD-02) and one CL `refused` for data integrity (30.9% of expected sessions missing). A fresh five-entry promotion batch is present: XOM-trend-fast10-slow30, IWM-mean_reversion-entry1-5-period10, GLD-momentum-lookback30-threshold0-02, CL-mean_reversion-entry1-period10, AAPL-trend-fast10-slow20.

**Watch item, not book risk:** NVDA is an untradable data-integrity failure (31.5% move beyond its 0.3 limit). The snapshot contains **no NVDA position and no NVDA decision**; do not infer exposure from it.

**Close decision: neither position.** No rule, risk limit, data-integrity failure or loss of strategy backing applies to AAPL or GLD.

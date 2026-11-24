# Standing execution-book patrol — 2026-11-24 20:02

**Observation only. No order was placed and no strategy retirement is recommended.** Source: `/home/stocks/state/business-snapshot.json`, generatedAt 1795521729767. All capital is simulated IDR.

## Book

NAV 928,144.25; cash 933,411.28; gross 282,488.57 (30.44% of NAV); net -5,267.03; leverage 0.3044x; drawdown 7.19%; realised P&L -63,738.22; fees 6,919.48; 2 open positions; tradesToday 1; kill switch off.

## Position by position

1. **AAPL** buy 0.02179093985297899 units at 6,360,935.76 IDR = 138,610.77 IDR, **14.93% NAV**, unrealised -2,236.61. Backed by promoted `AAPL-trend-fast10-slow20` (promotedAt 1795521729412); decision "skipped — already at target". **Do not close.** No rule breach, no data-integrity failure, backing intact. A one-week loss or a mark move is not a close reason.
2. **GLD** sell 0.023709775007278763 units at 6,068,290.44 IDR = 143,877.80 IDR, **15.50% NAV**, unrealised +1,038.57. Backed by promoted `GLD-momentum-lookback30-threshold0`; decision "skipped — already at target". **Do not close.** It sits under the 20% single-instrument cap with 41,751.05 IDR / 4.50 pp headroom — the closest measurable constraint in the book.

Both marks are unchanged from the 19:52 intake (per the patrol brief); nothing has changed.

## Activity and limits

28 orders / 28 fills; no new order or fill, newest still `fil_mwu2xtwj002` at 02:32:47Z. Seven decisions: six skipped, one refusal (CL — data integrity, 30.9% of expected sessions missing). A fresh five-entry promotion batch re-affirms AAPL, CL, GLD-02, IWM and XOM. Carry-forward `ord_mwu2xtwj001` is a GLD sell marked `reduceOnly:false`: risk-increasing, not a risk-reducing exit, and not fresh.

Measured hard limits are inside bounds: 20% per instrument, 100% whole book, 2x leverage, 25% drawdown, 6 positions, 20 trades/day, 20% per order. **The 5% one-day loss ceiling is not measurable from this snapshot.** The `dailyChangePct` values are stale fields embedded in historical order risk approvals and are rejected as a proxy; do not call that limit clear.

**Watch item:** NVDA is an untradable data-integrity failure (31.5% move beyond its 0.3 limit, per the patrol brief). The snapshot holds no NVDA position and no NVDA decision, so it adds no current book risk.

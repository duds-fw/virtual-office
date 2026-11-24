# Standing execution-book patrol — 2026-11-24 19:42

**Observation only.** No orders placed, no positions closed, no strategy retired. All
capital is simulated IDR. Source: `state/business-snapshot.json`, generatedAt
1795520529777. Figures below are that snapshot's, not remembered values.

## Book state

NAV 928,144.25; cash 933,411.28; gross 282,488.57 (30.44% of NAV); net -5,267.03;
leverage 0.3044x; drawdown 7.19%; realised P&L -63,738.22; fees 6,919.48. Two open
positions, tradesToday 1, kill switch off. Marks are UNCHANGED from the 19:32 intake.
No new order or fill: 28 orders / 28 fills, newest still `fil_mwu2xtwj002` at
02:32:47Z. Seven decisions (six skipped, one CL data-integrity refusal). A fresh
five-entry promotion batch is present (XOM-fast10-slow30, IWM-entry1-5-period10,
GLD-momentum-threshold0-02, CL-entry1-period10, AAPL-fast10-slow20).

## Every open position

1. **AAPL buy** — 0.02179093985297899 units at 6,360,935.76 IDR = 138,610.77 IDR
   = **14.93% NAV**; unrealised -2,236.61. Backed by promoted
   `AAPL-trend-fast10-slow20`; latest decision "skipped — already at target".
   **Nothing changed. Would not close** — losing mark alone is not a close rule.
2. **GLD sell** — 0.023709775007278763 units at 6,068,290.44 IDR = 143,877.80 IDR
   = **15.50% NAV**; unrealised +1,038.57. Backed by promoted
   `GLD-momentum-lookback30-threshold0`; latest decision "skipped — already at
   target". **Nothing changed. Would not close** — see limit check below.

## Limit check

Both positions are under the 20%-per-instrument cap; gross 30.44% is under 100%;
leverage 0.3044x under 2x; drawdown 7.19% under 25%; 2 positions under 6; tradesToday
1 under 20. GLD short at 15.50% is the closest measurable constraint: ~4.5 pp /
41,751.05 IDR of headroom to the 20% cap — compliant, no reduction required. The 5%
daily-loss ceiling is **not measurable from this snapshot**; stale per-order
`dailyChangePct` values are rejected as a proxy. No limit breach, so no rule-based
close on either position.

## Watch items

- NVDA is an untradable data-integrity failure (31.5% move beyond its 0.3 limit).
  There is **no NVDA position and no NVDA decision** — watch only, not new book risk.
- Carry-forward order `ord_mwu2xtwj001` is a GLD sell marked `reduceOnly:false` —
  risk-increasing, not a risk-reducing exit, and not fresh. Not relied upon here.

No close is recommended on a one-week loss or a mark move; both holds rest on
strategy backing and current, measured limits.

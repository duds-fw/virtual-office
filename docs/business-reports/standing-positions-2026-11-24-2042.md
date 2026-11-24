# Standing execution-book patrol — 2026-11-24 20:42 (simulated IDR)

**Scope.** Observation only, between scheduled intakes. No order was placed, cancelled or amended; no strategy retirement is recommended. Sole source: `state/business-snapshot.json`, generatedAt 1795524129787 (2026-11-24T12:42:09.787Z). All capital is simulated IDR.

**Book.** NAV 928,144.25; cash 933,411.28; gross 282,488.57 (30.44% of NAV); net -5,267.03; leverage 0.3044x; drawdown 7.19%; realised P&L -63,738.22; fees 6,919.48; 2 open positions; tradesToday 1; kill switch off.

**Every open position:**

1. **AAPL buy**, 0.02179093985297899 units @ 6,360,935.76 IDR = 138,610.77 IDR = **14.93% NAV**, unrealised -2,236.61. Backed by promoted `AAPL-trend-fast10-slow20` (promotedAt 1795524129430). Decision this intake: skipped — "already at target". **Would not close.** Below the 20% single-instrument cap; backing is live and the strategy's target has not reversed. The loss is a mark, not a rule or risk breach.
2. **GLD sell**, 0.023709775007278763 units @ 6,068,290.44 IDR = 143,877.80 IDR = **15.50% NAV**, unrealised +1,038.57. Backed by promoted `GLD-momentum-lookback30-threshold0`. Decision: skipped — "already at target"; a second promoted GLD variant also skipped. **Would not close.** This is the closest measurable constraint: 20% NAV is 185,628.85 IDR, leaving 41,751.05 IDR (~4.5 pp) of headroom. No breach.

**Limits.** Gross 30.44% < 100%; leverage 0.3044x < 2x; drawdown 7.19% < 25%; 2 < 6 positions; 1 < 20 trades. The 5% one-day loss ceiling is **not measurable** from this snapshot — there is no current daily P&L field. Stale per-order `dailyChangePct` values are not a proxy and are not treated as clearance.

**Activity since 20:32.** Marks unchanged. Orders 28 / fills 28, newest still `fil_mwu2xtwj002` at 02:32:47Z. Seven decisions: six skipped, one `refused` — CL, "data integrity: 30.9% of expected sessions missing". Fresh five-entry promotion batch at 17955241294xx. Carry-forward `ord_mwu2xtwj001` is a GLD sell with `reduceOnly:false`: risk-increasing and historic, not a risk-reducing exit.

**Watch, not book risk.** NVDA is an untradable data-integrity failure (31.5% move beyond its 0.3 limit). There is no NVDA position and no NVDA decision in this snapshot, so no close action arises.

**Result: no close on rule or risk grounds for either position.**

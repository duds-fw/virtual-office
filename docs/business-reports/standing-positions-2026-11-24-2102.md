# Standing positions patrol — 2026-11-24 21:02

**Source:** `/home/stocks/state/business-snapshot.json`, `generatedAt` 1795525329801. Observation only: no orders placed, no positions retired. All capital is simulated IDR.

## Book state
NAV 928,144.25; cash 933,411.28; gross 282,488.57 (30.44% of NAV); net -5,267.03; leverage 0.3044x; drawdown 7.19%; realised P&L -63,738.22; fees 6,919.48; 2 open positions; tradesToday 1; kill switch off. Marks are unchanged from the 20:52 intake.

## Every open position
1. **AAPL buy** — 0.02179093985297899 units at 6,360,935.76 IDR = 138,610.77 IDR = **14.93% NAV**; unrealised -2,236.61 IDR. Backed by promoted `AAPL-trend-fast10-slow20`; decision `skipped: already at target`. **Close? No.** No rule breach, risk-limit breach, data-integrity failure or loss of strategy backing. An unrealised mark loss alone is not a close ground in an observation-only patrol.
2. **GLD sell** — 0.023709775007278763 units at 6,068,290.44 IDR = 143,877.80 IDR = **15.50% NAV**; unrealised +1,038.57 IDR. Backed by promoted `GLD-momentum-lookback30-threshold0`; decision `skipped: already at target`. **Close? No.** Promoted backing is intact and risk headroom remains (below).

Nothing has changed on either position.

## Activity and gate checks
No new order or fill: 28 orders / 28 fills, all filled, newest `fil_mwu2xtwj002` (GLD sell) at 02:32:47Z. Carry-forward `ord_mwu2xtwj001` is `reduceOnly:false` — risk-increasing, not a risk-reducing exit, and not fresh; it is already filled, so nothing is pending.

Hard limits: one instrument 20% NAV, whole book 100% NAV, leverage 2x, drawdown 25%, 6 positions, 20 trades/day, one order 20% NAV. The GLD short at 15.50% is the closest measurable constraint (~4.5 pp / 41,751.05 IDR headroom); the rest have wide margin (2 of 6 positions, 30.44% gross, 0.3044x leverage, 7.19% drawdown, 1 of 20 trades). **Open question:** the 5% one-day loss ceiling is not measurable from this snapshot. Stale `dailyChangePct` values on historical orders are not a proxy, so I do not call that limit clear.

Seven decisions: six `skipped` (XOM, IWM, XMRUSD no entry signal; GLD, AAPL, GLD-02 already at target) and one `refused` (CL: 30.9% of expected sessions missing). Fresh five-entry promotion batch: `XOM-trend-fast10-slow30`, `IWM-mean_reversion-entry1-5-period10`, `GLD-momentum-lookback30-threshold0-02`, `CL-mean_reversion-entry1-period10`, `AAPL-trend-fast10-slow20`. No demotion touches either open position.

**Watch item:** NVDA is an untradable data-integrity failure (31.5% move beyond its 0.3 limit), but this snapshot carries no NVDA position and no NVDA decision — watch only, not new book risk.

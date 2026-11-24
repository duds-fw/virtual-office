# Standing execution-book patrol — 2026-11-24 17:02

Observation only. Source: `/home/stocks/state/business-snapshot.json`, generatedAt 1795510929754. All capital is simulated IDR. No trades were placed.

## Position-by-position

- **AAPL buy** — 0.02179093985297899 units at 6,360,935.76 IDR = 138,610.77 IDR = **14.93% of NAV**; unrealised −2,236.61 IDR. Backed by `AAPL-trend-fast10-slow20` (promoted this intake, 1795510929420). Decision: skipped, "already at target". **No change; no close.** Mark is unchanged from the 16:42 intake.
- **GLD sell** — 0.023709775007278763 units at 6,068,290.44 IDR = 143,877.80 IDR = **15.50% of NAV**; unrealised +1,038.57 IDR. Backed by `GLD-momentum-lookback30-threshold0` (promoted 1795154863611). Decision: skipped, "already at target". **No change; no close.** This short is the closest measurable constraint: ~4.5 pp below the 20% single-instrument cap.

Both positions are at strategy target, inside the 20% per-instrument limit, and their marks are unchanged; neither a one-week loss nor a mark move is a close trigger here.

## Book limits

NAV 928,144.25; cash 933,411.28; gross 282,488.57 (30.44% of NAV); net −5,267.03; leverage 0.3044x; drawdown 7.19%; realised P&L −63,738.22; fees 6,919.48; 2 open positions; tradesToday 1; kill switch off. Against the hard limits: 30.44% gross < 100%; 0.3044x < 2x; 7.19% < 25% drawdown; 2 < 6 positions; 1 < 20 trades. The 5% one-day-loss ceiling is **not measurable from this snapshot** — do not treat it as clear.

## Activity and watch items

28 orders / 28 fills, unchanged; newest fill still fil_mwu2xtwj002 at 02:32:47Z. Seven decisions: six skipped, one CL data-integrity refusal ("30.9% of expected sessions missing"). Fresh five-entry promotion batch (AAPL 10/20, CL entry1 period10, GLD threshold +2%, IWM 1.5/10, XOM 10/30).

NVDA is a new watch item: an untradable data-integrity failure (31.5% move beyond its 0.3 limit). There is **no NVDA position and no NVDA decision** — no new book risk. Carry-forward order ord_mwu2xtwj001 is a GLD sell with `reduceOnly:false`: risk-increasing, not a risk-reducing exit, and not fresh.

**Verdict: close neither position on rule or risk grounds.**

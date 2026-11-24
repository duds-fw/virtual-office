# Standing execution-book patrol — 2026-11-24 19:22

Observation only. Source: `/home/stocks/state/business-snapshot.json`, generatedAt `1795519329759`. No orders placed, no retirements recommended.

## Account (current snapshot only)

NAV 928,144.25 IDR; cash 933,411.28; gross 282,488.57 (30.44% of NAV); net −5,267.03; leverage 0.3044x; drawdown 7.19%; realised P&L −63,738.22; fees 6,919.48. Two open positions; tradesToday 1; kill switch off.

## Every open position

**AAPL — buy, 0.02179093985297899 units @ 6,360,935.76 IDR = 138,610.77 IDR = 14.93% NAV; unrealised −2,236.61.** Backed by promoted `AAPL-trend-fast10-slow20` (freshly re-promoted in this batch). Decision for AAPL this intake: skipped, "already at target". No rule breach and no integrity failure. **Nothing has changed; I would not close.**

**GLD — sell, 0.023709775007278763 units @ 6,068,290.44 IDR = 143,877.80 IDR = 15.50% NAV; unrealised +1,038.57.** Backed by promoted `GLD-momentum-lookback30-threshold0`. Decision: skipped, "already at target". **Nothing has changed; I would not close.**

Marks are unchanged from the 19:12 intake. No new order or fill: 28 orders / 28 fills, newest still `fil_mwu2xtwj002` at 02:32:47Z. Seven decisions — six skipped, one CL data-integrity refusal ("30.9% of expected sessions missing"). Fresh five-entry promotion batch.

## Limits

One-instrument 20% NAV: GLD short is closest at 15.50% — ~4.5 pp / 41,751.05 IDR headroom. Whole book 30.44% vs 100% cap; leverage 0.3044x vs 2x; drawdown 7.19% vs 25%; 2 positions vs 6; 1 trade vs 20. The 5% one-day loss ceiling is **not measurable from this snapshot** — I reject stale per-order `dailyChangePct` as a proxy and do not call it clear.

## Watch items (not new book risk)

NVDA is an untradable data-integrity failure (31.5% move beyond its 0.3 limit), but there is no NVDA position or decision. Carry-forward `ord_mwu2xtwj001` is a GLD sell marked `reduceOnly:false` — risk-increasing, not a risk-reducing exit, and not fresh.

**Verdict: close neither position on rule or risk grounds.**

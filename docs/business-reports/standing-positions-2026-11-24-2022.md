# Standing execution-book patrol — 2026-11-24 20:22

**Observation only.** Source: `/home/stocks/state/business-snapshot.json`, generatedAt 1795522929808. No order was placed and no position retired this tick. Nothing has changed since the 20:12 intake.

## Book state

NAV 928,144.25 IDR; cash 933,411.28; gross 282,488.57 (30.44% of NAV); net −5,267.03; leverage 0.3044x; drawdown 7.19%; realised P&L −63,738.22; fees 6,919.48; 2 open positions; tradesToday 1; kill switch off. All capital is simulated IDR.

## Every open position

- **AAPL buy** — 0.02179093985297899 units @ 6,360,935.76 IDR = 138,610.77 IDR = **14.93% NAV**; unrealised −2,236.61. Backed by promoted `AAPL-trend-fast10-slow20`. Decision this tick: skipped, "already at target". **No close.** Loss is a mark move, not a rule breach.
- **GLD sell** — 0.023709775007278763 units @ 6,068,290.44 IDR = 143,877.80 IDR = **15.50% NAV**; unrealised +1,038.57. Backed by promoted `GLD-momentum-lookback30-threshold0`. Decision this tick: skipped, "already at target". **No close.** This is the closest measurable constraint: 4.50 pp / 41,751.05 IDR below the 20% single-instrument cap.

Marks are unchanged from 20:12. 28 orders / 28 fills; newest fill still `fil_mwu2xtwj002` at 02:32:47Z. Seven decisions: six skipped, one refusal (CL, data integrity — 30.9% of expected sessions missing). Fresh five-entry promotion batch (AAPL, GLD-02, CL, IWM, XOM), all at generatedAt.

## Limits

One instrument 20% NAV, whole book 100%, leverage 2x, drawdown 25%, max 6 positions, 20 trades/day, one order 20% NAV — all measured and clear. The 5% one-day-loss ceiling is **not measurable** from this snapshot; the stale `dailyChangePct` on an old order is rejected as a proxy, so it is not called clear.

## Watch items (not new book risk)

NVDA is an untradable data-integrity failure (31.5% move against a 0.3 limit); there is no NVDA position and no NVDA decision — monitor only. Carry-forward `ord_mwu2xtwj001` is a GLD sell with `reduceOnly:false`: risk-increasing, not a risk-reducing exit, and not fresh.

**Close recommendation: neither position.** No rule, risk limit, data-integrity failure or loss of strategy backing applies. No retirement recommended for a one-week loss or a mark move.

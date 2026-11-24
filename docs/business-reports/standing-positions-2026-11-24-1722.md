# Standing execution-book patrol — 2026-11-24 17:22

**Observation only.** No order was placed and no retirement is recommended. All figures are simulated IDR, taken solely from `state/business-snapshot.json` at `generatedAt 1795512129755`.

## Book state

NAV 928,144.25; cash 933,411.28; gross 282,488.57 (30.44% of NAV); net -5,267.03; leverage 0.3044x; drawdown 7.19% (ceiling 25%); realised P&L -63,738.22; fees 6,919.48. Two open positions; tradesToday 1; kill switch off.

## Every open position

- **AAPL long** — 0.02179093985297899 units at 6,360,935.76 IDR = 138,610.77 IDR = **14.93% NAV**; unrealised -2,236.61. Backed by promoted `AAPL-trend-fast10-slow20`. This intake's decision was `skipped / already at target`. **No close:** the negative mark is not a rule, limit or backing failure, so there is no ground to exit.
- **GLD short** — 0.023709775007278763 units at 6,068,290.44 IDR = 143,877.80 IDR = **15.50% NAV**; unrealised +1,038.57. Backed by promoted `GLD-momentum-lookback30-threshold0`; decision `skipped / already at target`. **No close.** GLD is the closest measurable constraint: the 20% single-instrument cap leaves roughly 4.5 pp of headroom.

Nothing has changed. Marks are identical to the 17:02 intake. There are 28 orders and 28 fills, with no new order or fill since `fil_mwu2xtwj002` at 02:32:47Z. Carry-forward `ord_mwu2xtwj001` is a GLD sell flagged `reduceOnly:false`; it is risk-increasing, not a risk-reducing exit, and is not fresh.

## Decisions, promotions, watch items

Seven decisions: six skipped (XOM, GLD x2, IWM, AAPL, XMRUSD) and one refusal — CL, `data integrity: 30.9% of expected sessions missing`. The fresh promotion batch has five entries: XOM-trend-fast10-slow30, IWM-mean_reversion-entry1-5-period10, GLD-momentum-lookback30-threshold0-02, CL-mean_reversion-entry1-period10, AAPL-trend-fast10-slow20.

Hard limits remain: 20% per instrument, 100% whole book, 2x leverage, 25% drawdown, 5% one-day loss, 6 positions, 20 trades/day, 20% per order. No order opens risk without a promoted strategy; risk-reducing orders are never blocked. The **5% daily-loss ceiling is not measurable from this snapshot and is not declared clear**.

**Watch item:** NVDA is an untradable data-integrity failure (31.5% move beyond its 0.3 limit), but there is no NVDA position and no NVDA decision; it adds no book risk this tick.

# Standing position patrol — 2026-11-24 21:42

**Observation only.** Basis: snapshot `generatedAt 1795527729792`, all figures simulated IDR from `/home/stocks/state/business-snapshot.json`. No trade was placed; no strategy retirement is recommended.

## Book state

NAV 928,144.25; cash 933,411.28; gross 282,488.57 (30.44% of NAV); net -5,267.03; leverage 0.3044x; drawdown 7.19%; realised P&L -63,738.22; fees 6,919.48; 2 open positions; tradesToday 1; kill switch off. Marks are unchanged from the 21:32 intake: no new order or fill (28 orders / 28 fills; newest still `fil_mwu2xtwj002` at 02:32:47Z). Seven decisions: six skipped, one CL data-integrity refusal. The fresh promotion batch has five entries (XOM-trend-fast10-slow30, IWM-mean_reversion-entry1-5-period10, GLD-momentum-lookback30-threshold0-02, CL-mean_reversion-entry1-period10, AAPL-trend-fast10-slow20).

## Every open position

1. **AAPL long** 0.02179093985297899 units at 6,360,935.76 IDR = 138,610.77 IDR = **14.93% NAV**; unrealised -2,236.61. Backed by promoted `AAPL-trend-fast10-slow20`; decision "skipped — already at target". **No close:** no exit signal and no limit breach; the loss is a mark move only.
2. **GLD short** 0.023709775007278763 units at 6,068,290.44 IDR = 143,877.80 IDR = **15.50% NAV**; unrealised +1,038.57. Backed by promoted `GLD-momentum-lookback30-threshold0`; decision "skipped — already at target". **No close.** Against the 20% single-instrument cap this is the closest measurable constraint: ~4.5 pp / 41,751.05 IDR headroom.

## Limits and carry-forward

Gross 30.44% < 100% book cap; leverage 0.3044x < 2x; drawdown 7.19% < 25%; 2 < 6 positions; 1 < 20 trades; no new order to test the 20% order cap. The **5% one-day loss ceiling is NOT measurable** from this snapshot: it carries no current daily P&L field, and stale `dailyChangePct` on old order approvals is rejected as a proxy. Carry-forward `ord_mwu2xtwj001` is a GLD sell marked `reduceOnly:false` — risk-increasing, not a risk-reducing exit, and not fresh.

## Watch item

NVDA's feed failure (31.5% move beyond its 0.3 limit) makes it untradable; this is patrol context, not evidenced in the snapshot. There is **no NVDA position and no NVDA decision**, so it adds no current book risk. No close or retirement on a one-week loss or a mark move alone: any close view rests on a rule, a risk limit, a data-integrity failure, or strategy backing — none applies to either position.

**Evidence:** account lines 8–18; positions 19–38; order 39–76; risk 1183–1198; decisions 2596–2639; promotions 2642+; AAPL strategy 2080–2164; GLD strategy 1459–1543. **Method:** file tools only — `read /home/stocks/state/business-snapshot.json`; no shell commands.

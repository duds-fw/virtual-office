# Open Positions Report — 2026-11-09

Snapshot: `/home/stocks/state/business-snapshot.json` (date 2026-11-09, NAV 942,086.59 IDR, drawdown 5.79%, kill switch off, openPositions 3).

## Summary

| Symbol | Market | Side | Units | Price (IDR) | Value (IDR) | Unrealised PnL (IDR) | Backing promoted strategy |
|---|---|---|---|---|---|---|---|
| XOM | equities | buy (long) | 0.045813 | 3,002,247 | 137,543 | -17,840 | XOM-trend-fast10-slow30 (plus XOM-trend-fast15-slow20, XOM-trend-fast10-slow40) |
| NVDA | equities | buy (long) | 0.042758 | 3,378,184 | 144,443 | -13,326 | NVDA-mean_reversion-entry1-period20 |
| GLD | etfs | sell (short) | 0.021305 | 6,742,612 | 143,652 | +219 | GLD-momentum-lookback30-threshold0 |

Total unrealised PnL: **-30,947.97 IDR** (XOM -17,840.14 + NVDA -13,326.41 + GLD +218.57).

## Positions

### XOM — long, 0.045813 units (promoted: yes)

- Market equities; value 137,543 IDR; unrealised -17,840 IDR (-12.97% of position value).
- Why open: entered via two fills (`ord_mvy7m2mj003` + `ord_mw1i3kdg001`), both reason `XOM-trend-fast10-slow30: target weight 1.00`. The desk's latest tick marks `XOM-trend-fast10-slow30`, `XOM-trend-fast15-slow20` and `XOM-trend-fast10-slow40` as skipped with "already at target", so all three promoted XOM trend strategies still call for the long.
- Promoted strategies behind it:
  - **XOM-trend-fast10-slow30** (trend, fast 10 / slow 30) — promoted 2026-11-01, Sharpe 1.1686, max DD 22.66%, 34 trades.
  - XOM-trend-fast15-slow20 (promoted) and XOM-trend-fast10-slow40 (promoted) also target XOM; active signals agree, so sizing stays at target rather than stacking.
- What would close it: a fast/slow moving-average crossover reversal on the promoted XOM trend signal (desk emits a "target weight changed sign" reduce-only sell, as it did for IWM/XLE), or a risk event (drawdown >= 25%, daily loss >= 5%, kill switch, or max-position breach). Note the promoted XOM strategies carry negative out-of-sample Sharpe notes, so a sustained reversal rather than a whipsaw is the intended exit.

### NVDA — long, 0.042758 units (promoted: yes)

- Market equities; value 144,443 IDR; unrealised -13,326 IDR (-9.23%).
- Why open: entered via `ord_mvy7m2pa007` and topped up by `ord_mw4fm4wv009`, both reason `NVDA-mean_reversion-entry1-period20: target weight 1.00`. Latest tick: strategy skipped "already at target".
- Promoted strategy behind it: **NVDA-mean_reversion-entry1-period20** (mean reversion, period 20, entry 1) — promoted, Sharpe 1.0572, OOS Sharpe 0.7382, max DD 18.95%, 101 trades.
- What would close it: the 20-bar mean-reversion signal reverts to neutral (price returns to/above the band, triggering "target weight changed sign" reduce-only sell), or a risk limit breach (drawdown, daily loss, kill switch). Watch drawdown vs the 18.9% strategy historical max.

### GLD — short, 0.021305 units (promoted: yes)

- Market etfs; value 143,652 IDR; unrealised +219 IDR (+0.15%).
- Why open: net short from GLD-momentum rounds — sells (`ord_mvy7m2nz005`, `ord_mw0ehexn003`, `ord_mw2yqwl6007`, target weight -1.00) minus reduce-only covering buys (`ord_mw0eheuq001`, `ord_mw2yqwkb005`) = 0.021305 units retained. Latest tick: strategy skipped "already at target".
- Promoted strategy behind it: **GLD-momentum-lookback30-threshold0** (momentum, lookback 30, threshold 0) — promoted, Sharpe 1.3107, OOS Sharpe 0.3082, max DD 13.87%, 92 trades.
- What would close it: 30-day momentum flipping positive, which would make the target weight +1.00 and trigger a reduce-only buy to cover the short (as the round-trip fills already demonstrate), or a risk event. OOS Sharpe 0.31 and profit factor 0.37 out-of-sample are weak, so a momentum sign change is the expected and intended exit.

## Positions with no promoted strategy behind them

**None.** All three open positions trace to at least one `promoted` strategy (XOM -> three promoted XOM trend variants; NVDA -> NVDA-mean_reversion-entry1-period20; GLD -> GLD-momentum-lookback30-threshold0), and the current tick's decisions confirm each is "already at target". No unbacked exposure.

Caveats for the owner: the three promoted strategies backing live book all show out-of-sample Sharpe below the 0.5 promotion floor in their notes (XOM fast10/slow30 -0.11; XOM fast10/slow40 0.07; GLD momentum 0.31), and GLD shows a thin OOS profit factor (0.37). They remain `promoted` status in state and are still driving orders, so no action taken beyond flagging.

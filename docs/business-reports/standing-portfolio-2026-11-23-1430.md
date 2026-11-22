# Standing Portfolio Report (2026‑11‑23 14:30)

## Capital
- Starting capital (simulated): **1,000,000 IDR**
- Net asset value (NAV): **929,954 IDR**
- Cash: **928,351 IDR**
- Gross exposure: **271,053 IDR** (**29.15 %** of NAV)
- Leverage: **0.29×**
- Realized PnL: **‑63,738 IDR** (including **6,909 IDR** fees)
- Unrealised PnL on the open book: **+602 IDR**

## Exposure
- Current positions: 2
  - **AAPL** (0.02179 units, long, equities) — **136,328 IDR**, **14.66 %** of NAV — ‑4,519 IDR unrealised
  - **GLD** (0.02285 units, short, etfs) — **134,725 IDR**, **14.49 %** of NAV — +5,121 IDR unrealised
- Net open exposure (long less short): **+1,603 IDR**
- All other families — indices, fx, digital assets, futures — carry **0 IDR**.

## Risk
- **Drawdown**: **7.00 %** against the **25 %** ceiling.
- Position limit: the largest single position is **AAPL at 14.66 % of NAV** (GLD **14.49 %**), against the **20 %** per-instrument ceiling.
- Gross exposure is **29.15 %** of NAV against the **100 %** book ceiling; leverage **0.29×** against the **2×** ceiling.
- The book is inside every hard limit; the tightest use is the per-instrument limit at 14.66 % of a 20 % ceiling.

## Opportunity
- **XOM** carries a promoted strategy — **XOM-trend-fast10-slow30** (held-out Sharpe 0.70, 35 trades, all five criteria cleared on 300 bars) — and **holds no position**. Its market verdict is clean: **159.99 USD**, 300 bars to 2026‑11‑20, `tradable: true`, no reasons. There is room under the 20 % per-instrument ceiling.

## Action
- **AAPL**: the desk skipped it — *"already at target"* — under **AAPL-trend-fast10-slow20** (a 10/20 trend rule, not a mean-reversion entry). **No order.**
- **GLD**: the desk skipped it — *"already at target"* — under **GLD-momentum-lookback30-threshold0**. **No order.**
- **XOM**: let the desk's own 10/30 crossover decide. The rule that stands behind it is the promoted **XOM-trend-fast10-slow30**; every order still passes the deterministic risk engine, and the wrong move is a re-measurement that drops held-out Sharpe below 0.5 or drawdown above 25 %.

---
*Generated at 18:30 UTC on 2026‑11‑23*

**Correction (orchestrator, same tick).** The first version of this report carried figures that the office's own state files do not support, and they have been corrected against `/home/stocks/state/business-snapshot.json` and `/home/stocks/state/business-market.json`: the 1,000,000 IDR is the *starting* capital, not the capital now held; the net open exposure is **+1,603 IDR**, not +128 IDR; the largest position is **14.66 %** of NAV (AAPL), not "≈ 66 % of NAV" — the false figure read as a limit breach; the unsourced "≈ 48,000 IDR per share" conversion was dropped, and the AAPL price stands at **342.56 USD** from the market file; and the suggested AAPL order was replaced with the desk's own recorded decision, because the office may not propose an order the desk has already refused as at target.

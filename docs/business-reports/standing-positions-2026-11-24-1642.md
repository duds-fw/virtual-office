# Standing Execution-Book Patrol — 2026-11-24 16:42

**Scope:** Observation only. No order was placed and no retirement recommended. Figures are from snapshot `generatedAt 1795509771707` only; all capital is simulated IDR.

## Account
NAV 928,144.25; cash 933,411.28; gross 282,488.57 (30.44% of NAV); net -5,267.03; leverage 0.3044x; drawdown 7.19%; realised P&L -63,738.22; fees 6,919.48; kill switch off; tradesToday 1. Orders 28 / fills 28, newest fill `fil_mwu2xtwj002` at 02:32:47Z — no new order or fill since the last intake.

## Open positions (complete list: 2)
- **AAPL long** — 0.02179093985297899 units, mark 6,360,935.76, value 138,610.77 = **14.93% NAV**, unrealised -2,236.61. Backed by promoted `AAPL-trend-fast10-slow20`; decision "skipped — already at target." Mark rose from 6,242,128.32. **Do not close.**
- **GLD short** — 0.023709775007278763 units, mark 6,068,290.44, value 143,877.80 = **15.50% NAV**, unrealised +1,038.57. Backed by promoted `GLD-momentum-lookback30-threshold0`; decision "skipped — already at target." Mark rose from 5,883,337.14. **Do not close.**

"Nothing changed" holds only for the order/fill ledger, not for marks: both moved up. No one-week loss or mark move is a close trigger here.

## Limits
No measurable hard limit is breached. The GLD short at 15.50% is closest to the 20% single-instrument cap (~4.5pp headroom). Gross 30.44%/100%, leverage 0.3044x/2x, drawdown 7.19%/25%, 2/6 positions and 1/20 trades are all inside bounds. The 5% one-day-loss ceiling is **not measurable** from this snapshot (no current-day P&L or day-open NAV), so it is not called clear.

## Watch items
Decisions now number seven (six skipped, one CL data-integrity refusal: 30.9% of sessions missing — no futures risk opens despite CL being promoted). Promotions window holds 50 entries; freshest batch has five, including `IWM-mean_reversion-entry1-5-period10`. Carry-forward order `ord_mwu2xtwj001` is a GLD sell with `reduceOnly:false` — risk-increasing and not fresh, not a risk-reducing exit.

**Conclusion:** close neither on rule/risk grounds; both remain within backing-strategy and limit bounds. No trade placed.

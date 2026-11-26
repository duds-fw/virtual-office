# Standing Intel — 2026-11-26 10:35

**Sources:** `/home/stocks/state/business-market.json` (date 2026-11-26, generatedAt 1795660520585) and `/home/stocks/state/business-snapshot.json` (generatedAt 1795660520597). Read-only patrol: no state written, no order placed.

**Account (IDR, simulated):** NAV 933,396.19; cash 933,411.28; gross 281,307.46 (30.14% of NAV); leverage 0.3014; net -15.10; realised PnL -63,738.22; fees 6,919.48; drawdown 6.66%; open positions 2; trades today 0; kill switch off. Capital base 1,000,000.

**Markets that moved most (1-day, from business-market.json):**
- NVDA -5.86% (last 155.38; 20d -28.71%) — NOT CLEAN, see flags below
- XMRUSD +4.77% (last 509.56; 20d -20.56%)
- XLK -3.26% (last 157.09; 20d -17.10%)
- SOLUSDT -3.25% (last 69.69; 20d -27.11%)
- BTCUSDT -2.35% (last 59,832; 20d -25.68%)
- GLD -2.27% (last 325.45; 20d -12.58%)
- QQQ -1.99% (last 638.10; 20d -11.53%)

20-day extremes: worst ETHUSDT -30.71%, ETHUSDT-PERP -30.70%, NVDA -28.71%, SOLUSDT -27.11%, BTCUSDT -25.68%, XMRUSD -20.56%; best CL +8.71% (NOT CLEAN) then AAPL +2.01% — only two instruments are up over 20 days.

**Data-integrity flags — 3 of 28 instruments not clean:**
- NVDA (equities): tradable false — 31.48% move on 2026-11-23 "beyond what a stocks can do"; it is also the day's worst mover (-5.86%) and the worst equity over 20 days (-28.71%). Its bars are not trustworthy.
- CL (futures): tradable false — 30.5% of expected sessions missing (51 missing, longest hole 3, 116 bars, 2026-06-12 to 2026-11-25). Its +8.71% 20-day gain sits on that partial series.
- GC (futures): tradable false — no cached series (bars 0); last price, 1-day and 20-day returns are not present in the file.
Staleness: newest bar 2026-11-24 for equities/ETFs/crypto (ageDays 2), 2026-11-25 for FX (ageDays 1) — no new bar since the 10:02 patrol.

**Standing positions:**
- AAPL (equities): long 0.02179093985297899 units @ IDR 6,454,342.03, value IDR 140,646.18, unrealised PnL -201.20.
- GLD (etfs): short 0.023709775007278763 units @ IDR 5,932,628.05, value IDR 140,661.28, unrealised PnL +4,255.09.

**Promoted book (6):** XOM-trend-fast10-slow30 (XOM), GLD-momentum-lookback30-threshold0 (GLD), IWM-mean_reversion-entry1-5-period10 (IWM), AAPL-trend-fast10-slow20 (AAPL), XMRUSD-mean_reversion-entry2-period30 (XMRUSD), GLD-momentum-lookback30-threshold0-02 (GLD).
Still in research (not promoted): 11 of 17. Demoted stamps: 8 — XLE-trend-fast10-slow20, NVDA-mean_reversion-entry1-period20, XOM-trend-fast15-slow20, XOM-trend-fast10-slow40, JPM-mean_reversion-entry1-period30, JPM-mean_reversion-entry1-5-period10, XOM-trend-fast30-slow40, CL-mean_reversion-entry1-period10. Only one is in the demotions ledger: CL-mean_reversion-entry1-period10 (1795642971681, quality_assurance, "promotion refused: 9 out-of-sample trades is below 10").
Refusals: `refusals` array empty, refusalCount 0; five embedded validation refusals recorded — XLE-trend-fast10-slow20 ("out-of-sample sharpe -0.97 is below 0.5"), XOM-trend-fast15-slow20 ("-0.24 is below 0.5"), XOM-trend-fast10-slow40 ("0.40 is below 0.5; 24 trades is below 30"), JPM-mean_reversion-entry1-5-period10 ("sharpe 0.55 is below 1"), CL-mean_reversion-entry1-period10 ("9 out-of-sample trades is below 10").
Desk decisions this cycle: 6, all "skipped" — 3 "no entry signal" (XOM-trend-fast10-slow30, IWM-mean_reversion-entry1-5-period10, XMRUSD-mean_reversion-entry2-period30), 3 "already at target" (GLD-momentum-lookback30-threshold0, GLD-momentum-lookback30-threshold0-02, AAPL-trend-fast10-slow20).

**One thing changed since last report (2026-11-26 10:02):** both state files were regenerated (market generatedAt 1795660520585 vs 1795658529898; snapshot 1795660520597 vs 1795658529909) and the promotion ledger grew by 20 entries — five quality_assurance cycles (10:12, 10:22, 10:32, 10:35:16, 10:35:20) re-promoted the same four strategies (XOM-trend-fast10-slow30, IWM-mean_reversion-entry1-5-period10, GLD-momentum-lookback30-threshold0-02, AAPL-trend-fast10-slow20) on the same 302 bars (2025-09-15 to 2026-11-24). Nothing else moved: no new bar, no new order (newest order createdAt 1795487567779), identical positions, NAV 933,396.19, gross 281,307.46, refusalCount 0 and a promoted book of 6; no new demotion and no retirement.

**To watch:** XMRUSD — the promoted XMRUSD-mean_reversion-entry2-period30 was re-validated this cycle (held-out sharpe 1.44 over 29 held-out trades) and XMRUSD was the day's top gainer (+4.77%), but that strategy's max drawdown is 23.59% against the 25% ceiling, the tightest risk headroom in the promoted book (1.41 points), and its own signal was "skipped: no entry signal".

**Candidate opportunity:** no candidate clears the criteria right now — all 6 promoted strategies logged "skipped" this cycle (3 no entry signal, 3 already at target), the book already holds 2 positions at 30.14% gross of NAV, and the nearest research near-miss (AUDUSD-momentum-lookback30-threshold0, sharpe 0.868 against the 1.0 floor, short by 0.132) stays research-only.

Read-only refresh of intelligence: no state changed, no order placed; simulated book only, live trading, real capital and external publishing off.

/home/stocks/virtual-office/docs/business-reports/standing-intel-2026-11-26-1035.md

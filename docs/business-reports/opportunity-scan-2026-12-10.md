# Cross-market opportunity scan — 2026-12-10

Source: `/home/stocks/state/business-market.json` (29 instruments), `/home/stocks/state/business-snapshot.json`. Book: NAV 910,746 IDR, gross 30.2%, dd 8.9%, 2/6 positions (GLD short, AAPL long), kill switch off.

## By family (tradable, data depth)

| Family | Tradable / depth | Candidates | Why (data-backed) |
|---|---|---|---|
| US Equities | AAPL,MSFT,NVDA,AMZN,GOOGL,META,JPM,XOM all tradable (311 bars) | **AAPL** (held, trend fast10/slow20 promoted, OOS sharpe 1.39) — keep; **NVDA** mean_rev p30/e2.5 OOS 2.15 but IS 0.79 / only 8 trades / small edge — watch only | Deep history, liquid; AAPL has confirmed promoted edge. NVDA edge thin (8 trades). |
| US ETFs | SPY,QQQ,IWM,XLK,XLE,GLD tradable (311 bars) | **GLD** (held, momentum lb30 promoted, OOS 0.70/IS 1.24, 101 trades) — keep; **IWM** mean_rev p10/e1.5 promoted (OOS 0.74/IS 1.50) — watch for entry (no signal now) | GLD/IWM have measured promoted rules with real trade counts. |
| Equity Indices | COMP, NDX tradable (311 bars) | **COMP** mean_rev p30/e2 OOS 2.28 / IS 0.80 (31 trades) — research only | IS/OOS divergence (OOS>>IS) warrants caution; not promoted. |
| FX | EURUSD, AUDUSD tradable (317 bars) | **EURUSD** momentum lb30/th0 — OOS 2.41 but IS -0.52 (negative) — NO TRADE | Negative IS with positive OOS = unstable/overfit risk. |
| Crypto spot | BTCUSDT,ETHUSDT,SOLUSDT,XMRUSD tradable (1029/737 bars) | **XMRUSD** mean_rev p30/e2 promoted (OOS 1.18/IS 1.09, 84 trades) — best-validated crypto; **XMRUSD trend 15/20** OOS 1.91 but dd 39% — caution | XMRUSD has deep history + promoted rule. High-dd trend variant rejected for risk. |
| Crypto perps | BTCUSDT-PERP, ETHUSDT-PERP tradable (1029 bars) | None promoted; no measured candidate in shortlist — **no trade** | Deep data but no validated edge on file. |
| Commodities/Futures | CL untradable (125 bars, flagged), GC untradable (0 bars, API fail) | **None** | Both untradable — hard no-trade. |

## No-trade / caution
- **GC**: 0 bars, data feed broken (Alpha Vantage fail). Untradable.
- **CL**: flagged untradable despite 125 bars — do not trade until cleared.
- **EURUSD momentum / META momentum / AMZN mean_rev variants**: OOS looks strong but IS negative or dd extreme (META dd 61-68%) — overfit/fragile, reject for promotion.
- Any instrument without a promoted strategy: no order (mandate).

**Conclusion:** No new actionable edge beyond the 4 promoted strategies. Best monitored: IWM entry (promoted, waiting signal), XMRUSD mean_rev (promoted). GC data gap needs fix.

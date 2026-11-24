# Standing Intel - 2026-11-24 14:52

Sources: /home/stocks/state/business-snapshot.json (generatedAt 1795503129756) and /home/stocks/state/business-market.json (generatedAt 1795503129734), both dated 2026-11-24. Compared only with standing-intel-2026-11-24-1432.md. Refresh between scheduled intakes; only the three named files were used.

## Markets that moved most

Every figure below is a **recorded return** (ret1d / ret5d / ret20d) carried in the current market file — not a live quote. Most cached equity/ETF series end 2026-11-20 (ageDays 4); JPM, XLK, XLE and the FX/crypto series end 2026-11-23 (ageDays 1).

- NVDA (biggest recorded mover): ret1d -14.01%, ret5d -22.92%, ret20d -40.50%; maxMovePct 14.01% on 2026-11-20, within its 30% limit.
- Largest recorded ret20d declines after NVDA: ETHUSDT-PERP -24.80%, ETHUSDT -24.80%, XMRUSD -22.78%, SOLUSDT -22.41%, BTCUSDT-PERP -20.92%, BTCUSDT -20.89%.
- Other large recorded ret1d declines: META -5.93%, QQQ -5.67%, NDX -5.61%, COMP -5.28%, GLD -3.67%, SPY -3.64%.
- Largest recorded ret1d gains: XLK +8.97% (maxMovePct 8.97% on 2026-11-23), JPM +1.97%, SOLUSDT +1.84%, XOM +0.67%.

A recorded return is not a tradeable spread: no executable bid/offer or slippage was captured, so none of these numbers is an entry or exit price. CL and GC are untradable integrity failures, not signal sources.

## Standing positions

Two open (of six permitted): AAPL buy 0.02179094 units, marked 136,021.84 IDR, unrealised -4,825.54 IDR; GLD sell 0.02370978 units, marked 139,492.60 IDR, unrealised +5,423.77 IDR. NAV 929,940.53 IDR; cash 933,411.28; gross 275,514.44; net -3,470.76; leverage 0.30x; drawdown 7.01%; realised PnL -63,738.22; fees 6,919.48; tradesToday 1; kill switch off; starting capital 1,000,000 IDR. Newest fill remains fil_mwu2xtwj002 / ord_mwu2xtwj001 (GLD sell 0.00086178 units at 5,883,337.14 IDR); no newer order or fill.

## Change since 14:32

Exactly one thing changed: the rolling, capped-50 promotions window advanced. Two fresh four-promotion QA batches were appended — at 1795502529407–1795502529495 and 1795503129407–1795503129502 — the same four IDs each time (XOM-trend-fast10-slow30, GLD-momentum-lookback30-threshold0-02, CL-mean_reversion-entry1-period10, AAPL-trend-fast10-slow20). Eight oldest entries rolled off, so the total stays 50: a stable total does not mean no new promotions. The CL promotion entry does not make CL tradable; its decision remained refused for data integrity. Everything else matches the previous report: account figures and both positions, the order/fill record, the six decisions (five skipped, CL refused), the recorded returns and the integrity verdicts. No new trade, signal, position or decision.

## Integrity

Copied from the current market file: CL untradable — 114 bars, 51 missingSessions, longestHole 3, reason "30.9% of expected sessions missing". GC untradable — 0 bars, reason "no cached series". The universe lists 29 instruments, 27 tradable. CL and GC are untradable integrity failures and may not be used as signal sources.

All capital is simulated IDR. No live order was placed.

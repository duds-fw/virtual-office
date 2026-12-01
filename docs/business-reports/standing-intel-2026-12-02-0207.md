# Standing intelligence — 2026-12-02 02:07

Sources: `state/business-market.json` and `state/business-snapshot.json`, both dated 2026-12-02 (bars end 2026-11-30). Previous note: `standing-intel-2026-11-27-1532.md`.

## Markets that moved most

Ranked by `ret1d`, the last-session move.

| Instrument | Market | ret1d |
| --- | --- | --- |
| GOOGL | equities | +7.35% |
| XMRUSD | xmr | -3.53% |
| AMZN | equities | +1.82% |
| SOLUSDT | crypto | +1.65% |
| COMP | indices | +1.45% |

GOOGL led up, XMRUSD led down (-30.2% over 20 days). Historical `maxMovePct` leaders: NVDA 31.48%, SOLUSDT 24.40%, XMRUSD 23.34%. NVDA is tradable again — its outlier is corroborated by 6.6x median volume, where the 11-27 note had it untradable. **GC carries no move field at all** (0 bars, untradable); CL is untradable too (31.4% of sessions missing).

## Standing positions (2 open)

| Symbol | Market | Side | Units | Value IDR |
| --- | --- | --- | --- | --- |
| AAPL | equities | buy | 0.021791 | 141,898.90 |
| GLD | etfs | sell | 0.023710 | 144,864.34 |

NAV 938,075.02 IDR; cash 941,040.46; gross 286,763.23 (30.6% of NAV, 0.30x leverage); drawdown 6.19%; 0 trades today.

## The one thing that changed

The desk opened and closed the book's first XMRUSD round trip (orders `ord_mwzyf3aa003`, `ord_mx1fabgw005`): long 0.018650 units at 7,505,023.86 IDR under promoted `XMRUSD-mean_reversion-entry2-period30`, closed at 7,944,993.18 IDR, about +8,200 IDR realised gross of fees. XMRUSD is flat again, so the standing book keeps both symbols and sides.

## Limits in force

20% NAV per instrument; 100% NAV whole book; 2x leverage; 25% drawdown; a day may not lose 5%; at most 6 open positions; 20 trades a day; 20% NAV per order; risk-opening orders need a promoted strategy behind them, risk-reducing orders are never blocked. Live trading OFF, real capital OFF, external publishing OFF. Simulated 1,000,000 IDR book.

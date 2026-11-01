# Standing market intelligence — 2026-11-02 02:21

Source files: `business-snapshot.json` (date 2026-10-28) and `business-market.json` (date 2026-10-28). All numbers below are from those files only.

## Markets / families that moved most

20-day returns (market file):

- Energy: XOM +13.55% (ret20d), XLE +12.14%.
- Mega-cap tech / meta: META -11.89%, GOOGL -7.57%, NVDA -5.62%, XLK -4.22%.
- Crypto: SOLUSDT -12.88%, ETHUSDT -8.68%, BTCUSDT -2.91% (1-day: +0.37% / +1.12% / +0.93%).
- Broad indices: NDX -3.31%, QQQ -3.30%, COMP -2.43%, SPY -0.03%.
- FX (flat): EURUSD -1.67%, GBPUSD +0.64%, JPYUSD -0.36%, SGDUSD -0.22%, AUDUSD +0.01%.
- Largest 1-day moves: NVDA +2.39%, XLK +1.69%, MSFT +1.54%, META -1.88%, GOOGL -1.06%.

Feed coverage: all instruments `tradable: true`; one gap remains — traditional futures requires `ALPHAVANTAGE_API_KEY` (crypto perpetuals BTCUSDT-PERP/ETHUSDT-PERP trade today).

## Standing positions today (snapshot file)

| Position | Side | Units | Value (IDR) | Unrealised (IDR) |
| --- | --- | --- | --- | --- |
| XOM | long | 0.0447754364 | 149,880 | 0 |

Account: NAV 998,900.24 IDR · cash 849,020.24 · gross 149,880 · leverage 0.1500 · openPositions 1 · realizedPnl 0 · feesPaid 1,099.76 · drawdownPct 0.0011 (≈0.11%) · tradesToday 3/20 · killSwitch false.

Strategies: `XOM-trend-fast10-slow30` and `smoke-good` promoted; `smoke-trend-aapl`, `smoke-weak`, `fx-momentum-20d` in research; latest decisions: `smoke-good` skipped (unknown strategy type undefined), `XOM-trend-fast10-slow30` skipped (already at target).

## One thing changed since last report

The book was flattened to a single XOM long after an AAPL round-trip (200,000 IDR buy then a 200,000 IDR reduceOnly sell for net zero), leaving NAV at 998,900.24 IDR with cash at 849,020.24 IDR.
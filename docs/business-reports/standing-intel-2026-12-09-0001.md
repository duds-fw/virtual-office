# Standing intelligence refresh (2026-12-09 00:01)

Sources: `/home/stocks/state/business-snapshot.json` (generatedAt 1796835138607), `/home/stocks/state/business-market.json` (generatedAt 1796835138588).

## Markets that moved most (from business-market.json)
- **XMRUSD (xmr, Kraken, USD):** last 346.58, ret1d +9.46%, ret20d -31.34% (bars 737, 2024-12-02–2026-12-08, tradable). Notable single-day jump; 20d still deeply negative.
- **NVDA (equities, Nasdaq):** last 129.86, ret5d -17.11%, ret20d -27.32%; max move 31.48% at 2026-11-23 (volume corroborated). Tradable but weak momentum recently.
- **BTCUSDT (crypto, Binance):** last 47328.08, ret20d -24.96%; ret5d -10.45% (bars 1029). Large cap crypto pressure over 20d.
- **MSFT (equities):** ret1d +3.99% (standout 1d), but ret20d -12.53%.
- **GLD (etfs):** ret5d +4.23%, ret20d -9.20% (last 344.61). Opposite short vs medium tone.

Also flagged context: CL (futures) is **not tradable** (31.1% missing sessions); GC has no cached series (gaps present in market file).

## Standing positions (from snapshot)
- **GLD (etfs, sell), 0.021799 units**, avg 6,385,572.37 IDR, mark 6,340,134.78 IDR, value ~138.21k IDR, unrealised **+990.51 IDR**. Backed by promoted `GLD-momentum-lookback30-threshold0`; desk decision: `skipped (already at target)`.
- **AAPL (equities, buy), 0.020979 units**, avg 6,513,811.90 IDR, mark 6,513,811.90 IDR, value ~136.65k IDR, unrealised **0 IDR**. Backed by promoted `AAPL-trend-fast10-slow20`; desk decision: `skipped (already at target)`.

Book: NAV 910,745.92 IDR, gross ~274.86k (30.2% NAV), drawdown ~8.93%, trades today 1/20, kill switch off, 2 open positions.

## One thing that changed since the last report (relative to prior standing patrol set 2026-12-09-0000)
- **Snapshot timestamps advanced** (snapshot generatedAt moved to 1796835138607 / market 1796835138588 vs earlier 179683453* in prior patrol). Positions and promoted-strategy set unchanged (still GLD sell + AAPL buy; promoted set includes GLD/AAPL/IWM/XMRUSD). No new refusals, no new decisions beyond existing `skipped` entries shown. **Net change:** fresh market/desk snapshot captured; key movers called out above (notably XMRUSD +1d spike, NVDA/BTC heavy 20d weakness). No portfolio action implied by current targets.

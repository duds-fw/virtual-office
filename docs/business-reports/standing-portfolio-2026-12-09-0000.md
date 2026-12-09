# Standing portfolio patrol (2026-12-09 00:00)

Sources: `/home/stocks/state/business-snapshot.json` (generatedAt 1796834538813), `/home/stocks/state/business-market.json` (generatedAt 1796834538795).

## Capital
- NAV 910,745.92 IDR (cash 912,303.23, gross 274,863.08). Net -1,557.31; realized PnL -80,532.42; fees 9,712.17. Drawdown ~8.93% (limit 25%). Leverage ~0.303x. Open positions 2; trades today 1/20; kill switch off (per business_risk context).

## Exposure
- **GLD (etfs, sell)** ~138,210.20 IDR (~15.2% NAV), backed by promoted `GLD-momentum-lookback30-threshold0`; desk: already at target.
- **AAPL (equities, buy)** ~136,652.88 IDR (~15.0% NAV), backed by promoted `AAPL-trend-fast10-slow20`; desk: already at target.
- Concentration: only two names/families (etfs, equities). Gross ~30.2% of NAV; no other open positions. Market file shows many tradable instruments (incl. crypto/fx/index/futures series present) but no exposure there now.

## One risk
- **Strategy remeasurement/demotion risk on held names:** recent snapshot history shows demotions (e.g. XMRUSD demoted by desk-remeasurement; GLD-02 demoted). Current held strategies are promoted but can be demoted by fresh remeasurement; a demotion could force desk/orphan handling rules to apply on next cycle. Also AAPL unrealised is flat (0) — limited cushion if trend turns.

## One opportunity
- **Diversification into other tradable families** (e.g. FX/crypto/index/futures) is available in market data (all listed tradable in business-market.json except a couple noted gaps like CL tradable false in reasons context earlier? CL shows tradable false with missing sessions reason; GC no cached series). With only 2 positions and low gross utilization (~30%), there is room to evaluate promoted/validated candidates in other families if/when signals appear, subject to risk limits and promoted-strategy requirement.

## One action
- **No trades recommended now.** Hold GLD (sell, promoted, at target) and AAPL (buy, promoted, at target). Add a monitoring note to recheck after next desk run for any strategy demotion signals or new promoted candidates in underused families (FX/indices/crypto) before adding exposure.

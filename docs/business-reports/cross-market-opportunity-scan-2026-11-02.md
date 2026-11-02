# Cross-Market Opportunity Scan — 2026-11-02

## 1. Tradable universe and cross-market groups

Source: `/home/stocks/state/business-market.json` (date 2026-11-02). Universe is 28 instruments, 26 tradable. Groups:

- **Equities (8):** AAPL, MSFT, NVDA, AMZN, GOOGL, META, JPM, XOM — nasdaq, 290 bars, 2025-09-08 to 2026-10-30, all `tradable: true`.
- **ETFs (6):** SPY, QQQ, IWM, XLK, XLE, GLD — nasdaq, 290 bars, all tradable.
- **Indices (2):** COMP, NDX — nasdaq, tradable (no strategy tested on them).
- **FX (5):** EURUSD, JPYUSD, GBPUSD, SGDUSD, AUDUSD — frankfurter, 294 bars, all tradable.
- **Crypto spot (3):** BTCUSDT, ETHUSDT, SOLUSDT — binance, 1000 bars to 2026-11-02, all tradable.
- **Futures (4):** BTCUSDT-PERP, ETHUSDT-PERP — binance_perp, 1000 bars, tradable; **CL, GC** — alphavantage, `bars: 0`, `tradable: false`, reason "no cached series".

Snapshot context: NAV 998,800 IDR vs 1,000,000 capital; cash 698,800; gross 600,000; 4 open positions (XLE long, XOM long, GLD short, NVDA long), 150,000 IDR each; leverage 0.601; drawdown 0.12%; trades today 4/20.

20-day returns show the cross-market split: XLE +11.46%, XOM +14.17% vs NVDA -12.53%, GOOGL -18.53%, META -15.53%, AMZN -4.44%, QQQ -7.88%, COMP -6.45%, NDX -7.87%. Crypto all negative (BTC -5.47%, ETH -8.03%, SOL -10.72%). FX broadly flat (GBPUSD +1.50%, AUDUSD +1.23%, EURUSD -0.47%). GLD -6.41% 20d supports the standing short.

## 2. Signals/selection and candidate leaderboard

Source: `/home/stocks/state/business-candidates.json` — `menuSize: 41`, `evaluated: 1066`, gates minSharpe 1.0, maxDrawdown 0.25, minTrades 30, minOOS 10, OOS Sharpe 0.5. 23 pass. All passers are trend/momentum/mean-reversion on XLE, XOM, GLD, NVDA; **no CL/GC, futures, index, FX, or crypto entries pass or exist on the menu.**

Leaderboard (by full-sample Sharpe, with OOS Sharpe / full & OOS trades / DD):

1. XOM trend 15/20 — Sharpe 2.28, OOS 2.45, 64 (20) trades, DD 13.4%, turnover 23.8%.
2. XOM trend 10/40 — 1.95, OOS 2.47, 42 (13), DD 17.2%, 8.9%.
3. XLE trend 30/40 — 1.87, OOS 2.33, 34 (10), DD 14.0%, 8.0%.
4. XLE trend 10/20 — 1.81, OOS 2.26, 61 (14), DD 13.9%, 17.0% **(promoted, validated)**.
5. XLE trend 10/30 — 1.72, OOS 1.14, 50 (17), DD 10.9%, 10.4% **(research challenger)**.
6. XOM trend 10/30 — 1.71, OOS 2.30, 33 (13), DD 22.7%, 10.6% **(promoted)**.
7. GLD momentum 30/0 — 1.15, OOS 1.37, 89 (18), DD 13.9%, 27.8% **(promoted)**.
8. NVDA mean-reversion 20/1 — 1.06, OOS 0.74, 101 (27), DD 18.9%, 86.4% **(promoted)**.

Lower-edge passers lean on OOS Sharpe just above 0.5 (NVDA 10-period OOS 0.71 with 140.4% turnover; XLE 10/40 OOS 0.63). High-Sharpe reject: XOM trend 20/60 Sharpe 2.06 / OOS 3.75 but only 12 (5) trades, failing the trade-count gate. Live book per snapshot: four promoted validated strategies (XLE 10/20, XOM 10/30, GLD momentum, NVDA MR 20); one research challenger (XLE 10/30). All four held positions are at target — desk decisions all "skipped – already at target".

## 3. Constraints and tradability rules

- **CL/GC untradable** (no cached Alphavantage series): blocks direct commodity trend carry, roll yield, and clean commodity legs; energy/gold exposure must run through XLE (equity) and GLD (ETF) proxies. Source portfolio report §3 and thesis §3.
- **Risk limits** (snapshot `risk.limits`): maxPositionPct 0.2, maxGross 1.0, maxLeverage 2.0, maxDrawdown 0.25, maxDailyLoss 0.05, maxOpenPositions 6, maxDailyTrades 20, minNotionalIdr 5,000, maxOrderNotionalPct 0.2, killSwitchFile `risk-kill-switch`. Current drawdown 0.12%; 4 of 6 slots; 4 of 20 daily trades.
- **Data window constraint:** nasdaq instruments carry 290 bars; 60-slow crossovers produce thin trade counts (fails minTrades). FX 294, crypto/perp 1000.
- **Uncommitted classes:** no index, FX, or crypto strategy has been evaluated; indices COMP/NDX trade as underlyings but are not on the strategy menu. No NVDA 10-period promotion despite passing.
- **Sector concentration:** energy = 50% of gross / 30% of NAV (portfolio report §1); portfolio target 25% combined energy.

## 4. Actionable opportunities ranked (expected qualitative support)

1. **Promote XOM trend 15/20** — highest measured Sharpe 2.28, OOS 2.45, DD 13.4%, 64 (20) trades; passes all five gates with consistent OOS; support highest of any candidate. Caveat: adds energy net exposure — requires energy trim first to respect the 25% NAV target.
2. **Promote research challenger XLE 10/30** (OOS 1.14, DD 10.9%, turnover 10.4%) — smoother overlay complementary to promoted 10/20; QA sign-off needed.
3. **Energy concentration fix** (XLE+XOM = 30% NAV vs 25% target) — trim the weaker energy leg or split into a non-energy name before any gross expansion.
4. **Diversification via non-energy trend** (SPY or XLK trend, JPM trend) — zero non-energy names pass today outside GLD; required to justify lifting gross from ~60% toward 80–90%.
5. **Crypto exploration** — BTC/ETH/SOL all down 20d with maxMove 14–24% and 1000 bars of sample; perp trades at slight discount (BTC 78576.6 vs spot 78617.17); no strategy exists. Needs new universe entry plus validation; high downside-hedge potential but no evidence yet.
6. **Retain GLD short** as the standing downside hedge; 20d gold weakness supports the position.
7. **Restore CL/GC series** — sole path to direct commodity trend; keep proxies until restored.

## 5. Verdict on what to validate next

Validate in this order: (a) re-check XOM 15/20 through the five gates via QA and resolve the energy-cap tradeoff before adding energy net exposure; (b) promote the XLE 10/30 challenger after QA sign-off; (c) build and test at least one non-energy trend (SPY/XLK/JPM) to break the 30% energy bind; (d) NVDA — require OOS Sharpe ≥ 1.0 or cut the cap from 15% to 10% before more capital (10-period variant cuts DD to 14.8% but 140.4% turnover); (e) collect CL/GC series, then compare direct commodity trend vs proxy legs. Hold cash ~70% of NAV and the GLD short until (a)–(c) resolve; no CL/GC exposure until data is restored.

Cross-check sources: `/home/stocks/state/business-market.json`, `/home/stocks/state/business-snapshot.json`, `/home/stocks/state/business-candidates.json`, `/home/stocks/virtual-office/docs/business-reports/portfolio-construction-2026-11-02.md`, `/home/stocks/virtual-office/docs/business-reports/strategy-research-thesis-2026-11-02.md`. Facts only; no code or config changes made.

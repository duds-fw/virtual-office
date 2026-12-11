# Standing Intelligence Refresh — 2026-12-12 04:31

**Task:** task_j7c234 (Standing intelligence refresh) | **Owner:** be (Market Intelligence)
**Produced by:** orchestrator (direct; the delegation budget for this tick was spent on the risk, compliance and data-integrity lanes)
**State read:** `/home/stocks/state` — the office's live state, named by `site.json` `stateDir` and by the running service. Every figure below is read from that directory, not from a scratch state.
**Business date:** 2026-12-12 (office clock, Asia/Jakarta). **Market file generated:** 2026-12-11T21:33:55.914Z
**Capital:** 1,000,000 IDR, SIMULATED. This office is not a licensed broker, investment adviser or fund manager.

## 1. The picture in one line

**Broad, synchronised risk-off in the US and a violent two-way tape in crypto, with FX flat and gold caught in the middle.** Median 1-day moves: US equities −3.04%, US ETFs −3.05%, equity indices −3.03%, crypto −6.97%, FX −0.32%.

## 2. By market family (tradable instruments only, medians)

| Market family | n | Series ends | 1d | 5d | 20d |
|---|---:|---|---:|---:|---:|
| US Equities | 8 | 2026-12-10 | −3.04% | −3.44% | −6.12% |
| US ETFs | 6 | 2026-12-10 | −3.05% | −4.55% | −7.40% |
| Equity Indices | 2 | 2026-12-10 | −3.03% | −5.81% | −8.37% |
| Foreign Exchange | 5 | 2026-12-11 | −0.32% | +0.02% | −2.04% |
| Digital Assets (spot) | 3 | 2026-12-10 | −6.97% | +8.92% | −15.81% |
| Monero | 1 | 2026-12-10 | −3.72% | +38.84% | −24.58% |
| Futures | 2 | 2026-12-10 | −4.02% | +9.02% | −10.69% |

## 3. What moved

**Best five days:** XMRUSD +38.84% (1d −3.72%), ETHUSDT-PERP +9.02%, ETHUSDT +8.99%, BTCUSDT-PERP +9.02%, BTCUSDT +8.92%.
**Worst five days:** NVDA −16.60% (1d −5.46%), XLK −7.71%, GOOGL −6.76%, XOM −1.32% (20d flat), GLD −1.37% (20d −7.40%).

Three things are worth naming separately:

1. **Crypto is moving both ways at once.** Spot and perpetuals are down ~4–7% on the day and up ~9% over five days; Monero is up 38.84% over five days but down 24.58% over twenty. That is a violent whipsaw, not a trend. The XMRUSD 30-bar momentum that drives `XMRUSD-mean_reversion-entry2-period30` is running against a series whose 20-day shape has reversed inside a month.
2. **US beta is uniformly down, not selectively.** Eight of eight equities, six of six ETFs and both indices are negative on the day, with a tight −2.9% to −4.2% band. NVDA at −16.60% over five days is the outlier, and XLK at −7.71% is the sector that has led.
3. **Gold is not behaving like a haven.** GLD is −4.13% on the day and −7.40% over twenty sessions, in the same tape as equities. Gold fell *with* risk, not against it.

## 4. FX is the quiet one

Five FX pairs, all within −0.77% to +0.18% over five days, with EURUSD at 1.082 and the 20-day median at −2.04%. No FX series shows a session move near the 5% class ceiling. The FX book is where a stable signal would live if the office wanted one — though no FX rule is currently promoted.

## 5. What this means for the office's book

| Position | Direction | Mark-to-market | Read |
|---|---|---:|---|
| GLD 15% of NAV | **short** | +5,569.24 IDR unrealised | **Working.** Gold fell 4.13% on the day and 7.40% over twenty sessions; the short is the one leg of the book that has made money. |
| IWM 15% of NAV | **long** | 0.00 (entered at the mark) | **Under pressure, but unmeasured.** IWM is −3.05% on the day, −4.55% over five, −6.70% over twenty, in a tape where every one of the 14 US instruments is red. The position was entered on 2026-12-11 at the then-current mark, so no adverse move has yet been reflected in the account. |

**The office is long small-cap beta into a synchronised US drawdown, and short a metal that is falling with the same drawdown.** Both legs are the right side of their own rules' signals, but the book as a whole is one-directional in a market where every US instrument is down at once. The drawdown stands at 8.87% against a 25% limit, so there is no pressure to act — but the intelligence read is that the long IWM leg is the one carrying the risk, and it is the leg that has no mark-to-market yet.

## 6. Findings

1. **Correlated drawdown, not idiosyncratic.** The 3% median across equities, ETFs and indices means the book's IWM long is exposed to a factor move, not a stock-specific one. Diversification across the 14 US instruments would not have helped today; only exposure size would.
2. **The XMRUSD series is the least trustworthy tape in the file** — +38.84% over five days and −24.58% over twenty. It passes every data-integrity rule (739 bars, zero missing sessions) but it is the series most likely to produce a stop-out or a signal flip. It is not the office's largest exposure, which is fortunate.
3. **Gold is not a hedge in this tape.** Any reasoning that treats a GLD short as diversification from an IWM long is wrong for this week: the two positions are moving in the same direction as the market, not against each other. The GLD leg is short and profits; the IWM leg is long and loses. Their correlation is what matters for the gross 30%, not their labels.
4. **CL and GC remain untradable** on data grounds and no promoted rule uses either, so nothing in the office's book depends on the weakest feeds.

## 7. Recommendation

Hold. There is no signal here that the risk engine has not already priced into the book, and the drawdown is 8.87% against a 25% limit with 0 trades placed today. Re-read the IWM leg after the next US session closes, and watch for the first mark-to-market on it: it is currently the only position whose unrealised result is not yet a real number.

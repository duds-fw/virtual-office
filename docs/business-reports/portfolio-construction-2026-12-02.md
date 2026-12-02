# Portfolio Construction Review

Portfolio construction, allocation and exposure for 2026-12-02 (previous review: 2026-11-02). All figures come from `state/business-snapshot.json`. Simulated trading only — no live broker, no real capital.

- **NAV**: 938,080.50 IDR (capital 1,000,000 IDR; realised PnL -55,532.76 IDR)
- **Cash**: 941,040.46 IDR = 100.3 % of NAV
- **Gross exposure**: 286,233.20 IDR = 30.5 % of NAV (limit 100 %)
- **Net exposure**: -2,959.96 IDR = -0.3 % of NAV
- **Leverage**: 0.305x (limit 2x)
- **Open positions**: 2 of 6 allowed
- **Trades today**: 0 of 20 allowed; refusals 0; kill switch off
- **Drawdown**: 6.19 % (ceiling 25 %); fees paid 7,495.77 IDR

## Positions against the 20 % per-instrument cap

| Symbol | Side | Units | Avg price (IDR) | Last (IDR) | Value (IDR) | % NAV | Headroom to 20 % |
|---|---|---|---|---|---|---|---|
| AAPL | buy | 0.02179094 | 6,463,575.25 | 6,499,794.00 | 141,636.62 | 15.1 % | +4.9 pp (45,979 IDR) |
| GLD | sell | 0.02370978 | 6,112,093.76 | 6,098,606.15 | 144,596.58 | 15.4 % | +4.6 pp (43,019 IDR) |

The cap is 20 % of NAV = 187,616 IDR per instrument. Neither position breaches it. Together they are 30.5 % of NAV, which is the entire gross book.

## Concentration and correlation

- Two instruments carry the whole book. Single-name risk is the only risk that can move NAV today.
- AAPL is long US equity, GLD is short gold. The drivers differ, but a dollar or real-rate move hits both legs at once, so the pair is not a hedge.
- The GLD leg is backed by **two** promoted strategies on the same symbol. Strategy count is not diversification: both strategies fold into one instrument and one 20 % cap.
- Against the 11-02 review (40 % equity, 30 % ETF, 20 % indices, 5 % FX, 5 % digital), deployment has roughly halved: 15.1 % equity, 15.4 % ETF, no indices, FX or digital exposure.

## Promoted strategies carrying each position

| Strategy | Symbol | Carries | Evidence (snapshot) |
|---|---|---|---|
| AAPL-trend-fast10-slow20 | AAPL | yes, long | Sharpe 1.15, held-out 1.64, max DD 12.4 %, 40 trades (floor 30), hit rate 75 % |
| GLD-momentum-lookback30-threshold0 | GLD | yes, short | Sharpe 1.37, max DD 13.9 %, 98 trades, held-out Sharpe 1.22 on 27 trades |
| GLD-momentum-lookback30-threshold0-02 | GLD | same leg, not a second exposure | Near-duplicate of the GLD signal above |

Five of the 20 strategy records are promoted. IWM and XMRUSD are promoted but hold no position; both were last decided "no entry signal". IWM carries a caveat of ~110 % turnover and a 20-trade held-out sample. XMRUSD's promotion record states simulated trading only.

## Queued proposal: COMP mean reversion (research only)

`COMP-mean_reversion-entry2-period30` sits in `exchange/strategies/` with status `research` and `validation: null`. It is **not validated and must not be traded on this document's word**. Full-sample Sharpe is 0.81, below the 1.0 promotion floor, on a 35 % hit rate; the 2.31 held-out Sharpe rests on 10 trades, and the in-sample window lost money (-2.85 %, Sharpe -0.47). Leave it queued and require a fresh full-sample measurement before any promotion.

## Recommendations

- **AAPL — HOLD.** 15.1 % of NAV, 4.9 pp under the cap, unrealised +789 IDR. The last decision was "already at target" and the promoted trend signal has not flipped. Adding would press a 12.4 % max-drawdown strategy against the cap for no new evidence.
- **GLD — HOLD, with a trim trigger.** 15.4 % of NAV, 4.6 pp under the cap, unrealised +320 IDR. Trim to about 12 % of NAV if a second GLD leg opens or the instrument reaches 18 %, so the 20 % cap is met by design rather than by luck.
- **ADD — not this week.** Cash is 100.3 % of NAV and two promoted strategies sit idle, but deploying by hand would bypass signal discipline, the only mechanism keeping the 20 % cap intact.

## Risk summary

Drawdown 6.19 % against a 25 % ceiling; gross 30.5 % against 100 %; leverage 0.305x against 2x; 2 of 6 positions; 0 of 20 trades; 0 refusals. The largest single risk is that one instrument, GLD at 15.4 % of NAV, is backed by two promoted strategies: the desk can double into a single name while believing it has diversified, because only the 20 % cap stands in the way and one more leg would reach it.

*Prepared by the Portfolio Owner.*

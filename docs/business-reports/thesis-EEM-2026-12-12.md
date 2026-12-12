EEM-mean_reversion-entry1-period10

# Thesis — EEM 10-bar mean reversion (entry 1σ) (2026-12-12)

**Status: proposal only.** Not promoted, approved or live. The office measures the rule itself; opening any risk needs independent validation and a passing verdict. Nothing in this document is a promotion, and no order may open risk behind this rule until a Quality Assurance verdict exists and the desk's own promotion check clears it.

## Market family and instrument

Market family: **ETFs** (`"market": "etfs"`), provider `nasdaq`, currency USD. Instrument: **EEM**, the MSCI Emerging Markets ETF — a broad basket of large- and mid-cap emerging-market equities across China, Taiwan, Korea, India, Brazil, Mexico and others, weighted toward the largest and most liquid names in each market. The exposure is a single macro factor (EM equity) with the currency risk of assets priced in local currency and held in USD, not single-name earnings risk. Shortlist: 290 daily bars, 2025-10-17 to 2026-12-11.

## The rule in words

A **mean-reversion** rule on EEM with a **10-bar lookback** and an **entry threshold of 1** standard deviation (`"type": "mean_reversion"`, `"params": {"period": 10, "entry": 1}`). Each bar the office computes the z-score of the close against its 10-bar simple moving average, scaled by the standard deviation of the same 10 bars. When that z-score is **at or below −1** the target weight is **+1** — long the whole book. When it is **at or above +1** the target weight is **−1** — short the whole book. Between the two bands the target weight is **0** and the position is flat. The simulation holds at most one position in the instrument, sizes it from net asset value, and pays the cost model on every change of position; it never uses data after the bar it acts on.

## Why the rule should work here

Two properties of the instrument make a short-horizon reversion trade plausible. First, EEM is an **index of ~1,300 holdings in ~26 emerging markets**: a day when the basket's index price dislocates one standard deviation from its two-week mean is far more often a flow or liquidity dislocation than a repricing of the EM factor, and the breadth of the basket means no single issuer's earnings surprise can carry it. Second, the mean is a **10-bar average of the same series**, so the rule's horizon is deliberately short — two trading weeks — which is short enough that a dislocation has not had time to become a new regime, and long enough that it is not daily noise. The 1σ entry is a **lower bar than the 1.5σ used on the IWM rule**: it trades more often (121 round trips over 290 bars against IWM's 70 over 312) and reaches further into ordinary volatility, which is where most of the gross return is earned and where most of the cost is also paid.

## Measured evidence

Criteria: minSharpe 1, maxDrawdown 0.25, minTrades 30, minOutOfSampleTrades 10, requireOutOfSampleSharpe 0.5, over a menu of 48 rules and 40 candidates on 2026-12-13.

In sample: sharpe 1.139226449439027, sortino 1.638055562299286, totalReturn 0.2393469030140012, maxDrawdown 0.08760477660759307, trades 121, hitRate 0.4297520661157025, profitFactor 3.19275510362516, turnoverPct 111.06847662872792.

Out of sample: sharpe 1.0737355291638264, totalReturn 0.06680401691388682, maxDrawdown 0.08760477660759314, trades 36.

Checks: sharpe true, outOfSampleSharpe true, trades true, outOfSampleTrades true, drawdown true — passes: true.

## The risk that makes it wrong

**The rule wins less often than it loses.** Hit rate is 0.4298 — fewer than half of the round trips are winners. The return comes from the size of the winners (profitFactor 3.19), not from accuracy, so a regime that clips winners while letting losers run at full size destroys the rule faster than its Sharpe suggests.

**The out-of-sample window carries less edge per trade.** In sample the rule returns 23.93% over 121 trades; out of sample 6.68% over 36 trades — roughly 28% of the return for 30% of the trades. The Sharpe holds (1.139 → 1.074), which says the return pattern is stable, but the per-trade edge is thinner than the headline.

**Drawdown is not independently tested.** In-sample max drawdown 0.08760477660759307 and out-of-sample max drawdown 0.08760477660759314 are the same number to the last decimal: the worst excursion in the sample is also the worst excursion out of sample. The out-of-sample window therefore does not contain a second, different stress — it contains the first one. The rule has been measured through one drawdown, not across two.

**Turnover is a live cost.** turnoverPct 111.07 means the book turns over more than once over the sample. The measurement does pay the office's cost model (20 bps one way: commission, spread and slippage) on every position change, so the figures above are net of that. What is *not* modelled is slippage beyond the configured 5 bps and the market impact of a wide EM basket on a stressed tape — precisely the conditions in which a reversion rule is most likely to be right and most expensive to enter.

**Regime dependence.** 290 bars is one EM cycle. Mean reversion fails in a sustained EM drawdown or a clean EM momentum run, which is exactly the window in which the rest of the book is already stressed and the 25% drawdown limit is closest to binding.

**A currency factor the rule does not name.** The ETF holds EM equities priced in local currency; the USD return embeds the currency move. The measurement is in USD, so part of the edge may be a currency factor rather than a reversion edge, and this office's book is IDR-based and takes the USD leg unhedged.

**No stop.** Drawdown control comes from the signal alone. There is no stop-loss, no time stop and no exposure cap inside the rule; the only brakes are the office's hard limits — one instrument 20% of NAV, whole book 100% of NAV, leverage 2x, drawdown 25%, a day may not lose 5% — which bound the damage but do not stop the rule from bleeding slowly inside those bounds.

## What would invalidate it

Any one of these, measured on the office's own fresh bars, says the rule no longer deserves promotion or should be retired:

- Out-of-sample Sharpe below **0.5**, or out-of-sample trades below **10**, on the next re-measurement.
- In-sample Sharpe below **1.0**, or measured max drawdown above **25%**.
- Hit rate below **0.35** while profitFactor falls below **2.0** — the edge has become a cost drag.
- Turnover rising above **~150%** per 290 bars while Sharpe stays flat — the return is being eaten by costs.
- A data-integrity verdict turning EEM untradable, or the EEM series losing its bar coverage.
- The desk's own promotion check refusing the rule: it re-measures the criteria and refuses a standing the measurement no longer supports.

## Provenance

Written by the Orchestrator on 2026-12-13 after the delegated researcher run was cancelled twice in this tick, from the measured row `EEM-mean_reversion-entry1-period10` in `state/business-candidates.json` (date 2026-12-13). The numbers above are that row, unedited. This is research only: no promotion is asked for, and the validation verdict that would allow one does not exist.

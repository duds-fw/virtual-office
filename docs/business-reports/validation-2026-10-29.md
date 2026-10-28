# Independent Validation — XOM-trend-fast10-slow30

- Date: 2026-10-29
- Validator: quality_assurance (independent of research author)
- Candidate source: `/home/stocks/state/business-candidates.json`
- Registry / account source: `/home/stocks/state/business-snapshot.json`
- Thesis reviewed: `/home/stocks/virtual-office/docs/business-reports/thesis-2026-10-29.md`
- Promotion criteria: `/home/stocks/virtual-office/strategy.js` (`PROMOTION_CRITERIA`)
- Risk ceiling: `/home/stocks/virtual-office/business-config.js` (`RISK.maxDrawdownPct = 0.25`)

## 1. Candidate under validation

Candidate ID `XOM-trend-fast10-slow30`: XOM, NASDAQ, USD, equities, trend crossover with fast SMA 10 and slow SMA 30. Evaluation window 2025-09-03 to 2026-10-27, 290 daily bars. The rule reads long when the 10-day average is above the 30-day average and flat otherwise; no shorts or leverage. The registry params, thesis, and candidate row match this definition exactly.

## 2. Evidence checked

- Candidate row `XOM-trend-fast10-slow30`, including `metrics`, `outOfSample`, and `checks` flags.
- Registry entry in `business-snapshot.json` for the same 290-bar window (203 in-sample bars, 87 out-of-sample bars).
- Current thesis `thesis-2026-10-29.md` (measured evidence and promotion-check sections).
- Risk limits: published drawdown ceiling 25%.

I re-compared every metric against each threshold; the candidate's self-reported `checks.*` and `passes` values agree with my comparison. The new 2026-10-29 evidence superseded the 2026-10-28 report notes, which cited older in-sample/out-of-sample figures (Sharpe 1.6685 / 2.7786, 12 holdout trades) and must not be used as current evidence.

Current measured evidence:
- Full sample: Sharpe 1.5533, Sortino 1.9086, total return 41.91%, max drawdown 22.66%, trades 32, hit rate 46.88%, profit factor 5.08, turnover 10.56%.
- Out-of-sample holdout: Sharpe 2.0548, total return 14.11%, max drawdown 6.51%, trades 18, hit rate 88.89%, profit factor 1,706.7.
- In-sample component: Sharpe 1.1099, max drawdown 22.66%, 19 trades.

The out-of-sample Sharpe exceeded the full-sample Sharpe (2.05 vs 1.55) with materially smaller drawdown (6.5% vs 22.7%), which supports edge retention rather than in-sample curve fitting.

## 3. Promotion criteria — each checked independently

Promotion criterion | Threshold | Measured | Result
-------------------|-----------|----------|-------
Sharpe | >= 1.0 | 1.5533 | MET
Out-of-sample Sharpe | >= 0.5 | 2.0548 | MET
Trades | >= 30 | 32 | MET
Out-of-sample trades | >= 10 | 18 | MET
Max drawdown | <= 25.0% | 22.66% | MET

Headroom is least for max drawdown: 2.34 percentage points (22.66% vs 25.00%). Sharpe, trade count, and both out-of-sample criteria clear with modest but positive margins.

## 4. Findings that do not change the verdict

- Drawdown headroom is thin: a worse energy down-leg could breach the 25% stop.
- 32 total and 18 out-of-sample trades are few independent trend episodes; small-sample risk is high.
- XOM is a single-name energy exposure with oil/gas, policy, and event risk; no hedge; whipsaw risk in range-bound regimes.
- Bar-based metrics understate slippage, commissions, and headline-gap execution.
- The registry already shows the position as promoted, and its pre-existing validation reference predates this evidence check; this file becomes the current validation evidence.

## 5. Verdict

PASS. `XOM-trend-fast10-slow30` clears all five promotion criteria on the current 290-bar measured evidence, and the thesis figures agree with the candidate file to reported precision. The binding weakness remains drawdown (22.66% against a 25% ceiling). QA independently validated this candidate; it did not write the rule and did not promote it.

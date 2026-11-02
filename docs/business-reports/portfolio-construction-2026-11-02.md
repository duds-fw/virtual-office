# Portfolio Construction & Strategy Review — 2026-11-02

## 1. Current Allocation & Concentration vs Limits

NAV 998,800 IDR on 1,000,000 IDR capital; cash 698,800; gross 600,000 (60.1% of NAV), net 300,000 (30.0%). Four open positions at 150,000 IDR each (15.0% of NAV): XLE long energy ETF, XOM long energy equity, GLD short gold ETF, NVDA long tech equity. Per-name weights are inside the 20% max-position limit; gross 60.1% is inside the 100% max-gross and leverage 0.60 is far below the 2.0 cap. Drawdown 0.12% vs 25% limit; 4 of 6 slots and 4 of 20 daily trades used. Concentration risk sits in sector, not in names: energy is 50% of gross / 30% of NAV (XLE + XOM correlated), with tech single stock 25% of gross and a lone GLD short providing the only macro hedge. Cash is unusually high at 70% of NAV.

## 2. Strategy Edge Assessment and Gaps

Five strategies are on the book; four are promoted and validated: XLE-trend-fast10-slow20 (Sharpe 1.81, OOS 2.26, drawdown 13.9%, hit 73.8%, PF 5.13), XOM-trend-fast10-slow30 (Sharpe 1.71, OOS 2.30 but in-sample hit only 15.8% vs OOS 76.9% — regime-dependent), GLD-momentum-lookback30-threshold0 (Sharpe 1.15, OOS 1.37, DD 13.9%, 18 OOS trades), and NVDA-mean_reversion-entry1-period20 (Sharpe 1.06, OOS 0.74, hit 40.6%, turnover 86.4%). Edge is real but uneven: XLE/XOM strongest, NVDA marginal and high-cost, GLD OOS sample thin. One challenger, XLE-trend-fast10-slow30, remains in research (OOS Sharpe 1.14) and is unvalidated. All four promoted positions are already at target (desk decisions all "skipped — already at target"). Gaps: scope is narrow (four names, two sectors), no non-energy/non-tech strategy is live despite tradable JPM/SPY/XLK, and commodity exposure is proxy-only.

## 3. Market & Liquidity Constraints (CL/GC Untradable)

Standing reconciliation/risk/liquidity/data reports are all CLEAR: no cash or position mismatch, 26 of 28 instruments tradable, all four held names liquid, NAV flat, drawdown 0.12%. The constraint is CL and GC futures, which are untradable (no cached Alphavantage series). This blocks direct commodity trend carry and forces energy/gold exposure through XLE and GLD proxies, removing futures-only roll yield and clean market-neutral commodity legs. It also keeps the universe below its full potential (28 stat instrument menu, 26 usable).

## 4. Recommendations for Next Allocation Cycle

1. Hold all four promoted positions at current target weights — they passed promotion criteria and are at target; no trade needed today.
2. Cap combined energy exposure at 25% of NAV (it is 30%); trim the weaker energy leg or split into a non-energy name before adding gross.
3. Watch NVDA: OOS Sharpe below 1 with 86% turnover; reduce cap from 15% to ~10% or pair with a trend overlay until out-of-sample improves.
4. Diversify before expanding gross: validate and promote at least one non-energy/non-tech strategy (SPY/XLK trend or JPM trend) and promote only after QA sign-off; then lift gross from ~60% toward 80-90% with 5-6 names at ~12-15% each.
5. Do not deploy CL/GC until the data gap is restored; in the interim keep XLE/GLD proxies and record the constraint.
6. Retain the GLD short as the portfolio's standing downside hedge.

## 5. Verdict

HOLD the current portfolio. The four promoted targets are validated, aligned, and within all risk limits; standing reports are CLEAR and there is no mismatch or liquidity gap on held names. A wholesale rebalance is not warranted. Redeploy cash incrementally only after universe diversification and NVDA turnover remediation; energy concentration must be reduced first. No exposure to CL/GC until data is restored.
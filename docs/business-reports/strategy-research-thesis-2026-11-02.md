# Strategy Research Thesis — 2026-11-02

## 1. Current candidate menu and measured criteria

Sweep of 41 menu entries over 1,066 parameter combinations (window 2025-09-08 to 2026-10-30, 290 bars each) with gates Sharpe ≥ 1.0, max drawdown ≤ 25%, ≥ 30 full-sample trades, ≥ 10 OOS trades, OOS Sharpe ≥ 0.5. Twenty-three candidates pass all five. All passers are trend crossovers on XLE/XOM/XOM? — XLE and XOM plus one GLD momentum and two NVDA mean-reversion; no CL/GC/futures entries exist on the menu.

Representative measured passers (Sharpe / hit / DD / turnover):

- XOM trend 15/20: Sharpe 2.28, hit 79.7%, DD 13.4%, turnover 23.8% (OOS Sharpe 2.45, 20 trades).
- XLE trend 10/30: Sharpe 1.72, hit 90.0%, DD 10.9%, turnover 10.4% (OOS Sharpe 1.14, 17 trades).
- XLE trend 10/20: Sharpe 1.81, hit 73.8%, DD 13.9%, turnover 17.0% (OOS Sharpe 2.26, 14 trades).
- XOM trend 10/30: Sharpe 1.71, hit 48.5%, DD 22.7%, turnover 10.6% (OOS Sharpe 2.30, 13 trades).
- GLD momentum 30/0: Sharpe 1.15, hit 77.5%, DD 13.9%, turnover 27.8% (OOS Sharpe 1.37, 18 trades).
- NVDA mean-reversion 20/1: Sharpe 1.06, hit 40.6%, DD 18.9%, turnover 86.4% (OOS Sharpe 0.74, 27 trades).
- XLE trend 30/40: Sharpe 1.87, hit 82.4%, DD 14.0%, turnover 7.95% (OOS Sharpe 2.33, 10 trades).
- XOM trend 20/40: Sharpe 1.61, hit 67.7%, DD 21.0%, turnover 7.9% (OOS 0.62? no — OOS Sharpe 2.60 but OOS trades 8, fails gate).

Lower-edge passers with thin margin (NVDA 10-period, XLE 5/20, XLE 15/40) rely on OOS Sharpe just above 0.5 and are not preferred for promotion without further evidence.

## 2. Continuity of promoted 4 strategies and research challenger

Four strategies are promoted and validated: XLE 10/20 trend, XOM 10/30 trend, GLD 30-lookback momentum (short), NVDA 20-period mean reversion (promoted 2026-10-29 to 2026-11-02 per snapshot), each with QA validation records. Measured edges: XLE 10/20 Sharpe 1.81 (OOS 2.26, DD 13.9%, hit 73.8%, PF 5.13); XOM 10/30 Sharpe 1.71 (OOS 2.30 but in-sample hit 15.8% vs OOS 76.9% — regime dependent); GLD momentum Sharpe 1.15 (OOS 1.37, DD 13.9%, 18 OOS trades); NVDA mean-reversion Sharpe 1.06 (OOS 0.74, hit 40.6%, turnover 86.4%). All four desk decisions are "skipped — already at target", i.e. current positions reflect the promoted set. Research challenger XLE 10/30 trend (OOS Sharpe 1.14) remains unvalidated, thesis pending QA sign-off.

## 3. Constraint analysis: two untradable instruments CL/GC

Standing data patrol (2026-11-02 10:54) reports 26 of 28 instruments tradable; CL and GC futures are untradable (no cached Alphavantage series). All reconciliation/risk/liquidity reports are CLEAR on held names and NAV; the constraint is data, not account state. Consequence: no direct commodity trend carry, no futures roll yield, and commodity exposure must run through XLE (energy equity) and GLD (gold ETF) proxies, which are equity-beta substitutes rather than clean commodity legs. Universe potential is capped below 28 instruments. Do not deploy CL/GC until the series is restored; retain the constraint in research records.

## 4. Next research priorities aligned to portfolio review

1. Fix energy concentration: combined XLE+XOM is 30% of NAV (limit target 25%); research the weaker of the two and a split into a non-energy name before adding gross.
2. NVDA turnover remediation: 86.4% turnover with OOS Sharpe 0.74 below 1.0; cap 15%→10% or pair with a trend overlay until OOS improves.
3. Diversification candidates: validate and promote at least one non-energy/non-tech strategy (SPY or XLK trend, JPM trend) — QA sign-off required before promotion.
4. Promote challenger XLE 10/30 only after it clears the same five gates with sustained OOS performance.
5. Restore CL/GC data, then reassess direct commodity-trend carry vs proxy legs.

## 5. Verdict

High confidence (0.75) that the promoted four-strategy set remains the correct live book: all clear gates, standing reports CLEAR, positions at target, no mismatch. Confidence on incremental redeployment is lower (0.55) pending energy trim and NVDA OOS improvement. Next checkpoints: (a) energy below 25% of NAV, (b) NVDA OOS Sharpe ≥ 1.0 or cap reduced to 10%, (c) one additional non-energy strategy promoted with QA sign-off, (d) CL/GC tradability restored. Until (a)-(c) resolve, hold cash at ~70% of NAV and keep GLD short as the standing downside hedge. No CL/GC exposure until data gap restored.
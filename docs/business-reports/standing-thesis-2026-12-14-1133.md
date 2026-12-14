# Standing thesis refresh (2026-12-14 11:33 UTC)

Scope: routine refresh between scheduled intakes. Source: `/home/stocks/state/business-candidates.json` (date 2026-12-11, menuSize 98, evaluated 40). Simulated only.

## Strongest candidate now
**MXNUSD-momentum-lookback30-threshold0** (fx, frankfurter, 2025-10-17..2026-12-11, 295 bars) is the strongest candidate on the measured record: passes all checks (sharpe, OOS sharpe, trades, OOS trades, drawdown). Metrics: Sharpe 1.19, Sortino 1.72, total return +11.90%, max drawdown 9.72%, 98 trades, hit rate 73.5%, profit factor 1.85, turnover 24.3%. Out-of-sample: Sharpe 4.23, total return +14.66%, max drawdown 2.40%, 20 trades. It is already in the promoted set (per business snapshot context).

Runner-ups (also passing, same symbol family): MXNUSD-momentum-lookback30-threshold0-02 (Sharpe 1.19, OOS Sharpe 4.23) and MXNUSD-momentum-lookback20-threshold0 (Sharpe 1.08, OOS Sharpe 2.15).

## Fact that would change the call
A material drop in out-of-sample Sharpe below the promotion/validation floor, or a drawdown breach beyond the measured 9.72% max (approaching the 25% book limit context), or evidence the MXNUSD momentum edge decays (negative OOS return over the next evaluation window) would downgrade this candidate and trigger re-evaluation/retirement review.

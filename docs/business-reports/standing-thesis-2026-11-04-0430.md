# Standing thesis refresh — 2026-11-04 04:30

Scope: independent standing thesis refresh for the current promoted-strategy context at 2026-11-04 04:30. Evidence was taken from the current candidate measurements and canonical book state; no new strategy was invented, no parameter was changed, and no promotion decision was taken in this patrol.

**Strongest measured candidate.** XOM-trend-fast10-slow40 remains the strongest surviving candidate on out-of-sample evidence. Over 290 bars from 2025-09-09 to 2026-11-02, it passed all standard gates with in-sample Sharpe 1.7757, maximum drawdown 17.23%, 36 trades and 50.0% total return. Its out-of-sample result was Sharpe 1.9198 across 11 trades, 12.44% total return, and a 6.51% drawdown. That hold-out Sharpe is above the gate of 0.5 and its OOS trade count is above the gate of 10.

**Comparison candidate.** XOM-trend-fast15-slow20 shows higher in-sample Sharpe at 2.04595208122924, but its out-of-sample Sharpe is only 1.389166219520088. The measured ordering therefore favours fast10-slow40 on the hold-out basis, while requiring fresh-bar confirmation on either parameterisation. The call changes if either candidate fails the current gates: Sharpe below 1, maximum drawdown above 0.25, fewer than 30 trades, out-of-sample Sharpe below 0.5, or OOS trade count below 10.

**Promoted book context.** Five strategies are currently promoted: XLE-trend-fast10-slow20, XOM-trend-fast10-slow30, GLD-momentum-lookback30-threshold0, NVDA-mean_reversion-entry1-period20 and XOM-trend-fast15-slow20. Validated candidates stand at 0, research candidates at 1 and retired strategies at 0. The book holds XOM and NVDA on the equity side and XLE long against GLD short. Gross open exposure is 583,150.45 IDR or 59.4% of NAV, with net exposure 288,478.34 IDR or 29.4% of NAV, four open positions and NAV of 981,640.95 IDR. The risk posture leaves room relative to the 100% gross, 2.0 leverage, six-position and 25% drawdown boundaries.

**Candidate readership.** Market coverage contains two non-tradable futures, CL and GC, with no cached series; both remain outside validation. Other instruments are tradable with 290–1,000 bars, and the market gaps array is empty. Candidate evaluation should keep existing promotion and validation disciplines, and any new promotion should remain limited to simulated trading pending independent validation.

**Patrol verdict.** The thesis remains anchored on XOM-trend-fast10-slow40 by hold-out Sharpe, with XOM-trend-fast15-slow20 documented as higher in-sample but weaker out-of-sample. No gate has changed at this timestamp, and no strategy should be described as independently validated until the documented validation stage confirms it. Mandatory owner gates remain open; strategic decisions dec_fgbdi, dec_3n3qe, and dec_i55f1 are unresolved and are not resolved by this patrol.

Boundaries observed: live trading OFF, real capital OFF, external publishing OFF.

Source: `/home/stocks/state/business-candidates.json`, `/home/stocks/state/business-snapshot.json`, `/home/stocks/state/business-market.json`.
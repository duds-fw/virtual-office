# Standing thesis refresh — IWM-mean_reversion-entry1-5-period10 (2026-11-25 05:32)

**Call unchanged.** The thesis stands as measured, validated research; this refresh opens no new order and grants no new promotion.

**Subject.** `IWM-mean_reversion-entry1-5-period10`: IWM, ETFs (nasdaq, USD), mean reversion, period 10, entry 1.5, 302 bars (2025-09-15 to 2026-11-24). The shortlist, registry and hand-off JSON `exchange/strategies/IWM-mean_reversion-entry1-5-period10.json` carry the same id and parameters; that proposal points back to `thesis-2026-11-25.md`. No id or parameter mismatch.

**Measured evidence.** Shortlist (generatedAt 1795576369749) and registry agree: Sharpe 1.5250, max drawdown 0.0437, 70 trades; OOS Sharpe 0.8070 on 22 trades. All five checks true (sharpe, OOS sharpe, trades, OOS trades, drawdown). Registry verdict `pass`, status `promoted`, promotedAt 1795584729545 (validationAt 1795584729635); in-sample Sharpe 1.6847 on 44 trades. Written thesis reports total return 20.28%, hit rate 57.1%, profit factor 7.65 — consistent with the fresh measurement, not new evidence.

**Risk.** OOS Sharpe 0.8070 clears the 0.5 floor but sits well below the 1.68 in-sample Sharpe, on a thin 22-trade held-out sample; turnover is 114%, so fees and slippage can erase the edge. Registry notes already flag ~114% turnover and the small OOS sample. The five-day return on the held instruments is mixed, so the rebound may still be a failing bounce.

**What changes the call.** One fact only: a fresh desk re-measurement on the declared window putting OOS Sharpe below 0.5. That flips the validation to fail and the call to demote/exit; nothing in these four files does so today.

**Scope.** Snapshot shows NAV 933,396.19 IDR, two open positions (AAPL 15.07%, GLD 15.07%), no IWM position; the last IWM order was an orphan exit. This document measures and records — it does not trade.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

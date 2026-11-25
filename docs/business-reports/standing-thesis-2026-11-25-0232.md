# Standing thesis refresh — IWM-mean_reversion-entry1-5-period10 (2026-11-25 02:32)

**Call unchanged.** The thesis stands as measured, validated research; this refresh opens no new order and grants no new promotion.

**Subject.** `IWM-mean_reversion-entry1-5-period10`: IWM, ETFs (nasdaq, USD), mean reversion, period 10, entry 1.5, 301 bars (2025-09-15 to 2026-11-23). The shortlist, registry and hand-off JSON `exchange/strategies/IWM-mean_reversion-entry1-5-period10.json` carry the same id and parameters; that proposal points back to `thesis-2026-11-25.md`. No id or parameter mismatch.

**Measured evidence.** Shortlist (generatedAt 1795554170062) and registry agree: Sharpe 1.5276, max drawdown 0.0437, 70 trades; OOS Sharpe 0.8070 on 22 trades. All five checks true (sharpe, OOS sharpe, trades, OOS trades, drawdown). Registry verdict `pass`, status `promoted`, promotedAt 1795573929524; in-sample Sharpe 1.6887 on 44 trades. Written thesis reports the same numbers and adds total return 20.28%, hit rate 57.1%, profit factor 7.65 — consistent, not new evidence.

**Risk.** OOS Sharpe 0.8070 clears the 0.5 floor but sits well below the 1.69 in-sample Sharpe, on a thin 22-trade held-out sample; turnover is 114%, so fees and slippage can erase the edge. Registry notes already flag ~110% turnover and the small OOS sample. The 20-day return is negative: the rebound may just be a failing bounce.

**What changes the call.** One fact only: a fresh desk re-measurement on the declared window putting OOS Sharpe below 0.5. That flips the validation to fail and the call to demote/exit; nothing in these four files does so today.

**Scope.** Snapshot shows NAV 928144.25 IDR, two open positions (AAPL, GLD), no IWM position; the last IWM order was an orphan exit. This document measures and records — it does not trade.

Read-only patrol: no state changed, no order placed; simulated book only, live trading and real capital off.

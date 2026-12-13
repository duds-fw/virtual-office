# Standing Thesis Refresh — 2026-12-14 12:00 (office tick)

## Strongest candidate now (one paragraph)
The strongest candidate in the current shortlist is **MXNUSD-momentum-lookback30-threshold0** (symbol MXNUSD, momentum, lookback 30, threshold 0). It sits at the top of the candidate list and is consistent with an already-promoted sibling (MXNUSD-momentum-lookback30-threshold0 is in the promoted set), indicating the MXNUSD momentum family has the clearest existing desk endorsement among the 40 research candidates. Confidence is limited: the market snapshot shows 50/50 instruments with `bars=0` and `err=null` (no bar history), so signal quality and edge cannot be independently re-validated from current market data in this tick.

## Fact that would change the call
- **Upgrade/confirm:** refreshed market bars for MXNUSD (and peers) show positive momentum persistence over lookback 30 with drawdown within limits, and the candidate's measured edge survives out-of-sample validation.
- **Downgrade/invalidate:** MXNUSD momentum signal flips negative on refreshed bars, or data refresh confirms the zero-bar condition persists (making the thesis untestable / untradable), or risk limits would be breached by adding exposure.

## Data-integrity constraint
- /home/stocks/state/business-market.json: 50 instruments, gaps empty, but 0 bars for every instrument. Thesis confidence is capped until bars are restored.

## Evidence
- /home/stocks/state/business-candidates.json (40 candidates; top entries MXNUSD momentum family, CAT momentum family)
- /home/stocks/state/business-snapshot.json (8 promoted strategies, no trades today)
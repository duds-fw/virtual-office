# Standing intelligence refresh — 2026-12-14

Owner: BE (patrol) · Evidence: `node business-report.js digest`, `/home/stocks/state/business-market.json`, `/home/stocks/state/business-snapshot.json`.

## Market data integrity (headline)
- Digest reports: "No market data gaps (50 instruments)". No gap flagged in market summary.
- Desk decisions today: 6 skipped (GLD/IWM/GLD/MXNUSD already at target; AAPL no entry signal; XMRUSD no entry signal). No order placed, no refusal due to data.

## Coverage / watch
- Instruments in play across promoted strategies: GLD, IWM, AAPL, XMRUSD, MXNUSD, CAT, EEM (7 symbols) + 17 research strategies covering others (50 instruments total per digest).
- XMR (Monero, kraken) price 372.08 USD, volume 9,169.85 (from digest). XMRUSD strategy present but no entry signal today.

## Flags
- Demotion signals surfaced for XMRUSD-mean_reversion-entry2-period30 and GLD-momentum-lookback30-threshold0-02 (remeasurement). Data/measurement inconsistency between digest demotion record and registry promoted status — flagged for data-integrity patrol.
- No stale/missing bar evidence observed in this patrol pass; full bar-level audit deferred to data-integrity patrol.

Verdict: Market data clean at headline level (no gaps). No intelligence-driven action.

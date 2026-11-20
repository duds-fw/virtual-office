# Standing liquidity/spread patrol - 2026-11-20

Sources: business-market.json (gen 1795137430673); business-snapshot.json (gen 1795137430690). Both dated 2026-11-20.

No bid/ask/spread/depth field exists in either file; market gaps = []. No spread figure is reported.

## Findings

1. tradable:false: GC bars 0, "no cached series" (market.json 628-638); CL 112 bars, 49 missing sessions, longestHole 3, last 96.88, "30.4% of expected sessions missing" (603-627). Not tradeable; other 26 tradable:true, reasons [].
2. No fills or refusals today: newest fill IWM sell fil_mwn41qbt002 at 1795066166153 (2026-11-19); 24 fills all pre-2026-11-20, 24 orders all filled, tradesToday=0 (snapshot 739-1004, 1019). Decisions: 2 skipped (IWM no entry signal; AAPL already at target), lines 2221-2233.
3. Last bars 2026-11-18 (ageDays 2) equities/ETFs/indices/crypto, 2026-11-19 (ageDays 1) FX and CL, GC none. Change cannot be measured from one snapshot with no spread field.

## Clear
26/28 tradable, gaps []. Sole position AAPL buy 140,194.68 IDR (snapshot 19-28); no CL/GC exposure.

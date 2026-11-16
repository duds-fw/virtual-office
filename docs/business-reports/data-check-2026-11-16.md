# Market Data Check — 2026-11-16

Source: `/home/stocks/state/business-market.json` (date 2026-11-16, generatedAt 1794819769726) — 28 instruments checked.

## Failed instruments (`tradable: false`)

### CL

- Market: futures (commodity) · provider: alphavantage · currency: USD
- Reasons (verbatim from the file):
  - `30.3% of expected sessions missing`
- Data on record: bars 108 · ageDays 3 · missingSessions 47 · longestHole 3 · longestFlatRun 0 · maxMovePct 0.0427 (≤ maxMoveLimitPct 0.2) · ret1d 0.018079673135852792
- Note: its hole (3), flat run (0), freshness (3 days) and move (4.3% vs 20% limit) all pass; it fails only the missing-sessions rule (47 of ~155 expected sessions ≈ 30.3% > 10%).
- Verdict: **May not be traded today.**

### GC

- Market: futures (commodity) · provider: alphavantage · currency: USD
- Reasons (verbatim from the file):
  - `no cached series`
- Data on record: bars 0 — no series exists, so ageDays, missingSessions, longestHole, longestFlatRun, maxMovePct and ret1d are all absent; no other criterion can be evaluated.
- Verdict: **May not be traded today.**

## Summary

- 28 instruments checked; 2 failed (CL, GC); 26 are `tradable: true` with empty `reasons`, each within its asset class's limits (ageDays ≤ 3, longestHole ≤ 2, longestFlatRun ≤ 1, maxMovePct below maxMoveLimitPct, currencies USD/USDT).
- The `gaps` array was verified directly from the file: `"gaps": []` — empty, matching the board's "gaps=none". The two failures above are recorded as instrument-level `tradable: false`, not as gaps.

No configuration was changed; findings are reported only.

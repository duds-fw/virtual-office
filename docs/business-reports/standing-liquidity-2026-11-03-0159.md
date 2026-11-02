# Standing market-making patrol — 2026-11-03 01:59

Book: 4 positions, 150,000 IDR each (XLE long, XOM long, GLD short, NVDA long). Market file date 2026-11-03.

| sym | last close | 20d range proxy | tradeability |
|---|---|---|---|
| XLE | 70.02 | ret20d +11.46%; max 1-bar 4.66% (2026-08-10) | tradable; bars 290; missingSessions 10; longestHole 1; ageDays 4 |
| XOM | 187.25 | ret20d +14.17%; max 1-bar 5.23% (2026-04-01) | tradable; bars 290; missingSessions 10; longestHole 1; ageDays 4 |
| GLD | 355.78 | ret20d −6.41%; max 1-bar 10.27% (2026-01-30) | tradable; bars 290; missingSessions 10; longestHole 1; ageDays 4 |
| NVDA | 204.64 | ret20d −12.53%; max 1-bar 8.74% (2026-08-27) | tradable; bars 290; missingSessions 10; longestHole 1; ageDays 4 |

- Range proxy: market file carries no OHLC high/low and no volume series for any instrument — spread and depth are not measurable from it; `tradable:true` + `reasons:[]` is the only tradeability verdict.
- Not tradable (no cached series, bars 0): CL, GC (provider alphavantage). Not held; reported, not dropped.
- Staleness: every equity/ETF series ends 2026-10-30 (ageDays 4) while crypto ends 2026-11-02 (ageDays 1) — equity/ETF feed is one session behind; all four holdings are quoted off the 10-30 close.
- Wide 20d move on a long: NVDA −12.53% over 20 sessions (max 1-bar 8.74%), largest absolute 20d drift in the book; XLE/XOM 20d drift is two-sided energy beta (+11.46% / +14.17%).
- Snapshot marks: all four positions report unrealisedPnlIdr 0 despite 20d moves up to ±14% — marks are not being re-struck against the 10-30 close.
- Gaps array in the market file is empty; no instrument flipped tradable=false among the 24 cached series (only CL, GC fail).
- FOLLOW-UP: holdings priced off a 4-day-stale series with zero volume/OHLC cached — NVDA (last 204.64, ret20d −12.53%) cannot be re-marked or spread-checked; needs a fresher equity/ETF series + volume before the next intake.

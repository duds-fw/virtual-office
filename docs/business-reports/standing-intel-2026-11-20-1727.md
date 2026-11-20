# Standing intelligence — 2026-11-20 17:27

**Verdict: NORMAL.** No degradation signal in the three authority files: `gaps` is empty, 26 of 28 instruments are tradable with both exceptions carrying pre-existing stated reasons, and the four promoted strategies each carry a passing validation. The negative returns below are instrument price moves, not book losses.

Sources: `state/business-market.json` (date 2026-11-20, generatedAt 1795166830940); `state/business-candidates.json` (date 2026-11-20, generatedAt 1795154863576); `state/business-snapshot.json` (date 2026-11-20, generatedAt 1795166830970).

## Market coverage
28 instruments, 26 tradable, `gaps: []`. The two untradable instruments are known data gaps, not new failures:

- **CL** — `tradable: false`; reason: "30.4% of expected sessions missing" (112 bars, 49 missing sessions, longest hole 3).
- **GC** — `tradable: false`; reason: "no cached series" (0 bars).

## PER-INSTRUMENT MARKET RETURNS, NOT book P&L
- Worst 1-day return: **AMZN −3.87%** (`ret1d` = −0.038731605288713).
- Worst 20-day return: **NVDA −31.21%** (`ret20d` = −0.31209650817586365).

These are price returns of individual instruments over the market window ending 2026-11-19. They are not realised or unrealised profit and loss of the office book and must not be read as office losses.

## Candidate-rule shortlist
`menuSize` 41; `evaluated` 1107; 40 candidate entries; **4 pass all five checks** (`passes: true`). Thresholds are reproduced verbatim from the source — no limit is reported as loosened:

`minSharpe` 1 · `maxDrawdown` 0.25 · `minTrades` 30 · `minOutOfSampleTrades` 10 · `requireOutOfSampleSharpe` 0.5

## Promoted strategies
Four strategies carry `status: "promoted"`, with current `promotedAt` (epoch ms):

| id | promotedAt |
| --- | --- |
| `XOM-trend-fast10-slow30` | 1795166830580 |
| `GLD-momentum-lookback30-threshold0` | 1795154863611 |
| `IWM-mean_reversion-entry1-5-period10` | 1795166830560 |
| `AAPL-trend-fast10-slow20` | 1795166830546 |

No new promotion until independent validation; `promotions` is `[]` in this snapshot.

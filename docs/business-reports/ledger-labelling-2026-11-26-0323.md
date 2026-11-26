# Strategy ledger — re-validation labelled apart from promotion

**Date:** 2026-11-26 03:23 UTC
**Task:** task_4ojmvj — Label re-validations apart from promotions in the strategy ledger

## What changed

- `strategy.js`
  - New `revalidate(id, {metrics, validation, by, reason, at})`: confirms a
    standing that already exists. It refuses a strategy that is not
    `promoted` (`not_promoted`) and a missing one (`unknown_strategy`), so it
    can never create a promotion the gate did not pass.
  - `recordHistory()` keeps at most one `revalidated` row per strategy id:
    a confirmation replaces the previous confirmation instead of appending,
    so the retained history is not filled by the desk's 10-minute heartbeat.
  - `promote()` now labels the event `revalidated` when the strategy was
    already `promoted` before the call, and `promoted` on the first
    promotion. The promotion event keeps its own row.
  - `module.exports` exposes `revalidate`.
- `business-desk.js`
  - `applyReconciliation()` sends the `refresh` decision to
    `strategy.revalidate()` instead of `strategy.upsert(status:'promoted')`.
  - `promotionRecords()` still reads only `action === 'promoted'` rows; the
    comment now states that a re-validation is not a promotion.

## Before / after history shape

Measured on a scratch copy of `state/strategies.json`
(`AGENCY_STATE_DIR=/tmp/opencode/ledger-proof`), two consecutive
`revalidate()` calls on XOM plus one on GLD:

| | history rows | promoted | revalidated | demoted |
|---|---|---|---|---|
| before | 500 | 499 | 0 | 1 |
| after | 500 | 497 | 2 | 1 |

Two re-validations of the same strategy produced **one** `revalidated` row,
not two. The 500-row cap evicted the two oldest `promoted` rows; no new
`promoted` row was appended. The `demoted` row for
`CL-mean_reversion-entry1-period10` (2026-11-25 21:42) is still present.

Live history is still the pre-fix shape (499 promoted / 1 demoted) because
no desk cycle has run since the change; new cycles will no longer append a
`promoted` row for a strategy that already stands.

## Proof the promoted set and the risk engine are unchanged

- `risk-engine.js approvedStrategies()`: **6 before, 6 after**, identical ids:
  `AAPL-trend-fast10-slow20`, `GLD-momentum-lookback30-threshold0`,
  `GLD-momentum-lookback30-threshold0-02`,
  `IWM-mean_reversion-entry1-5-period10`,
  `XMRUSD-mean_reversion-entry2-period30`, `XOM-trend-fast10-slow30`.
- `strategy.js list`: 6 promoted, same set.
- Demotion path untouched: `demote()` still writes `action: 'demoted'` with
  actor and reason; the scratch check found the CL record intact.
- No hard limit changed; no live trading, real capital or external publishing
  was enabled.

## Checks

- `node tools/business_test.js` — **195 passed, 0 failed**
- `node tools/sop-consistency-check.js` — **327 passed, 0 failed**

## Caveat

Historical duplicate `promoted` rows written before this change remain in
`state/strategies.json` until the 500-row cap evicts them. They were left in
place because `state/` is the live book and the task called it read-only
evidence; the fix stops new duplicates rather than rewriting the record.

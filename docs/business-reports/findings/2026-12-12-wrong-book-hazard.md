# Finding — the office's hand-run tools can report on a book that is not the office's

**Date:** 2026-12-12 (office clock, Asia/Jakarta) | **Found by:** orchestrator, during the standing risk patrol
**Severity:** reporting integrity. **Money:** none — every figure involved is simulated capital.
**Status:** open, not yet fixed.

## 1. What happened

This tick's first call to the risk engine was:

```
$ cd /home/stocks/virtual-office && node risk-engine.js report
{
  "killSwitch": false,
  "nav": 1000000,
  "cash": 1000000,
  "gross": 0,
  "openPositions": 0,
  "tradesToday": 0,
  "positions": [],
  "promotedStrategies": []
}
```

A pristine book: one million rupiah, no positions, no orders, nothing promoted.

**That book does not exist.** The office's live book, in `/home/stocks/state`, is:

| | Value |
|---|---:|
| NAV | 911,274.16 IDR |
| Cash | 911,274.16 IDR |
| Gross exposure | 273,468.06 IDR (30.01% of NAV) |
| Open positions | 2 (GLD short 15%, IWM long 15%) |
| Drawdown | 8.87% against a 25% limit |
| Realised P&L | −83,470.68 IDR |
| Promoted strategies | 5 |

The cause was the shell's environment: `AGENCY_STATE_DIR` was set to `/tmp/agency-live-payload-test`, a scratch directory left behind by a test harness. `site-paths.js` resolves the state directory **environment first, profile second**, so the scratch directory won over `site.json`'s `stateDir`:

```js
const STATE = process.env.AGENCY_STATE_DIR
  ? path.resolve(process.env.AGENCY_STATE_DIR)
  : path.resolve(PROFILE.stateDir || path.join(__dirname, 'state'));
```

The live service is unaffected: it runs with `AGENCY_STATE_DIR=/home/stocks/state`, which is the same path the profile names, and the board API answered every call from the live board throughout this tick.

## 2. Why it matters

**A risk report read from the wrong book would have been a false report, not an obvious error.** The output above is well-formed JSON with every field inside its limits: drawdown 0% of 25%, gross 0% of 100%, 0 trades of 20, kill switch off. It would have passed a reader's eye as "all clear", while the real book carried two positions, a −83,470.68 realised loss and 8.87% of drawdown.

The mandate says failed checks and losses are reported, never hidden, and that no report may claim a limit is looser than the mandate allows. A report that describes a different portfolio cannot be checked against the mandate at all. This is the 2026-10-28 split-book incident (`incident-split-book-2026-10-28.md`) returning in a new shape: that time the office traded in two books; this time the office could *report* on the wrong one.

The near-miss was caught only because the risk patrol cross-checked the tool's output against the snapshot's own `account` block. Nothing in the tool's output flagged the mismatch.

## 3. What is affected

Every hand-run business command resolves its state the same way and prints no indication of which directory it read:

| Command | What it would print from the wrong book |
|---|---|
| `node risk-engine.js report` | A risk state with no positions and no promotions — **the dangerous one**: it looks like a clean bill of health. |
| `node portfolio.js account` | NAV 1,000,000, no positions, no realised loss. |
| `node portfolio.js reconcile` | A reconciliation that passes, over the wrong ledger. |
| `node strategy.js list` | An empty or partial registry. |
| `node market-data.js price <SYM>` | A price from the scratch market cache. |
| `node business-desk.js run` | A desk run over the wrong book — and it would **write** to it. |

The last row is the serious one: `business-desk.js run` is not a read-only command. Run against a scratch state it refreshes, sweeps, promotes and trades a book that is not the office's, and writes its snapshot there.

## 4. What was done in this tick

- Every figure in this tick's eight patrol reports was read from `/home/stocks/state` and cross-checked against `business-snapshot.json`'s own `account` block before it was written down.
- Each report now carries a **State read** line naming the directory it read, so a report that came from anywhere else is visible on its face.
- The office's check suite was re-run under the office's own environment (`AGENCY_STATE_DIR=/home/stocks/state`), which is the condition the service runs in: `business_test` 253 passed / 0 failed, `test-state_test` 30 passed / 0 failed.

## 5. Recommended fix — not yet applied

Two changes, both small, both inside the office's own code:

1. **Say which book.** Add the resolved state directory to the JSON output of the business tools (`risk-engine.js report`, `portfolio.js account`, `strategy.js list`, `market-data.js price`, `business-desk.js run`). A wrong-book report then says so in its own first line, and no reader can be misled by a plausible-looking zero.
2. **Refuse to run the desk against a state the profile does not name**, unless the environment names it deliberately and the command says which one it used. `business-desk.js run` writes; it should not write to a directory the office did not claim.

The office's guard for harness-vs-live state already exists (`tools/test-state.js`, `resolveStateDir`, `liveStateDirs`). The fix is to use it in the hand-run tools rather than only in the test harnesses.

**This finding is a report, not a fix.** The code has not been changed in this tick; the change above is the recommendation for the next one.

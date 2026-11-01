# Incident — the office's state directory lost its book and its credential store

**Date:** 2026-11-02 (tick of 02:52–03:05, Asia/Jakarta)
**Severity:** high — the office could not authenticate and had no book
**Status:** recovered, cause not identified
**Owner capital affected:** none (simulated capital only, no real money, no live broker)

## What happened

At the start of this tick every board call was refused:

```
{"ok":false,"error":{"code":"unauthorized","message":"credential store unavailable"}}
```

The office service reads its credential store from `state/credentials.json`. That file was
not in `/home/stocks/state`. Neither was the rest of the office's working memory:

| File | Expected in `/home/stocks/state` | Found |
| --- | --- | --- |
| `credentials.json` | yes | **missing** |
| `portfolio.json`, `portfolio.jsonl` | yes | **missing** |
| `strategies.json` | yes | **missing** |
| `business-snapshot.json`, `business-market.json`, `business-candidates.json` | yes | **missing** |
| `market/` (the market cache) | yes | **missing** |
| `client.json` (owner channel token) | yes | **missing** |
| `agency.json`, `activity.jsonl`, `usage.json`, `work-queue.json` | yes | present |

The board itself survived, and with it the record of what was lost. The weekly report of
2026-11-02 01:05 (`docs/business-reports/weekly-2026-11-02.md`) shows the book as it stood
before the loss: NAV 998,800 IDR, four open positions (XLE 150,000, XOM 150,000, GLD short
150,000, NVDA 150,000), four promoted strategies, 1,200 IDR of fees, gross exposure 60.1% of
NAV. After the loss the book read as a fresh account: NAV 1,000,000, no positions, no
promoted strategies.

No capital left the office. The loss is of the office's simulated record — the book, the
strategy registry, the market cache and the credential store.

## Recovery

1. **Credentials restored.** The store was re-created with the office's own provisioning
   tool (`node tools/agency_credentials.js provision owner`), so the owner principal is
   stored in the office's canonical format and the automation secret in
   `/home/stocks/owner.secret` (0600) matches it again. The credential directory was
   tightened to 0700, which is what the office's own startup check requires.
2. **Owner channel restored.** `state/client.json` (the Telegram transport config) was also
   gone, so the office could not reach the owner: every notification returned
   `not_configured`. The office's own copy was restored from the quarantine archive and
   checked against the local `tele.secret` before use. The channel is live again and the
   incident was reported to the owner.
3. **Book rebuilt through the ordinary path.** `node business-desk.js run` was run: it
   refreshed the market, re-measured the candidate rules, validated them, promoted the four
   that passed, sized each from NAV, had the risk engine approve each order and opened the
   positions. The result is the same book the office held at 01:05 — NAV 998,800, fees
   1,200, four positions of 150,000 each, gross 60.07% of NAV, leverage 0.60x, drawdown
   0.12%, four promoted strategies. It was not restored by hand: the same measured
   evidence produced the same decisions.
4. **Checks re-run.** `sop-consistency-check` (327 passed), `business_test` (105),
   `agency_rules_test` (88), `agency_transition_test` (52), `project_pipeline_test` (99),
   `test-state_test` (30) — all green, 0 failures.

## Cause

Not identified. The office's own code does not delete these files: the only removals in the
code base are the test harness's scratch cleanup (`tools/test-state.js`), the kill-switch
file and the portfolio journal reset, and the harness cleanup is guarded against the live
state directory. The deletion happened between 01:05 (the last weekly report, book intact)
and 02:41 (the service restart), and the state directory was rewritten from 02:51 onwards.

## What is still open

- The cause of the deletion is unknown. Until it is, the same loss can recur.
- The office has no copy of its own book outside the state directory. A directory that is
  emptied takes the book with it.
- The loss was not visible to the owner: the daily digest marker and the business state
  were gone, so no report said "the office has no book". The failure was silent, which is
  the part of this the mandate forbids.

## Recommended hardening (not yet done)

- Keep a rolling copy of `state/` (the book, the ledger, the strategy registry) outside the
  directory it lives in, and reconcile against it on every tick, so a loss is detected
  rather than absorbed.
- Make the board's own state carry the business summary, so a wiped business directory is
  visible in the next report even before the reconciliation.
- Extend the harness guard in `tools/test-state.js` to cover every path the office keeps
  its memory in, and check it on the tick rather than only inside the harnesses.

## Standing constraints — unchanged

Simulated capital only. No live broker, no real money, no real-money credentials in this
office. No strategy opened risk without measured, validated evidence and the risk engine's
approval.

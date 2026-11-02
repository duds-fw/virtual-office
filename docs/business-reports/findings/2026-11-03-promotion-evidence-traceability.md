# Finding — promotion evidence trail mismatch (XLE-trend-fast10-slow20)

**Raised:** 2026-11-03 02:20 (office clock), by the Orchestrator, after the standing
compliance patrol (`docs/business-reports/standing-compliance-2026-11-03-0211.md`).

## What is wrong

`docs/business-reports/exchange/verdicts/XLE-trend-fast10-slow20.json` records:

- `evidence`: `/home/stocks/virtual-office/docs/business-reports/validation-2026-10-29.md`
- `notes`: "pass all five criteria; OOS Sharpe 1.305 and max drawdown 13.94%"

That evidence document is a validation of a **different strategy** — its title reads
"Independent Validation — XOM-trend-fast10-slow30 (2026-10-29)" and it reports
IS Sharpe 1.60, OOS Sharpe 2.41, max drawdown 22.66%. Neither the quoted numbers
(1.305 / 13.94%) nor the cited document matches the strategy it is filed under.

The strategy's own recorded metrics are `sharpe 1.814`, `outOfSample.sharpe 2.257`,
`outOfSample.maxDrawdown 6.29%` (`state/strategies.json`).

## Why it matters

`strategy.js promote()` gates on the strategy's own measured metrics plus the
*existence* of a `validation.result === "pass"` record; it never checks that the
record's evidence concerns this strategy or that its numbers match. A hand-off with a
mismatched evidence file therefore passes the gate, and the desk re-imports the
verdict every tick, so `promotedAt` is rewritten and the broken link persists.

The promotion itself is metric-valid (the live measurements clear the criteria) and
no hard limit was breached; the defect is in the **audit trail** that the compliance
lane and the promotion gate rely on.

## Not a defect (recorded so it is not re-raised)

- `risk.tradesToday === 0` with four filled orders: correct. The orders were placed on
  the previous office day; the counter is day-scoped by design (`risk-engine.js`
  `tradesToday`).
- Fills labelled `currency: "USD"` against IDR notionals: the instrument's quote
  currency, not a valuation error. A ledger label, not a breach.

## Action (owner: quality_assurance / broker_dealer_compliance)

1. Produce an independent validation for `XLE-trend-fast10-slow20` measuring the
   candidate from `state/business-candidates.json`, and write
   `docs/business-reports/validation-<date>.md` with that strategy id in the title.
2. Rewrite the verdict file to cite that document, with the numbers the document
   actually reports, and with a path relative to the office root.
3. Re-import so the registry's validation record matches the evidence.

The office must not paper over this by editing the verdict's notes alone: the
validation has to be re-measured by the role that owns independent validation.

## Resolution — 2026-11-03 02:21 (office clock)

Closed by the broker_dealer_compliance / quality_assurance lane in task_ij8l1b:

- `docs/business-reports/validation-2026-11-03.md` — an independent validation of
  `XLE-trend-fast10-slow20`, measured from the candidate record
  (IS Sharpe 1.814, max drawdown 13.94%, IS trades 61, OOS Sharpe 2.257, OOS trades 14);
  all five criteria met, verdict `pass`. It records that the candidate record has no
  separate in-sample split, so the in-sample figures are the record's own top-level
  metrics.
- `docs/business-reports/exchange/verdicts/XLE-trend-fast10-slow20.json` — rewritten
  with `evidence` as an office-root-relative path and notes that match the document.

Verified after the desk run: `state/strategies.json` now records
`validation.evidence = docs/business-reports/validation-2026-11-03.md`, the strategy
remains `promoted`, and the desk placed no new orders (all four legs "already at
target").

Still open, in the same lane: the `XOM-trend-fast10-slow30` verdict still cites an
absolute path, against the office's relative-path convention, and the fill ledger
still labels `currency: "USD"` against IDR notionals. Both are labelling only.

## Second pass — 2026-11-03 02:51 (compliance patrol)

The compliance patrol re-checked the whole promotion trail and found the trail
still incomplete for two live strategies:

- `GLD-momentum-lookback30-threshold0` and `NVDA-mean_reversion-entry1-period20`
  carry `validation.result: "pass"` but their `validation.evidence` is prose
  ("the held-out third of 290 bars"), not a document. No independent validation
  document exists for either under `docs/business-reports/`. Unlike the XLE case
  there is no wrong-document mismatch — there is simply no document, so these two
  promotions rest on the desk sweep alone.

Queue for the QA lane (broker_dealer_compliance), each a measured validation
document plus a corrected verdict file, exactly as done for XLE on 2026-11-03:

1. `GLD-momentum-lookback30-threshold0` — measured from the candidate record.
2. `NVDA-mean_reversion-entry1-period20` — measured from the candidate record.
3. `XOM-trend-fast15-slow20` — the candidate the Product Owner chose on
   2026-11-03 02:51 to **replace** `XOM-trend-fast10-slow30` by substitution
   (the book already holds XOM at 15.02% of NAV against a 20% one-instrument
   cap, so a second live XOM rule is arithmetically impossible). It must be
   validated and promoted **before** the old rule is retired, and both changes
   must land before the next desk run, so that XOM is never left without a
   backing rule. Measured: in-sample Sharpe 2.28, max drawdown 13.4%, 64 trades;
   out-of-sample Sharpe 2.45, 20 trades.

Note for whoever executes the swap: promoting the new rule while the old one is
live makes the desk size XOM to 30% of NAV, which the risk engine must refuse
(20% one-instrument cap). That refusal is the engine working, and the office
reports it rather than hiding it; the end state is XOM unchanged at 150,000 IDR
once the old rule is retired.

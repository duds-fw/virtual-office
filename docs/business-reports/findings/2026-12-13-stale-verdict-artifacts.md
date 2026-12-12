# Finding — six verdict files on the exchange still assert a `pass` the office no longer measures

**Date:** 2026-12-13 (office clock, Asia/Jakarta) | **Found by:** orchestrator, auditing the exchange's verdict artifacts against the registry
**Severity:** reporting integrity. **Money:** none — the desk re-measures and refuses every one of these; the book is unaffected.
**Status:** open by design — the validator owns its verdict and the office does not rewrite it. Filed so the drift is not hidden.

## 1. What the audit found

Every file in `docs/business-reports/exchange/verdicts/` was read and its quoted numbers compared
with the office's current measurement of the same rule in `state/business-strategies.json`.

Six of them assert `result: "pass"` for a rule that **no longer clears the promotion criteria** on
the office's own measurement today:

| Verdict file | The notes assert | The office measures today | Criterion now failed |
|---|---|---|---|
| `XLE-trend-fast10-slow20.json` | in-sample Sharpe 1.8143, OOS Sharpe 2.2573, 61 in-sample trades | Sharpe 0.9720, OOS Sharpe −1.9419, 57 trades | Sharpe (0.97 < 1) and OOS Sharpe (−1.94 < 0.5) |
| `JPM-mean_reversion-entry1-5-period10.json` | Sharpe 1.007, OOS Sharpe 1.623, 64 trades, OOS 14 | Sharpe 0.5108, OOS Sharpe 0.4462, 70 trades, OOS 18 | Sharpe and OOS Sharpe |
| `XOM-trend-fast10-slow30.json` | "clears all five office criteria; 13 OOS trades" | Sharpe 1.1329, OOS Sharpe −0.0686, 35 trades, OOS 12 | OOS Sharpe (−0.07 < 0.5) |
| `XOM-trend-fast15-slow20.json` | "clears all five configured promotion criteria; OOS Sharpe 0.6079 on 19 trades" | Sharpe 1.6296, OOS Sharpe −0.0787, 71 trades, OOS 18 | OOS Sharpe (−0.08 < 0.5) |
| `XOM-trend-fast10-slow40.json` | "passes all configured promotion criteria" | Sharpe 1.3415, **24 trades**, OOS Sharpe 0.7167, OOS 16 | Trades (24 < 30) |
| `CL-mean_reversion-entry1-period10.json` | Sharpe 1.2047, OOS Sharpe 4.0855, 46 trades, OOS 11 | Sharpe 1.2596, OOS Sharpe 3.6415, 47 trades, **7 OOS trades** | Out-of-sample trades (7 < 10) |

The drift is not a rounding difference. `XLE-trend-fast10-slow20` now has a **negative** out-of-sample
Sharpe against the +2.2573 its verdict file still claims, and `XOM-trend-fast15-slow20` has moved from
+0.6079 to −0.0787 on the same window.

The remaining eleven verdict files — the seven rules the office has promoted and the four that
failed — still describe their rules accurately, and **every promoted rule still clears all five
criteria on today's measurement** (the desk's re-measurement demoted nothing this cycle).

### 1a. One verdict points at no report at all

The same audit of the `evidence` field found that **sixteen of the seventeen verdict files point at
a validation report that exists**, and one does not:

```
DANGL XMRUSD-mean_reversion-entry2-period30.json -> "Candidate in /home/stocks/state/business-candidates.json
      (2026-11-30): sharpe 1.1337 (>=1), out-of-sample sharpe 1.6154 (>=0.5), trades 82 (>=30),
      out-of-sample trades 30 (>=10), max drawdown 0.2358 (<=0.25); all five checks true and passes true.
      Standing thesis 2026-11-28 selects the same id."
```

`XMRUSD-mean_reversion-entry2-period30` is a **promoted** rule, and its verdict file carries a
paragraph of measurement text where the pointer to the validation report should be. There is no
`validation-*.md` on disk for it. A reader who wants to know on what basis the office's strongest
crypto rule is trading has nowhere to go, and the desk's promotion gate does not ask — see §5.

## 2. The safety property held

The desk refused all six, on its own, in the cycle run for this tick:

```
$ node business-desk.js
[business] 6 decision(s) refused: CL-mean_reversion-entry1-period10.json (7 out-of-sample trades is
below 10), JPM-mean_reversion-entry1-5-period10.json (sharpe 0.51 is below 1; out-of-sample sharpe
0.45 is below 0.5), XLE-trend-fast10-slow20.json (sharpe 0.97 is below 1; out-of-sample sharpe
-1.94 is below 0.5), XOM-trend-fast10-slow30.json (out-of-sample sharpe -0.07 is below 0.5),
XOM-trend-fast10-slow40.json (24 trades is below 30), XOM-trend-fast15-slow20.json (out-of-sample
sharpe -0.08 is below 0.5)
[business] desk run: 0 order(s) placed, 0 refused, 15 candidate(s) clear the criteria, 0 strategy(s)
promoted, 0 strategy(s) demoted
```

That is the designed behaviour: a verdict is necessary but never sufficient, the promotion step
re-measures the rule at the moment of promotion, and a refusal is recorded beside the verdict in
the registry (`validation.refused`) rather than in place of it. **No order opened risk behind any
of these six rules, and none can.**

The exposure is to the *reader*, not the book. A file named `verdicts/XLE-trend-fast10-slow20.json`
that says `"result": "pass"` with a Sharpe in its notes is a claim on the record, and the claim is
no longer true.

## 3. Why the files were not rewritten

`business-desk.js` states the rule the office works by: *"A validation is the validator's verdict
and the validator owns it: the office does not rewrite what a validator said."* Rewriting a QA
agent's verdict to carry the orchestrator's numbers would make the office's own record of what it
did unreliable — it would look as though a validator had measured a rule on a date it never
measured it. The verdict file stays as the validator wrote it; the office's current measurement
lives in the registry, and the refusal lives beside both.

So the drift is **filed**, not erased. This document is the office's statement that the six files
above are stale, which files, and by how much.

## 4. What this is a symptom of

The six drifted rules share a shape: they are rules whose series have grown since validation
(314 bars now, against 311–312 at the time of the verdict) and whose out-of-sample window has
therefore changed. A re-measurement is the desk's job every cycle, but the *verdict files* are
written once and never revisited, so they age silently.

The prior tick's checkpoint already named the XLE file as a stale artifact and it was never filed;
this audit widens the finding from one file to six and puts it in the findings folder where a
reader will find it.

## 5. The candidate for a fix (not taken this tick)

The clean fix belongs to the exchange contract, not to this tick's board work: a verdict file
should carry the measurement it was made on — its date and the bar count — so a reader can tell
at once whether it is describing today's rule or a rule from a month ago. The office's
`importDecisions` already stores `validatedBy`, `evidence` and `notes`; it does not store the
measurement's date or bar count, and the verdict schema the agents write has no field for it.

That is a change to the exchange contract and the agent brief that writes it — a design decision
for a later tick, taken through the ordinary proposal and review path, not a silent edit made in
a tick that had other work.

A second, narrower gap belongs with it: `strategy.js promote()` gates on the strategy's own
measured metrics plus the *existence* of a `validation.result === "pass"` record, and it never
checks that the record's evidence concerns the rule being promoted — the defect recorded on
2026-11-03 in `findings/2026-11-03-promotion-evidence-traceability.md`, still open. The XMRUSD
verdict above is that gap in the wild: it was promoted with an `evidence` field that is not a
path. A gate that verified "the evidence resolves to a file, and that file names this rule" would
have refused it. Whether that check belongs in `promote()` or in the desk's import step is a
design decision for the same proposal.

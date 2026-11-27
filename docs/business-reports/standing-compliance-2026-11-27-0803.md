# Standing compliance patrol — 2026-11-27 08:03 (office clock, Asia/Jakarta)

Lane: Compliance · Owner: broker_dealer_compliance
Written by the orchestrator. **This file replaces the concurrent controller's draft
`standing-compliance-2026-11-27-HHMM.md` (written 2026-11-27T01:03:23Z), which has been
deleted.** Two reasons, both stated plainly: the draft's filename carried a literal `HHMM`
placeholder instead of the office-clock minute the patrol lane requires, and several of its
strategy figures disagreed with the office's own registry — including a status that was wrong
in the direction that would have caused harm (below).

**Sources, read only:** `/home/stocks/state/business-snapshot.json` (`generatedAt`
1795740730038 = 2026-11-27T00:52:10.038Z), `/home/stocks/state/strategies.json` (the
registry: 17 rules, 5 promoted, 12 research, and a retained history of 500 entries) and
`/home/stocks/state/business-candidates.json` (the shortlist the registry measures against).
Nothing was traded, configured or written to state.

## The verified picture: no violation, one auditability gap, and four corrections

**1. No limit violation in the office's history.** All 28 orders carry a risk approval, and
every approval sat inside every hard limit: maximum order notional 15.0135% of the 20% cap,
maximum post-trade position 15.0135% of the 20% cap, maximum post-trade gross exposure
74.9592% of the 100% cap, maximum post-trade leverage 74.9592% (identical to gross, because
the two are measured from the same number — see `risk-2026-11-27.md`), maximum 5 open
positions of 6, maximum 3 trades in a day of 20, largest order 152,374.02 IDR against the
186,625.97 IDR cap, smallest order 5,070.14 IDR against the 5,000 IDR floor. The kill switch
is off and `refusals` is empty with `refusalCount` 0 — the office's risk engine has never
refused an order.

**2. The four "orphan exit" orders are real, verified, and are not violations.** The draft's
finding is correct on the facts: four orders carry the reason `orphan exit: strategy "…" is
not promoted` — `ord_mwe95qen001` (NVDA sell, 2026-11-13T00:42:35.375Z),
`ord_mwe95qfj003` (GLD buy, 2026-11-13T00:42:35.407Z), `ord_mwk6t684001` (XOM sell,
2026-11-17T04:23:27.172Z) and `ord_mwq1q9c9009` (IWM sell, 2026-11-21T06:47:50.217Z).
**The draft's reading of them was not.** Every one of the four has `postPositionPctOfNav` of
**0** and is flagged `reduceOnly` (the IWM order carries an empty string in that field, the
others `true`): they are **closes of positions, not openings of risk**. The office's rule is
that no order *opens risk* unless a promoted strategy stands behind it; these four did not
open risk, and the risk engine is required to accept a risk-reducing order — as it does, and
as it must since 2026-11-26 even with the kill switch engaged. The rebuilt unit positions
confirm it: XLE, XOM, NVDA and IWM net to exactly zero across the fills, so every one of
those four orders was flattening a position the office had opened earlier under a rule that
was promoted at the time. **The correct statement is a bookkeeping label, not a breach.**

**3. The auditability gap is where the office's own numbers put it.** Two of 28 orders carry
typed promotion evidence (`riskApproval.backingStrategy` with `id`, `promotedAt` and
`promotedBy`: `ord_mwu2xtwj001` and `ord_mwn41qbt001`). Of the **17 risk-opening** orders,
**one** carries it; the other 16 name their rule in free text only, because the typed fields
arrived on 2026-11-19 and the registry rewrites `promotedAt` on every re-promotion. The
retained history covers 500 entries, 2026-11-25T23:42:09.557Z → 2026-11-27T00:52:09.756Z.
This is an auditability gap, and it is the same finding as `compliance-2026-11-27.md`.

**4. The draft's strategy table did not match the registry.** Four figures were wrong, and
one status was wrong:

| Rule | Draft said | Registry says (`/home/stocks/state/strategies.json`) |
|---|---|---|
| `XOM-trend-fast10-slow30` | **promoted**; "clears all 5 office criteria"; recommendation 1 was to promote it | **research** — promoted 2026-11-23T17:12:09.313Z, then **demoted 2026-11-26T03:53:01.064Z** ("promotion refused: out-of-sample sharpe 0.31 is below 0.5"); current out-of-sample sharpe **0.3125** |
| `XLE-trend-fast10-slow20` | out-of-sample sharpe **−0.75** | out-of-sample sharpe **−1.1366** |
| `XLE-trend-fast10-slow30` | out-of-sample sharpe **−1.34**, total return −8.53% | out-of-sample sharpe **−1.7983**, total return **−10.92%** |
| `XOM-trend-fast15-slow20` | out-of-sample sharpe **−0.10** | out-of-sample sharpe **−0.3578** |
| `NVDA-mean_reversion-entry1-period20` | out-of-sample sharpe −0.63 | −0.6337 — **the draft was right here** |

**The consequential error is the first row.** The draft's recommendation 1 reads "Promote
`XOM-trend-fast10-slow30` — already promoted and clears all criteria". The rule is not
promoted; it was demoted two days ago for failing the out-of-sample sharpe floor of 0.5, and
it still stands at 0.3125. Following the draft would have re-promoted a rule the office's own
criteria check refused, on the strength of a stale promotion record. **The rule was not
promoted, no recommendation was acted on, and no limit or criterion was touched.**

## Two findings that stand from the earlier compliance review and are unchanged

- **`maxLeverage` 2.0 is dead configuration.** The engine measures leverage and gross
  exposure from the same number and checks the 1.0 gross cap first, so the leverage rule can
  never fire — on all 28 approvals `postLeverage` equals `postGrossPctOfNav` exactly. Either
  the gross cap rises to 200% or the leverage ceiling drops to 1.0x. **Neither was touched:**
  the office does not raise a hard limit, and the choice is the owner's.
- **No approval carries a warning or a drawdown measurement** (`warnings: []` on all 28; no
  `drawdown` field on any). The worst day ever measured was −4.8514% on 2026-11-06 — 97% of
  the 5% daily-loss limit — and it was allowed through correctly, without a warning, because
  the near-limit warning mechanism landed on 2026-11-26 (`4d6d0cd`).

## One thing the office should fix, and is not fixed here

**The registry's `promotedAt` is rewritten on every re-promotion**, so the timestamp on a
promoted rule says when it was last re-signed, not when the rule was first promoted, and the
retained history is capped at 500 entries — which, at four re-signings every ten minutes,
covers about 21 hours. A promotion audit that needs to answer "was this rule promoted before
this order was placed?" cannot answer it from the registry as it stands. The office's
compliance evidence therefore lives in order records, and 16 of 17 risk-opening orders have
only free text. **Fixing this is a change to the registry's write path, not a patrol
decision**, and it is recorded as an open item rather than made here.

## One-line report

**No violation: all 28 orders carried complete approvals inside every limit, the four
"orphan exit" orders are verified risk-reducing closes (post-position 0, `reduceOnly`) rather
than unbacked entries, and the real gap is that 16 of 17 risk-opening orders carry only
free-text promotion evidence. The controller's draft of this patrol was replaced because it
called `XOM-trend-fast10-slow30` promoted when the registry demoted it on 2026-11-26 for an
out-of-sample sharpe of 0.31, and it carried three further metric figures that disagree with
the registry. No order was placed, no limit changed, no strategy promoted or demoted.**

---

*Standing compliance patrol by the orchestrator, correcting the concurrent controller's draft
of 2026-11-27T01:03:23Z. No file other than this report and the six 08:01 standing patrols
was written; no order was placed; no limit was changed; no strategy status was altered.*

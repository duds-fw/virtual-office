# Standing compliance patrol — 2026-12-02 10:36 (03:36Z)

Role: business_development_compliance. Sources read: `state/business-snapshot.json` (date 2026-12-02, generatedAt 1796178797761) and `docs/business-mandate.md` (in force). Simulated capital only: 1,000,000 IDR, base IDR.

## Rule-by-rule

| Mandate rule | Result | Evidence |
|---|---|---|
| No order without risk-engine approval (§4, §5) | PASS | 30 orders, 30 `riskApproval` blocks (lines 56–930), 0 without one. `risk.refusals` = [], `refusalCount` 0. `risk.killSwitch` false, `tradesToday` 0 of 20. |
| No strategy promoted without independent validation (§5) | PASS on the record, see caveat | 5 promoted: GLD-momentum-lookback30-threshold0, IWM-mean_reversion-entry1-5-period10, AAPL-trend-fast10-slow20, XMRUSD-mean_reversion-entry2-period30, GLD-momentum-lookback30-threshold0-02. Each carries `validation.result` "pass", a named validator and an evidence report path (lines 1632, 2074, 2252, 2602, 2688). XLE 10/20 refused today — OOS Sharpe -1.42 below the 0.5 floor (line 1374) — so the gate is live, not decorative. |
| Positions sized from NAV (§4) | PASS | NAV 938,080.50. AAPL 141,636.62 = 15.10% of NAV; GLD 144,596.58 = 15.41%; both inside the 20% one-instrument cap. Gross 286,233.20 = 30.51% vs 100%. Leverage 0.3046 vs 2. Drawdown 6.19% vs 25%. Open positions 2 vs 6. |
| Real capital and live broker unreachable (§1) | PASS by construction, not re-verified here | Mandate §1: `boundaries.liveTrading = false`; the one adapter refuses an unauthorised credential read and the harness proves no harness opens it. Snapshot shows only local fills against a 1,000,000 IDR simulated book. |
| Incidents reported, not hidden (§5, §7) | PASS | `refusals` [] is consistent with 0 refusals rather than empty-by-omission; all 5 decisions are listed with reasons ("already at target" ×3, "no entry signal" ×2). XLE's refusal is written into its own strategy record instead of being dropped. |
| Plan boundaries: live trading OFF, real capital OFF, external publishing OFF | PASS | Mandate §1 and §2 fix the capital as one constant, simulated; §7 sends the digest to the owner channel only. Nothing in the snapshot publishes, transfers or places an external order. |

## The anomaly: 5 promoted, 0 validated

The "0 validated" figure does not come from the snapshot and the snapshot contradicts it. All 5 promoted strategies hold `validation.result` = "pass" with a validator named (`quality_assurance`, `qa`) and a dated evidence file. **As written, the mandate is not breached: no promoted strategy lacks a recorded independent validation.** What the evidence does not support is the claim of independence at full strength — for all 5, `validatedBy` and `promotedBy` are the same actor, so separation of duties rests on that actor being distinct from research authorship, which the snapshot does not record. A second caution: `validation.result` is stale-prone — XLE still reads "pass" while today's refusal sits in a nested `refused` block — so any counter reading that field overstates validation rather than returning 0.

## Data-consistency observations (not mandate breaches)

- IWM: `demotedAt` 1795243670044 set with `demotedBy` null, status promoted.
- GLD-momentum-lookback30-threshold0: `demotedAt` 1794261521867 precedes `promotedAt` 1796178797452 — stale field from the re-promotion.
- 0 orders dated 2026-12-02, consistent with `tradesToday` 0.

## Verdict

PASS on all six mandate rules. No failure to report. Open evidence gaps: the origin of the "0 validated" count, validator-vs-promoter independence, and live-broker unreachability, which this patrol took from the mandate rather than re-measured.

# Virtual Stockbroker Company — Risk, Compliance, and Governance Model

## 1 Purpose and boundary

Documentation and establishment only. **No live trading, market data feed, broker
connectivity, order execution, or real-capital deployment is implemented or
authorized.** Existing office governance is authoritative. Proposed/candidate
controls become effective only after ratification, implementation, testing,
gate review, and owner/executive authorization. Draft existing artifacts are
the baseline; this document adds proposed controls and verification gates
required before moving beyond paper-trading recommendations.

## 2 Existing draft versus proposed safeguards

| Area | Status now | Source | This model |
|---|---|---|---|
| Roles/capacity | Usable draft | discovery §4 | Map to risk/compliance owners |
| Autonomy/escalation | Draft proposal | workflows §4-5 | Adopt interim |
| Separation of duties | Draft proposal | workflows §6 | Adopt with named owners |
| Research lifecycle/evidence packs | Draft proposal | research §3-7 | Promotion-gate inputs |
| Pre-trade/pre-activation controls | Proposed (K-01 0/required) | §4 | Implement/test later |
| Exposure/concentration/liquidity | Proposed (TBD thresholds) | §5 | Owner ratify |
| Stress/remediation triggers | Proposed | §6 | Owner sign-off |
| Incident/suspension flow | Draft outline | workflows §8; §7 here | Finalize owners/schema |
| Audit/evidence/retention | Draft outline (D-006 open) | §8 here | Adopt schema/policy |
| Model governance baseline | Not yet documented | workflows §9; §9 here | Owner-approved baseline |

No proposed/draft control counts as operating. A paper-trading recommendation
may cite a control only with an implemented spec, test oracle, review record,
and named owner.

## 3 Independent risk organization and scope

Risk Management has independent blocking authority and never reviews itself. It
uses QA, Network & Security, Security Operations and is accountable for: proposing
controls; independent pre-trade/pre-activation review; exposure monitoring;
escalating model/authority conflicts; emergency recommendations; protecting the
control set. Scope: all research, portfolio construction, paper-trading, and
model activity with any path toward paper or future live action. Risk makes no
suitability judgements beyond evidence and cannot approve its own limit increase.
Compliance and Governance (Security Operations, Business Enablement, Product
Owner) maintains policy/control inventories, prohibited-activity lists,
decision evidence, model authorization records. Technology and Data builds only
from approved specifications and never authors risk acceptance.

## 4 Pre-trade and pre-activation controls

Before research promotion, paper portfolio construction, or simulated order-path
design, all of these must pass review:

1. Charter present with falsifiable hypothesis, explicit null/rejection rule,
   candidate market scope, owning role, start date (research §4). No charter = blocked.
2. Dataset gates DQ-01-DQ-04 documented; pass rate >= 95% (DQ-02) before use.
3. Reproducibility R-03 replayable from seeds, parameters, lineage.
4. Non-author QA challenge using 6-item checklist; conditional/blocked results logged.
5. Risk/compliance checkpoint: exposure, leverage, concentration, liquidity,
   drawdown, cross-market aggregation, control-inventory relevance, audit completeness.
6. Hypothesis-to-paper gate: six evidence-pack items, cleared checkpoint, owner/
   designated-executive paper-trading decision (D-004, D-005).

Technology-built control set (P4) must be deterministic and versioned.
No money/market path: design only; no live connection, adapter, or credential.

## 5 Exposure, concentration, drawdown, liquidity controls

Proposed families; values not operational until owner ratification (D-003):

- Position/concentration: single-asset/sector caps; proposed 20% single-asset
  gross exposure ceiling pending ratification; cross-market aggregation per
  candidate market (P-03).
- Leverage: protected control; no simulated leverage above ratified cap; proposed
  interim 1.0x (no leverage) until owner authorization.
- Drawdown: portfolio- and position-level graduated thresholds; proposed hard
  limit 10% simulated portfolio drawdown triggers Risk suspension recommendation
  plus escalation to Owner; separate daily loss and peak-to-trough limits.
- Liquidity: proposed 5% simulated NAV cash buffer; liquidity tiering; unwind
  time per market; stated cost/slippage model; illiquid simulated assets never
  treated as instantly marketable.
- Crowding/correlation: report cross-asset correlation; flag concurrent positions
  where combined loss scenario exceeds drawdown limit.

Portfolio Management proposes and reports only; it never approves its own limits.

## 6 Stress and remediation triggers (proposed, open values)

- Simulated drawdown exceeds 50% of hard limit.
- Model materially underperforms comparable-regime backtest (R-03).
- Repeated replay mismatch, data-quality shortfall under 95%, schema non-conformance.
- Correlation/concentration indicator beyond ratified cap (pending values).
- Incident or suspected control breach (Security Operations first).
- Unnamed/missing control owner or provenance inconsistency.

Remediation requires corrective actions with owners and dates, then QA closure;
policy changes require Product Owner proposal plus owner approval if strategic.

## 7 Incident and emergency suspension flow

1. Detect/log (control breach to Security Operations first).
2. Triage by Compliance + Security Operations: severity, affected controls, containment.
3. Contain: restrict scope, pause candidate workflows, preserve evidence. Risk
   (Guardian) may recommend suspension; suspensions reduce authority, are recorded
   and escalated.
4. Investigate: gather facts; do not alter audit history.
5. Remediate: corrective action and owner; Owner approves scope/risk change.
6. Close: evidence-backed record, post-incident review, policy proposal if warranted.

Emergency suspension authority sits with Risk/Security; Executive coordinates but
cannot normalize a protected failure. Reactivation needs original gates.

## 8 Compliance, audit, and evidence model

- Audit unit: journal + task/deliverable state (A-01 100% for significant events).
  Every meaningful step needs actor, action, timestamp/state ref, inputs, decision,
  rationale, affected controls, audit refs (workflows §7).
- Deliverables: `kind=doc` (summary + path); `kind=code` needs Git SHA; evidence-pack
  items stored as `kind=doc` linked to journal entries (A-04, research §7).
- No concealment of failures, rejections, blocked tasks, simulated losses; errors
  logged with named reasons; Security keeps deployment-path veto.
- Retention pending D-006; no retention claim until ratified (goal A-02).
- QA confirms closure before advancement and may not accept its own work.
- Candidate controls are not proof of effectiveness until implemented, tested,
  and released under normal gates.

## 9 Model governance

Protected control set. Registry entry required before any simulated fit is cited,
containing ID, domain, hypothesis/scope, dataset lineage/quality, parameters and
seeds, output/config hashes, version, owner, review history, validation, limits,
status (candidate/promoted/retired). Promotion requires 6 evidence-pack items,
cleared challenge, cleared risk/compliance checkpoint, and owner/executive
paper-trading decision (research §10). Retirement or rejection on falsification,
overfitting, unacceptable risk, data failure, or non-reproducibility, evidence
retained. Confidence is never execution authority. Registry baseline changes
require owner approval.

## 10 Roles, escalation, and approver mapping

| Decision area | Prepare | Review | Approve/promote | Block | Executive | Owner |
|---|---|---|---|---|---|---|
| Control set P4 | Technology/Data | Risk, QA | Owner/Exec | Risk, QA | coordinate | strategic |
| Risk limits/thresholds | Risk proposal | Security, QA | Owner only | Security, QA | coordinate | strategic |
| Strategy promotion | Investment Research | Risk, Compliance | Owner/Exec | Risk, Compliance | n/a | strategic |
| Portfolio allocation (proposed) | Portfolio Mgmt | Risk, Compliance | Owner/Exec | Risk | n/a | strategic |
| Incident/suspension | Compliance/Security triage | Security | Exec coord / Owner scope | Security, Risk | coordinate | strategic |
| Model registry baseline | Technology/AI Eng | Risk, QA, Compliance | Owner/Exec | Risk, Security | n/a | strategic |
| Paper-trading recommendation | Trading/Execution + Risk | Risk, QA | Owner/Exec | Risk, QA | coordinate | strategic |

Escalation: Product Owner -> Lead Orchestrator -> Owner. Triggers: blocked >24h
with named reason; no capacity; security/compliance criticality; conflicting
definitions; suspected protected-control breach (immediate Security review); and
owner-level budget/date/scope/risk choice. Autonomy L0-L4 granted only by
documented role/workflow and never self-asserted; safety may reduce a level.

## 11 Thresholds, promotion gates, and verification

Before moving beyond paper-trading recommendations into execution specification
or simulation, all must hold:

- Section 4 controls documented and reviewed.
- Ratified numeric thresholds (single-asset cap, leverage cap, drawdown limit,
  liquidity buffer, correlation flag); proposed defaults are proposal-only until
  ratified (K-01).
- Named stress/remediation triggers with owners/response owners (§6).
- Finalized suspension procedure with named owners/evidence schema (V-005).
- Audit/evidence schema and retention direction per D-006.
- Model governance baseline and registry standards owner-approved.
- Prohibited-activity list and control inventory complete.
- Emergency suspension exercised on paper (tabletop) with record.
- Owner/designated-executive authorization for any scope/risk/date change.
- QA validation and risk/compliance checkpoint clear.

Required: a verification report by QA + Risk + Compliance confirming each item
with evidence refs, then owner authorization. No simulation is designed or
executed before this. Market access, credentials, capital arise only via a
separately authorized implementation cycle.

## 12 Open questions

- Threshold ratification and risk tolerance (D-003).
- Market set/scope (D-001, O-006) and market-specific rules.
- Retention (D-006) and audit implications.
- Paper-trading authorization gates/owner (D-004, D-005).

No live trading, market data feed, broker connectivity, order execution, or
real-capital deployment is implemented or authorized. Candidate controls remain
candidates until implemented and released under normal gates.

# Virtual Stockbroker Company — Autonomous Workflows and Separation of Duties

## 1 Purpose and scope

This document defines scoped (documentation-level) workflows, autonomy levels,
escalation boundaries, evidence-trail expectations, incident/compliance handling,
the candidate-vs-existing-Security-Operations distinction, the separation-of-duties
matrix, and pre-simulation controls for the proposed Virtual Stockbroker Company.
Establishment only: no live trading, exchange/market-data connectivity, brokerage,
credentials, real capital, or trading engine is implemented/authorized. Workflows
remain candidates until adopted via office governance/owner authorization.
Existing office governance remains authoritative.

## 2 Candidate capabilities vs existing Security Operations

Office Security Operations owns operational security review; new stockbroker
security workflows are candidates, not implementations.

| Layer | Status | Owner | Meaning |
|---|---|---|---|
| Existing office security controls | Baseline/implemented | Network & Security; Security Operations | Authoritative now |
| Candidate stockbroker controls (risk limits, audit schema, model governance) | Documented proposal | Risk Management; Compliance/Governance | Needs validation/authorization |
| Candidate technology (adapters, ingestion, reconciliation) | Specification only | Technology and Data | No implementation until roadmap gate |

A candidate control is not evidence of effectiveness until implemented, tested,
and released under normal design, review, and security gates. Security Operations
retains veto over changes affecting access, audit, or market-access scope.

## 3 Scoped workflows (design level)

W-1 Research lifecycle: trigger approved research charter. Steps: define hypothesis/scope; gather/document evidence; run repeatable analysis/backtest hypothesis; record assumptions/limitations; produce research brief; submit review. Roles: Investment Research prepares; Risk reviews exposure; QA validates repeatability. Output: evidence pack/candidate thesis.

W-2 Portfolio proposal: trigger validated research or rebalance review. Steps: build allocation scenario; measure exposure/concentration; document cost/rebalance assumptions; submit proposal. Roles: Portfolio Management prepares; Risk blocks/conditions; Compliance requests evidence. Output: proposed simulated portfolio.

W-3 Paper-trading simulation design: trigger roadmap authorization. Steps: specify order states/lifecycle; define deterministic risk checks; define reconciliation design; define audit events; specify failure handling. Produces specs/tests only, no execution. Roles: Trading/Execution and Technology/Data prepare; Risk/QA review before implementation. Output: approved specification.

W-4 Evidence and reporting: trigger completion of any workflow step. Steps: record deliverable (`kind=doc`) with summary/path; attach evidence refs; update task state; report status. Roles: step owner prepares; QA confirms closure.

W-5 Incident/compliance triage: trigger suspected breach, control failure, anomaly, or rejected check. Steps: detect/log; classify severity; contain scope; escalate; investigate; remediate/record; close with evidence/policy proposal. Roles: Compliance/Governance triages with Security Operations; Executive coordinates; owner approves scope/risk changes.

## 4 Agent autonomy levels

Autonomy is granted by documented role and workflow, never self-asserted.

| Level | Name | Permitted | Prohibited |
|---|---|---|---|
| L0 | Observer | Read/report only | No writes/state change |
| L1 | Researcher | Authorized research/reports | No allocation/control change |
| L2 | Coordinator | Sequence tasks/assign roles | No gate approval/limit change |
| L3 | Implementer | Build/specify scoped tools | No live access/credentials/control weakening |
| L4 | Guardian | Block/condition/escalate; require evidence | No suitability beyond evidence/scope change |

Safety may reduce an agent's level at any time. No level approves its own
permission/limit increase. QA and Risk hold Guardian authority independently.

## 5 Escalation boundaries

Order: Product Owner -> Lead Orchestrator -> owner (strategic authority). Triggers:
blocked >24h; no eligible role capacity; security/compliance criticality;
conflicting definitions; owner-level budget/date/scope/risk choice; suspected
protected-control breach (immediate Security review). Emergency suspension: Risk may
recommend suspending paper workflows for safety; suspension recorded/escalated.
Executive coordinates but cannot normalize a protected failure. Suspensions reduce
authority.

## 6 Separation-of-duties matrix

| Activity | Prepare | Review | Approve/Promote | Execute | Block authority |
|---|---|---|---|---|---|
| Research thesis/evidence | Investment Research | Risk; QA | Product Owner (docs) | n/a (analysis) | Risk; QA |
| Strategy promotion | Investment Research | Risk; Compliance | Owner/Executive | n/a | Risk; Compliance |
| Portfolio allocation proposal | Portfolio Management | Risk; Compliance | Owner/Executive | n/a | Risk |
| Risk limits/thresholds | Risk (proposal) | Security; QA | Owner only | Technology | Security; QA |
| Audit log behavior | Technology (spec) | Security; QA | Owner/Executive | Technology | Security |
| Access/permissions | Technology | Security | Owner/Executive | Technology | Security |
| Paper order path design | Trading/Execution; Technology | Risk; QA | Owner/Executive | Technology | Risk; QA |
| Incident response | Compliance/Security (triage) | Security | Executive (coord.); Owner (scope) | Operations | Security; Risk |

No single role both prepares and approves the same privileged/capital-impacting
decision. Research/Portfolio may not execute controls; Technology may not author
risk acceptance; Executive may not override protected constraints for performance.

## 7 Evidence-trail expectations

Every meaningful step leaves an inspectable record: task/deliverable identity;
`kind=doc` deliverables with summary/path; commit SHA for later code deliverables;
evidence fields (actor/role/agent, action, timestamp/task-state ref, inputs,
decision, rationale, affected controls); audit refs linking research, risk,
compliance, approval; no concealment of failures, rejections, blocked tasks, or
losses (with named reasons); QA confirms closure before gate advancement; Security
retains veto over deployment-related work.

## 8 Incident and compliance handling

Severity: informational/minor/major/critical (security or control breach). Process:
(1) detect/log; suspected control breach goes to Security Operations first.
(2) Triage by Compliance/Governance with Security Operations: classify severity,
identify affected controls, determine containment. (3) Containment: restrict
scope, pause candidate workflows, preserve evidence; Risk may recommend suspension.
(4) Investigation: gather facts; do not alter audit history. (5) Remediation:
document corrective actions and ownership; owners approve scope/risk changes.
(6) Closure: evidence-backed record plus post-incident review and policy proposal
if warranted. No silent normalization of a protected failure.

## 9 Controls required before any paper-trading simulation

No paper-trading simulation may be designed for execution or executed until all
are documented, reviewed, and authorized: market-scope documentation (candidate
markets, conventions, fee/cost assumptions) without live data; deterministic risk
limits/thresholds reviewed and protected as controls; order-state and lifecycle
specification with audit events; reconciliation design (simulated cash/positions)
with exception handling; identity/access/secret-handling baseline with security
review; model governance baseline (registry standards, validation, promotion
gates); compliance control inventory and prohibited-activity list; emergency
suspension procedure with named owners; audit evidence schema/retention
expectations; owner or designated executive authorization for simulation scope
and dates. Paper trading is not real capital activity but must not create false
assurance; QA and Risk validate readiness before Simulation gates open.
Implementation occurs only through later authorized phases/gates
(`design_approval`, `security_signoff`).

## 10 Boundary statement and next artifacts

This document proposes and designs only. It creates no operational system, enables
no market access, and authorizes no capital use. It depends on later artifacts to
harmonize policy: risk/compliance/governance model, requirements/decisions
register, implementation roadmap, final validation, completion report. Proposed
controls remain candidates until ratified/implemented under office governance.
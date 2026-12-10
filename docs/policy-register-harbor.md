# Policy Register — Harbor

**Owner role:** Governance & Audit (`governance_audit`)
**Review date:** 2026-12-10
**Status:** initial skeleton — policies recorded as they are adopted.

## 1. Purpose

Hold the company's policies, each with an owner, the evidence that shows it is
met, and the gate it supports.

## 2. Format

Each policy: ID, title, owner role, statement, evidence, supported gate (if
any), review date.

## 3. Register

### POL-001 — Simulated capital only

- **Owner role:** Market Risk & Limits (`risk_manager`)
- **Statement:** No real orders are placed; no real money moves.
- **Evidence:** `business-config.js` `boundaries.liveTrading = false`;
  `business_test.js` harness.
- **Supported gate:** none (invariant)
- **Review date:** 2026-12-10

### POL-002 — Limits are set by Risk and enforced by the platform

- **Owner role:** Market Risk & Limits (`risk_manager`)
- **Statement:** No desk role may widen, reinterpret or work around a limit.
- **Evidence:** `risk-engine.js` pre-trade check; role charters §13.
- **Supported gate:** `risk_approval`
- **Review date:** 2026-12-10

### POL-003 — No role approves its own work

- **Owner role:** Governance & Audit (`governance_audit`)
- **Statement:** The producing role does not verify, accept or sign the gate it
  needed.
- **Evidence:** role charters §8 and §13; `acceptedBy` / verifier distinct.
- **Supported gate:** all four (`risk_approval`, `compliance_signoff`,
  `design_approval`, `security_signoff`)
- **Review date:** 2026-12-10

### POL-004 — Gate evidence must be complete

- **Owner role:** Governance & Audit (`governance_audit`)
- **Statement:** A gate is not approved without its evidence pack.
- **Evidence:** gate evidence packs; audit cycle.
- **Supported gate:** all four
- **Review date:** 2026-12-10

## 4. Escalation note (this task)

Escalation path unchanged this task. Proposed change — L3 "Client" → "owner
or risk committee" — raised to the owner as part of this task's deliverable
rather than applied here.

## 5. References

- `docs/role-guidelines.md` (R-24)
- `docs/agency-decisions.md`
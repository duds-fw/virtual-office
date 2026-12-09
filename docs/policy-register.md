# Policy Register

- **Owner role:** Governance & Audit (`governance_audit`)
- **Review date:** 2026-12-24
- **Status:** Draft baseline

## Purpose
Register the operative policies/gates and where evidence is expected. Governance & Audit owns the register and audit cycle; it does not direct operations.

## Policies
| Policy | Scope | Source | Evidence expected | Audit cadence |
|---|---|---|---|---|
| D7.2 Acceptance | Project/task acceptance | `docs/agency-decisions.md` (D7.2) | QA verification, PO acceptance record, no self-acceptance (P7/P8) | Per acceptance |
| D10 Owner authority | Strategic decisions | `docs/agency-decisions.md` (D10) | Decision record, options, owner ratification | Per decision |
| D8.2 Drift control | Designed vs shipped | `docs/agency-decisions.md` (D8.2) | Check output, drift report, remediation task | Weekly / on red check |
| Gate: design_approval | Development phase entry | `agency.js` GATES | Approver role (ui_ux_designer or product_owner_product_manager), record | Per gate |
| Gate: security_signoff | Deployment phase entry | `agency.js` GATES | Approver role (network_and_security or security_operations_soc), evidence | Per gate |
| Secrets handling | All repos/docs/state | AGENTS.md / office rules | No secrets in docs/tasks/git; 0600 secret files | Per change/audit |
| Version control | Code/docs changes | AGENTS.md | Local conventional commit before close; no push | Per task |
| No self-acceptance (P7/P8) | Review lane | AGENTS.md / pipeline | Independent acceptor different from evidence producer | Per review |

## Audit notes (2026-12-10 baseline)
- SOP consistency check: 323 passed / 0 failed (after roster/guidelines update).
- Office checks red (pre-existing): capacity_poll_test.js, office_checks_test.js, service_drift_check.js, task_citation_check.js — tracked as defects, not waived.
- Service drift: running Foundry service stale vs tree until safe restart.

## Gaps
- Need evidence links for historical gate approvals.
- Need periodic audit record format (next: `docs/audit-YYYY-MM-DD.md`).

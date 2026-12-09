# Standards Catalogue

- **Owner role:** Enterprise Architecture (`enterprise_architecture`)
- **Review date:** 2026-12-24
- **Status:** Draft baseline

## Purpose
Catalogue the standards the Virtual Office claims to follow, where they apply, and the evidence/gap owner. This is a reference catalogue, not a certification claim.

## Catalogue
| Standard | Scope | Where applied | Evidence | Gap / owner |
|---|---|---|---|---|
| ISO/IEC 25010 (Software product quality) | Product/service quality attributes | Design/review checklists, acceptance criteria, ops SLOs | `docs/role-guidelines.md`, task acceptance criteria, test/check outputs | Define measurable quality model per product line; owner: Enterprise Architecture + QA |
| TOGAF ADM (architecture method) | Architecture lifecycle | Current/target architecture, ADRs, roadmap | `docs/architecture-current-and-target.md`, `docs/adr-register.md` | Formalize ADM phase mapping per project; owner: Enterprise Architecture |
| ISO/IEC 42010 (architecture description) | Architecture descriptions | Architecture views/stakeholder concerns | `docs/architecture-current-and-target.md` | Add stakeholder/view matrix; owner: Enterprise Architecture |
| ISO/IEC 27001/27002 (security controls reference) | Security control selection (reference only) | Gate evidence, secrets handling, access control | `docs/agency-decisions.md`, gate policy, secret-file rules | Control mapping/evidence register needed; owner: Governance & Audit + NetSec/SOC |
| OWASP ASVS/Top 10 (reference) | App/API security verification | Review/security signoff | security checks/tools | Map to gate evidence; owner: NetSec/SOC |

## Rules
- "Referenced" does not mean "certified" or "compliant".
- Every standard entry must name an evidence location or an explicit gap.
- Changes to standards scope are architecture decisions (ADR).

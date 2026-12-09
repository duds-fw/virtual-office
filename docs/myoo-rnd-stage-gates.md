# Myoo (R&D) — Stage Gates

- **Owner role:** Product Owner — Myoo (R&D) (`product_owner_myoo_rnd`)
- **Review date:** 2026-12-24
- **Status:** Draft baseline (aligns with existing Myoo CNL artefacts; does not replace them)

## Scope / alignment
This document defines Foundry-side R&D stage gates for Myoo. It aligns with existing artefacts in `/home/myoo/project-cnl` (read-only reference):
- `CNL_RESEARCH_CHARTER.md`
- `CNL_ROADMAP.md`
- `DECISION_LOG.md`
- `EXPERIMENT_REGISTRY.md`
- `RESEARCH_LOG.md`

No `/home/myoo` data was modified.

## Stage gates
| Stage | Entry criteria | Evidence required | Exit / decision |
|---|---|---|---|
| Charter | Problem/opportunity stated; owner-aware | Charter doc, scope, risk notes | Proceed to experiment or stop |
| Experiment | Hypothesis + metric + timebox | Experiment record, data source, success/fail metric | Evidence review |
| Evidence | Results captured | Measured result, logs/artifacts, decision note | Prototype / iterate / stop |
| Prototype | Evidence supports value | Prototype scope, test plan, rollback/risk | Productize proposal or stop |
| Product | Owner ratifies strategic move | Delivery plan, acceptance criteria, budget/risk decision | Normal delivery pipeline |

## Rules
- R&D moves on evidence, not enthusiasm.
- No write to `/home/myoo` runtime/data (lims.db, audit tree, ig state) from Foundry tasks.
- Strategic scope/budget/risk decisions escalate to owner (D10).
- Gate/acceptance authority boundaries remain unchanged (no gate approval, no delivered-work acceptance).

## Current baseline (2026-12-10)
- Myoo treated as R&D product line per owner decision.
- Existing CNL artefacts present in `/home/myoo/project-cnl` (read-only reference).

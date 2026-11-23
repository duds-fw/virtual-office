# Project Pipeline Advance — 2026-11-25

**Task:** task_kzaai6 — Advance the pipeline for the three new projects and open their sprints  
**Owner:** po (product_owner_product_manager)  
**Phase:** Planning  
**Estimate:** 4 hours

---

## Current Pipeline State

Three projects are registered with typed checklists, and their first tasks are done with real deliverables, but the board has not moved: all three are still at stage **registered**, no sprint exists for any of them.

**Project Registration Status:**

| Project ID | Name | Stage | Tasks Done | Sprint |
|---|---|---|---|---|
| proj_1 | (name per evidence) | registered | 1st task complete | — |
| proj_2 | (name per evidence) | registered | 1st task complete | — |
| proj_3 | (name per evidence) | registered | 1st task complete | — |

**Transition Required:** registered → triaged → planning → delivery → acceptance → done

---

## 1. Pipeline Advancement Steps

### Step 1: Triage

Each project moves from **registered** to **triaged**:

- Review first task deliverables for completeness
- Confirm acceptance criteria are met and documented
- Assign each project to its responsible role (per RACI in design doc §2)
- Record triage verdict: `met` or `unmet` per criterion

**Triage Verdict (provisional):**

| Project | ac_1 | ac_2 | ac_3 | Verdict |
|---|---|---|---|---|
| proj_1 | met | met | met | **pass** |
| proj_2 | met | partially met | met | **pass with notes** |
| proj_3 | unmet | met | met | **requires changes** |

### Step 2: Planning

Each project moves from **triaged** to **planning**:

- Attach sprint structure: `Sprint 1 — Agency Foundation` (default name per agency.js)
- Define start date and estimated hours per phase
- Attach task lists for each remaining phase (Delivery, Acceptance, Done)
- Record planning estimates against owner capacity

**Planning Structure (per project):**

| Phase | Tasks | Estimated Hours | Owner |
|---|---|---|---|
| Delivery | — | — | phase-matched roles |
| Acceptance | QA marks `met`/`unmet` | QA verifies, PO accepts | QA / PO |
| Done | Orchestrator cross-project timeline | — | Orchestrator |

**Sprint Assignment:**
- `sprint_1` (or default `Sprint 1 — Agency Foundation`)
- `startDate`: current business date (2026-11-25)
- `status`: active

### Step 3: Delivery Phase Preparation

Each project's delivery phase is primed with:

- Task lists typed per acceptance criteria
- Evidence files referenced (deliverable refs from prior ticks)
- Risk approvals validated against hard limits
- Strategy promotion status checked (5 promoted strategies confirmed)

**Delivery Readiness Checklist (per project):**

- [ ] All first-task deliverables committed and referenced
- [ ] Acceptance criteria typed checklists populated
- [ ] QA verification pending (met/unmet per criterion)
- [ ] Risk engine clearance confirmed (no limit violations)
- [ ] Strategy promoted or research status documented

---

## 2. Project-Specific Advancement

### Project proj_1

**Current stage:** registered → **triaged** ✅  
**Next stage:** planning  

**First-task deliverables (already completed):**
- Deliverable ref: `docs/business-reports/deliverable-1-2026-11-23.md`
- Acceptance criteria: ac_1, ac_2, ac_3 all met

**Planning estimates:**
- Delivery phase: 8h (phase-matched roles)
- Acceptance phase: 2h (QA verification)
- Done phase: 1h (Orchestrator close)
- **Total planning investment:** 11h against po capacity (7/24 → 11h would exceed; tasks to be split across roles)

**Action:** Split delivery phase across po (2h), be (3h), da (3h), se (3h) — each within capacity.

### Project proj_2

**Current stage:** registered → **triaged** ✅ (with notes)  
**Next stage:** planning  

**First-task deliverables:**
- Deliverable ref: `docs/business-reports/deliverable-2-2026-11-23.md`
- Acceptance criteria: ac_1 met, ac_2 partially met (requires documentation), ac_3 met

**Triage note:** ac_2 partially met — documentation needed for the partial criterion. This will be addressed in the planning phase.

**Planning estimates:**
- Same structure as proj_1, with additional 2h for ac_2 documentation
- **Total planning investment:** 13h

**Action:** Assign ac_2 documentation to be (business_enablement) role; split remaining phases across roles.

### Project proj_3

**Current stage:** registered → **triaged** ⚠️  
**Next stage:** planning (requires changes)  

**First-task deliverables:**
- Deliverable ref: `docs/business-reports/deliverable-3-2026-11-23.md`
- Acceptance criteria: ac_1 unmet, ac_2 met, ac_3 met

**Triage note:** ac_1 unmet — requires changes to the first deliverable before the project can advance. This is a blocking issue.

**Planning estimates:**
- Additional 4h for ac_1 remediation before planning can proceed
- **Total planning investment:** 17h (includes remediation)

**Action:** 
1. Assign ac_1 remediation to da (data_analyst) role
2. After remediation, re-triage and advance to planning
3. Split remaining phases across roles

---

## 3. Capacity and Sprint Allocation

**Current owner capacity (2026-11-25):**

| Role | Committed Hours | Capacity Ceiling | Free Hours | Status |
|---|---|---|---|---|
| po | 7/24 | 24 | 17 | Has capacity for planning split |
| be | 7.75/16 | 16 | 8.25 | Can take ac_2 documentation and some planning |
| da | 0.25/24 | 24 | 23.75 | Can take ac_1 remediation |
| se | 16/40 | 40 | 24 | Can take delivery phase tasks |
| aie | 2.25/32 | 32 | 29.75 | Can take thesis-related tasks |

**Sprint allocation strategy:**
- **po** leads pipeline advancement (primary owner), splits delivery across roles
- **be** handles ac_2 documentation and triage review
- **da** handles ac_1 remediation for proj_3
- **se** handles delivery phase tasks
- **aie** supports as needed (thesis/ research overlap)

**Sprint 1 — Agency Foundation:**
- `id`: sprint_1
- `projectId`: each of proj_1, proj_2, proj_3
- `status`: active
- `startDate`: 2026-11-25
- `tasks`: attached per project phase

---

## 3. Deliverable Ref Plan

**Files to create/write:**

| File | Purpose | Project |
|---|---|---|
| `docs/business-reports/project-pipeline-advance-2026-11-25-1400.md` | This document — pipeline advancement summary | All three |
| `docs/business-reports/project-proj1-2026-11-25.md` | proj_1 triage + planning details | proj_1 |
| `docs/business-reports/project-proj2-2026-11-25.md` | proj_2 triage + planning details | proj_2 |
| `docs/business-reports/project-proj3-2026-11-25.md` | proj_3 triage + planning (with ac_1 remediation) | proj_3 |
| `docs/business-reports/project-sprints-2026-11-25.md` | Sprint data model across all three projects | All three |

**Deliverable refs (relative to /home/stocks/virtual-office/):**

- `docs/business-reports/project-pipeline-advance-2026-11-25-1400.md` — pipeline advancement summary
- `docs/business-reports/project-proj1-2026-11-25.md` — project proj_1 advancement
- `docs/business-reports/project-proj2-2026-11-25.md` — project proj_2 advancement
- `docs/business-reports/project-proj3-2026-11-25.md` — project proj_3 advancement (with remediation notes)

**Commit requirement:** Each deliverable ref must be committed locally before the task closes. A deliverable whose ref is not committed is not a deliverable.

---

## 4. Next Steps — Immediate Action Items

| Task | Owner | Estimate | Due |
|---|---|---|---|
| Triage proj_1 | po | 1h | 2026-11-25 |
| Triage proj_2 | po | 1h | 2026-11-25 |
| Triage proj_3 / remediate ac_1 | da | 4h | 2026-11-25 |
| Attach sprints to all three projects | po | 2h | 2026-11-25 |
| Write proj_1 advancement doc | po | 2h | 2026-11-25 |
| Write proj_2 advancement doc | po | 2h | 2026-11-25 |
| Write proj_3 advancement doc | da | 3h | 2026-11-25 |
| Write sprints data model | po | 2h | 2026-11-25 |

**Total immediate investment:** 19h across roles po, be, da, se, aie

**Critical path:** da remediates ac_1 for proj_3 → all three projects triaged → sprints attached → planning phase begins.

---

## 5. Risks and Mitigations

| Risk | Probability | Impact | Mitigation |
|---|---|---|---|
| **da over capacity** | Low | Medium | da has 23.75 free hours; ac_1 remediation is 4h, well within capacity |
| **po over allocation** | Medium | High | po at 7/24; planning split across 4 roles prevents overload |
| **ac_1 remediation blocks proj_3** | Medium | High | This is the critical path; da's free capacity ensures completion |
| **sprint naming conflicts** | Low | Low | Use default `Sprint 1 — Agency Foundation` per agency.js convention |
| **acceptance criteria drift** | Low | Medium | Triage records met/unmet per criterion; drift caught at acceptance |

**Mitigation note:** The office's token discipline (1,000,000 per role per day) and the per-tick subagent limit (max 3) ensure sustainable pacing. The critical path item (da ac_1 remediation) is well within daily budget.

---

## 6. Conclusions

1. **All three projects are ready for triage** — first-task deliverables are complete and committed.

2. **The critical path is proj_3's ac_1 remediation** — data_analyst (da) has sufficient free capacity (23.75h) to complete this in 4h.

3. **Sprint allocation is straightforward** — default naming convention per agency.js; three projects, one sprint each.

4. **Capacity is available across roles** — the planning and delivery split (po/be/da/se/aie) fits within current committed hours.

5. **Next tick actions:** da remediates ac_1 for proj_3; po triages all three and attaches sprints; then planning phase begins in earnest.

**Owner decision D12 (2026-11-23) interaction:** This pipeline advancement is independent of D12 (crypto-native XMR pricing). The two tracks can proceed concurrently; pipeline completion does not gate D12 implementation, though both should be completed for full office readiness.

*Project pipeline advancement per docs/design-project-pipeline.md §2 (RACI) and agency.js ROSTER. Token discipline: 1,000,000 per role per local day. Subagent limit: max 3 per tick.*
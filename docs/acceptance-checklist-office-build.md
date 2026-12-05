# Acceptance checklist — Build the Virtual Office to work like a real agency
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

Project: proj_office_build. Author: Product Owner. The bar for `done` is every criterion below met with evidence.

| id | criterion | artifact | Sprint 1 backlog item (role, phase) |
|---|---|---|---|
| c1 | The file docs/agency-data-model.md records the project, sprint and task data model, its JSON fields and the module that writes it. | docs/agency-data-model.md | Define project & sprint data model (`product_owner_product_manager`, Planning) |
| c2 | The file docs/agency-workflow-requirements-map.md records the agency workflow stages and the requirement rows with owner and status. | docs/agency-workflow-requirements-map.md | Map agency workflow & requirements (`business_enablement`, Analysis) |
| c3 | The file docs/office-board-workload-panels-design.md records the office board and workload panels, their layout and the data source of each row. | docs/office-board-workload-panels-design.md | Design office board & workload panels (`ui_ux_designer`, Design) |
| c4 | The file docs/project-sprint-task-engine.md records the project, sprint and task engine: the state fields, the transition function and its guards. | docs/project-sprint-task-engine.md | Implement project/sprint/task engine (`software_engineer`, Development) |
| c5 | The file docs/state-persistence.md records the persistence of office state to disk: the file path, the write function and the merge rule. | docs/state-persistence.md | Persist agency state to disk (`database_engineer`, Development) |
| c6 | The file docs/autonomy-agency-api-wiring.md records the wiring of autonomy to the agency API: the read side, the write routes and the token auth. | docs/autonomy-agency-api-wiring.md | Wire autonomy to agency API (`ai_engineer`, Development) |
| c7 | The file docs/task-lifecycle-resource-rules-report.md records the task lifecycle and resource rules under test, the test suite files and the pass count. | docs/task-lifecycle-resource-rules-report.md | Test task lifecycle & resource rules (`quality_assurance`, Review) |
| c8 | The file docs/security-review-agency-api-2026-11.md records the security review of the agency API: each finding id, its status and the code it cites. | docs/security-review-agency-api-2026-11.md | Security review of agency API (`network_and_security`, Review) |
| c9 | The file docs/deployment-release-report.md records the deployment release of the agency: the gates, the deploy steps and the post-deployment checks. | docs/deployment-release-report.md | Deploy agency release (`devops_sre`, Deployment) |
| c10 | The file docs/runbook-sla-monitoring.md records the runbook and SLA monitoring procedure: the daily endpoint checks and the SLA thresholds. | docs/runbook-sla-monitoring.md | Runbook & SLA monitoring (`it_support_service_desk`, Operations) |

**Note on the last column (2026-12-05).** These cells no longer name a task id. Every id they carried
(`task_5a7nou`, `task_q8zlrm`, `task_05d45x`, `task_frnyqc`, `task_9i12sl`, `task_invygk`, `task_xalrva`,
`task_r1xfjt`, `task_dn7e9p`, `task_gycuqv`) is absent from the current board — none of the 222 tasks it
holds, and no slice of the state payload — because the office's board is re-seeded and a re-seed mints
new ids for the same work (`docs/state-persistence.md:3`, `docs/agency-data-model.md:692`). The stable
citation for each artifact is the office's own Sprint 1 backlog item that asked for it: its title, the
role that produced it and the phase it ran in, as seeded at `agency.js:705-716`.

## Verification

- c1 — evidence to cite: docs/agency-data-model.md §1 persistence envelope and the project/sprint/task record field lists with file:line citations.
- c2 — evidence to cite: docs/agency-workflow-requirements-map.md §1.1 stage transition table and the requirement index with shipped/partial/designed status.
- c3 — evidence to cite: docs/office-board-workload-panels-design.md §2 information architecture and the data-source table for route #/organization.
- c4 — evidence to cite: docs/project-sprint-task-engine.md §2 and §3 project and sprint record definitions plus the transition function agency.js:1139.
- c5 — evidence to cite: docs/state-persistence.md §1 storage topology, the state file path and the load/save function contract.
- c6 — evidence to cite: docs/autonomy-agency-api-wiring.md §1 read/write touchpoints, the agency API route list and the X-Agency-Token auth path.
- c7 — evidence to cite: docs/task-lifecycle-resource-rules-report.md §2 test file table and §3 commands run with the pass/fail count per test suite.
- c8 — evidence to cite: docs/security-review-agency-api-2026-11.md §3 reconciliation table listing finding id, severity, status and the cited code line.
- c9 — evidence to cite: docs/deployment-release-report.md §2 pre-deployment gates, §3 deploy procedure and §4 post-deployment verification steps.
- c10 — evidence to cite: docs/runbook-sla-monitoring.md §1 daily health checklist endpoints and §3 SLA threshold table with watch and action columns.

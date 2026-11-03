# Virtual Stockbroker Company — Phase A Discovery

## 1 Scope and sources inspected

This report records the discovery pass required before documenting, validating,
or changing office capabilities for the project
"Virtual Stockbroker Company (Establishment)". It is a read-only inspection
report. No business systems, agents, exchange adapters, trading engines,
or live trading capability were created or enabled.

### 1.1 Confirmed sources

- `/home/opencode/virtual-office/AGENTS.md`
- `/home/opencode/virtual-office/docs/agency-decisions.md`
- `/home/opencode/virtual-office/docs/owner-board-discovery.md`
- `/home/opencode/virtual-office/docs/sop-virtual-office.md` (sections 1-4 and
  confirmed headings for roles, phases, and gates)
- `/home/opencode/virtual-office/docs/role-guidelines.md` (sections 1-3 and
  confirmed role rows)
- Office board endpoint state summary, used only for role inventory and task
  context.

### 1.2 Explicit assumptions

- The stockbroker company is planned as an AI research and simulated-trading
  organization, not as a licensed broker, investment adviser, fund manager, or
  other regulated entity.
- Discovery facts below are limited to the consulted sources. Where a higher-level
  claim could not be confirmed from those sources, it is labeled "Assumption".

## 2 Existing office operating model

### 2.1 Phase and status model

Planning, Analysis, Design, Development, Review, Deployment, and Operations make
up the seven fixed phases. The known task statuses are ready, in_progress,
review, in_progress-oriented completion, blocked, done, and cancelled. A task
advances through phases through `advanceTask`, not through a direct done status
write.

Gate behavior confirmed from the governing document:

| Phase exit | Gate | Purpose |
|---|---|---|
| Development | design_approval | Approver roles include UI/UX Designer or Product Owner. |
| Deployment | security_signoff | Approver roles include Network & Security, or Security Operations. |

### 2.2 Task execution conventions

- A ready or in_progress task with an owner is that role's current work.
- Work is delegated to the role's mapped subagent whenever available.
- Closure requires a deliverable before completion.
- A deliverable of kind `code` requires a commit reference.
- Documentation and other non-code deliverables are represented by `kind=doc`
  with a summary and file path.
- Backlog tasks represent unstaffed or capacity-constrained work and are not
  assigned by the orchestrator.

### 2.3 Office invariants relevant to all stockbroker work

- Owner-only strategic decisions are separated from agent execution.
- There is a two-channel boundary between this client session work and office
  board work.
- Protected controls must not be bypassed to improve performance.
- Emerged blocked tasks use a named blocked reason.
- A task with no eligible agent or no capacity stays unstaffed.

## 3 Existing governance and decision authority

### 3.1 Authority levels

- Execution level: agents can carry out scoped, bounded, non-destructive
  work within approved role permissions.
- Delivery level: orchestrator and Product Owner sequence work, assign eligible
  roles, and transition project stages according to preconditions.
- Strategic level: owner decisions cover acceptance, scope, budget, committed
  dates, and choices with different business outcomes.

### 3.2 Product Owner and office authority

- Product Owner triages and accepts within delegated scope.
- The orchestrator routes and sequences work but does not approve gates.
- Owner approval is needed for scope or acceptance changes, budget overruns,
  committed dates, or competing choices with different business outcomes.
- No agent may self-approve privileged access or risk-limit changes.

### 3.3 RACI interpretation for stockbroker establishment

The existing role matrix is reused as the source of truth. Reusable authority
patterns are limited to:

- scope registration,
- backlog staffing by eligibility and capacity,
- phase advancement,
- gate approval through named approver roles,
- reporting of blockers and costs.

## 4 Role inventory

| ID | Role | Capacity | Eligible phases | Subagent |
|---|---|---:|---|---|
| orch | Lead Orchestrator | 40h | all 7 phases | none |
| hermes | Dispatcher | 20h | all 7 phases | hermes |
| po | Product Mgmt / Product Owner | 24h | Planning, Analysis | plan |
| be | Business Enablement | 16h | Planning, Analysis, Operations | researcher |
| da | Data Analyst | 24h | Analysis, Planning | general |
| ux | UI/UX Designer | 32h | Design | frontend |
| se | Software Engineer | 40h | Development | build |
| de | Database Engineer | 32h | Design, Development | database-engineer |
| aie | AI Engineer | 32h | Design, Development | researcher |
| qa | Quality Assurance | 32h | Review | tester |
| ns | Network & Security | 24h | Review, Operations | security-auditor |
| soc | Security Operations | 20h | Review, Operations | security-auditor |
| dso | DevOps/SRE | 32h | Deployment, Operations | devops |
| ce | Cloud Engineer | 24h | Deployment, Operations | devops |
| iti | IT Infrastructure | 24h | Deployment, Operations | devops |
| dba | Database Administrator | 20h | Deployment, Operations | devops |
| sd | IT Support/Service Desk | 24h | Operations | researcher |

## 5 Documentation conventions and reusable artifacts

### 5.1 Confirmed reusable conventions

- Governance documents live under `docs/`.
- Prior discovery and completion reports use Markdown with Section headings.
- Previous reports cite the files inspected, findings, reused components, and
  next steps explicitly.
- Task outcomes are stored as `deliverable` objects containing `kind`,
  `summary`, and `ref`.
- Existing office file names are not renamed or restructured during discovery.

### 5.2 Reusable office capabilities

- Work is represented as projects, epics, tasks, and deliverables.
- Git-style SHA references are required for code deliverables.
- Documentation deliverables do not require a commit SHA.
- Markups of office state remain under the control of the server-owned state.
- Office activity is recorded as an operation, making establishment work
  traceable.
- Role skill, capacity, and budget tracking can be used for delivery control.

### 5.3 Reusable configurations and departments already available

- Research-adjacent roles include Data Analyst and AI Engineer.
- Implementation-adjacent roles include Software Engineer, Database Engineer,
  DevOps, Cloud Engineer, and IT Infrastructure.
- Security functions are separated between assessment and operations.
- Analysis, Development, Review, Deployment, and Operations phases are
  distinct, supporting separation of duties.
- Executive-level control begins with Lead Orchestrator and Dispatcher roles.

## 6 Reusable baseline for stockbroker establishment

The existing office is sufficient as a controlled environment for establishing a
stockbroker organization without building or connecting to real markets.

### 6.1 Reusable patterns for the company charter work

- Register the project as a separate project record.
- Break establishment work into phased tasks with owner, estimate, and phase.
- Record deliverables at key documentation gates.
- Keep research, risk, compliance, and execution responsibilities separate.
- Use office role eligibility rather than ad hoc agent assignment.
- Track unresolved decisions in a register instead of silently resolving them.
- Record final validation before considering establishment complete.

### 6.2 Patterns that must carry over into company documentation

- Begin with inspection, not implementation.
- Reuse existing governance rather than replacing it.
- Clearly distinguish existing policy from proposals.
- Keep live trading and exchange connectivity out of the initial scope.
- Use metrics and reporting from existing office capabilities when adding
  company KPIs later.
- Name each delegated task, owner, and expected output size.

### 6.3 Mapping to establishment deliverables

| Deliverable | Reusable baseline |
|---|---|
| Company charter | Adopt office governance as foundation. |
| Org chart/reporting | Use matrix role and department ownership conventions. |
| Role definitions | Map existing roles to company functions first. |
| KPIs | Use office reporting and workload measurement conventions. |
| Risk/compliance model | Separate security roles and protected controls. |
| Implementation roadmap | Reuse phase model and dependency sequencing. |
| Decision register | Reuse blocked-reason and escalation patterns. |
| Validation report | Reuse file checks and scope limits for review. |

## 7 Boundary observations

These are observations about office baseline constraints, not defects requiring
immediate correction:

- Security gate is required before Deployment, so deployment-like controls
  should not be assumed for documentation-only work.
- Design/build requirements should not be mixed into this establishment task.
- No benchmark or market-data implementation standards were found as a
  reusable requirement in the consulted baseline.
- This discovery artifact does not itself establish company policy; downstream
  proposals require adoption through existing governance.
- The source set is intentionally bounded to avoid expanding scope or
  inventing implementation details.
- Owner-defined strategic choices remain open for later decision registers.

## 8 Conclusions and assumptions

### 8.1 Confirmed discovery conclusions

- The existing office provides a complete phase, role, gate, escalation, task,
  and deliverable model.
- The office already separates analytics, implementation, risk, quality, and
  delivery roles in a way that supports a governed trading-research company.
- Existing conventions can support Phase B, C, D, E, and F work without
  replacing SOPs or infrastructure.
- Discovery can proceed to gap analysis now.

### 8.2 Explicit assumptions

- The company is treated as a research and simulation organization because no
  regulated status assessment is available in the consulted sources.
- No real market data, trading credentials, exchange adapters, or capital
  access were reviewed or enabled, because those are outside this establishment
  scope.
- The exact content of company KPIs, market scope, production implementation
  dates, and open strategic decisions will be addressed in later artifacts.
- Live trading is not enabled in this task. The artifact allows a future,
  separately authorized implementation assessment only.

## 9 Final review statement

Phase A discovery is complete. The reusable foundation, role inventory, and
baseline governance boundary are documented. No live trading or unrelated office
changes were made.

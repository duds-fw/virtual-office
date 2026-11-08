# Foundry (tech) role agents

OpenCode project agents under `.opencode/agents/`. Select one via the agent menu or invoke with `@<role-id>` (e.g. `@po`, `@se`, `@trader`).

| id | call name | matrix role | phases | underlying subagent |
|---|---|---|---|---|
| orch | Orchestrator | orchestrator_lead | Planning, Analysis, Design, Development, Review, Deployment, Operations | — (lead/gate) |
| hermes | Hermes | hermes_dispatcher | Planning, Analysis, Design, Development, Review, Deployment, Operations | hermes |
| po | Product Owner | product_owner_product_manager | Planning, Analysis | documenter |
| be | Biz Enablement | business_enablement | Planning, Analysis, Operations | researcher |
| da | Data Analyst | data_analyst | Analysis, Planning | debugger |
| ux | UI/UX | ui_ux_designer | Design | frontend |
| se | Software Eng | software_engineer | Development | build |
| de | Database Eng | database_engineer | Design, Development | database-engineer |
| aie | AI Eng | ai_engineer | Design, Development | researcher |
| qa | QA | quality_assurance | Review | tester |
| ns | NetSec | network_and_security | Review, Operations | security-auditor |
| soc | SOC | security_operations_soc | Review, Operations | security-auditor |
| dso | DevOps | devops_sre | Deployment, Operations | devops |
| ce | Cloud Eng | cloud_engineer | Deployment, Operations | devops |
| iti | IT Infra | it_infrastructure | Deployment, Operations | devops |
| dba | DBA | database_administrator | Deployment, Operations | devops |
| sd | Service Desk | it_support_service_desk | Operations | researcher |

# Harbor (trading) role agents

OpenCode project agents under `.opencode/agents/`. Select one via the agent menu or invoke with `@<role-id>` (e.g. `@po`, `@se`, `@trader`).

| id | call name | matrix role | phases | underlying subagent |
|---|---|---|---|---|
| orch | Executive Office Lead | orchestrator_lead | Research, Thesis, Validation, Risk Approval, Execution, Promotion, Monitoring, Review, Planning, Analysis, Design, Development, Deployment, Operations | — (lead/gate) |
| hermes | Executive Dispatcher | hermes_dispatcher | Research, Thesis, Validation, Risk Approval, Execution, Promotion, Monitoring, Review, Planning, Analysis, Design, Development, Deployment, Operations | hermes |
| po | Head of Portfolio Strategy | product_owner_product_manager | Research, Thesis, Promotion, Review, Planning, Analysis | documenter |
| be | Investment Research Lead | business_enablement | Research, Thesis, Planning, Analysis, Operations | researcher |
| da | Quantitative Research | data_analyst | Research, Validation, Analysis, Planning | debugger |
| ux | Research Visualization | ui_ux_designer | Design | frontend |
| se | Trading Execution Engineering | software_engineer | Development | build |
| de | Market Data Engineering | database_engineer | Design, Development | database-engineer |
| aie | AI Research Engineering | ai_engineer | Research, Thesis, Validation, Design, Development | researcher |
| qa | Independent Validation | quality_assurance | Validation, Review | tester |
| ns | Cyber Security Engineering | network_and_security | Review, Operations, Deployment | security-auditor |
| soc | Security Operations | security_operations_soc | Review, Operations, Deployment | security-auditor |
| dso | Technology Platform | devops_sre | Deployment, Operations | devops |
| ce | Cloud Infrastructure | cloud_engineer | Deployment, Operations | devops |
| iti | Technology Infrastructure | it_infrastructure | Deployment, Operations | devops |
| dba | Data Governance | database_administrator | Deployment, Operations | devops |
| trader | Execution Trader | trader_execution | Execution, Monitoring | researcher |
| mm | Market Maker | market_maker | Execution, Monitoring | researcher |
| rm | Market Risk & Limits | risk_manager | Risk Approval, Monitoring, Review | researcher |
| bdc | Broker-Dealer Compliance | broker_dealer_compliance | Promotion, Review, Monitoring | tester |
| fin | Finance & Operations | finance_operations | Monitoring, Operations | performance |

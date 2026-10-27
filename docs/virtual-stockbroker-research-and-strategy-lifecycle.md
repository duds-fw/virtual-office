# Virtual Stockbroker Company — Research and Strategy Lifecycle

## 1 Purpose and scope

This artifact defines the lifecycle by which research becomes a paper-trading
recommendation across four domains: quantitative, fundamental, macroeconomic,
and event-driven. It is documentation only: no live trading, exchange or
brokerage connectivity, market-data ingestion, credential handling, or real
capital use is created or enabled. It must be read with the organization,
role, KPI, risk/compliance, and roadmap artifacts already in this docs set.
Protected controls and office governance remain authoritative; unresolved
owner decisions (D-001, D-003, D-004, D-005, D-006) stay open and gate any
concrete consequence.

## 2 Research domains

All four tracks run the same lifecycle and meet the same evidence standard;
no domain receives lighter review.

- **Quantitative**: statistical signals, factors, models, and machine-learning
  classifiers with explicit cost, turnover, and slippage assumptions.
- **Fundamental**: issuer/company valuation, profitability, competitive and
  balance-sheet evidence translated into measurable theses.
- **Macroeconomic**: rates, inflation, cycles, cross-asset, and regime research
  with explicit scenario definitions.
- **Event-driven**: earnings, macro releases, corporate events, and
  information-driven signals with strict point-in-time discipline.

## 3 Lifecycle stages

| # | Stage | Primary roles | Key output |
|---|---|---|---|
| 1 | Research charter | Data Analyst, AI Engineer, Business Enablement | Hypothesis + scope |
| 2 | Dataset and quality approval | Data Analyst, Technology and Data | Lineage + quality report |
| 3 | Analysis and backtesting | Investment Research | Replayable backtest |
| 4 | Independent challenge | QA, peer reviewers | Challenge findings |
| 5 | Risk and compliance checkpoint | Risk Management, Compliance | Block/condition/accept |
| 6 | Evidence pack assembly | Research + Compliance | Complete pack |
| 7 | Promotion or retirement | Product Owner, Risk, Owner | Status decision |
| 8 | Monitoring and retirement | Risk, Investment Research | Retain or retire status |

## 4 Hypothesis and charter

Every research item begins with a charter before any data is analyzed. The
charter must contain: a unique ID, domain, research question, falsifiable
hypothesis (with an explicit null and rejection rule), candidate market scope,
expected metric (risk-adjusted, not returns alone), baseline, assumptions,
limitations, owning role, and start date. Work without a charter is blocked.
Chart emissions are measured by KPI R-01 (evidence coverage) and R-02 (thesis
lifecycle completeness).

## 5 Dataset quality criteria

A dataset is usable only when its evidence record names source, vintage,
refresh cadence, coverage, survivorship-bias handling, restatement policy, unit
normalization, and point-in-time construction. Quality gates KPI DQ-01 through
DQ-04 apply: lineage documented, quality score, schema conformance, and
reproducibility tolerance. Research use requires a quality-gate pass rate of
at least 95 percent (DQ-02); any shortfall is a named blocker, not estimate.
Establishment uses historical and delayed feeds only; real-time feeds remain a
later decision (Q-006).

## 6 Backtesting and reproducibility

Backtests must be replayable to the same outputs with documented seeds,
parameter settings, dataset lineage, and result versioning. Required
robustness checks: in-sample versus out-of-sample, walk-forward evaluation,
parameter sensitivity, and regime coverage. Cost models (fees, slippage,
financing assumptions) must be stated and included in results; periods may
not be selected after observing profit. Targets: KPI R-03 (100 percent
replayable) once P2 baseline exists. No simulated result may be presented as
real performance, and simulated metrics must carry the "simulated" label.

## 7 Evidence packs

A promoted or retired thesis carries an evidence pack containing the six
required items from the roles register: hypothesis and scope; dataset and
quality documentation; assumptions and limitations; validation results; risk
and compliance observations; and audit references. Packs also include run IDs,
configuration hashes, date ranges, and candidate-market notes. Packs are
stored as `kind=doc` deliverables linked to journal entries (KPI A-01,
A-04); any missing item stops promotion.

## 8 Challenge mechanisms

Research is challenged by a non-author: peer re-analysis and an
independent Quality Assurance review using a checklist (data leakage,
look-ahead bias, cost realism, metric selection, baseline fairness, and
regime coverage). Blocked or conditional approvals are logged with reasons
(KPI K-02). Research confidence is never, by itself, execution or promotion
authority.

## 9 Risk and compliance checkpoints

Before promotion, an independent checkpoint reviews exposure, leverage,
concentration, liquidity, drawdown, and cross-market aggregation, plus
compliance relevance to the control inventory and audit-trail completeness.
The checkpoint may block, condition, or accept promotion, and it may require
additional evidence (role charter 4.5 and 4.6). Protected controls (risk
limits, permissions, audit mutability, market-access scope, capital path,
model standards, admin rules) require owner approval to change. Retention
rules remain subject to D-006 until ratified.

## 10 Promotion, retirement, and paper-trading recommendation

**Promotion to paper-trading candidate** requires all six evidence items,
passing challenge, and a cleared risk/compliance checkpoint, plus an owner or
designated-executive decision for the paper-trading effort (D-004, D-005).
Promotion records status in the thesis register; it authorizes no capital
path, and paper trading uses simulated capital only (KPI P-01, P-02).

**Retirement or rejection** occurs when a hypothesis is falsified, results
overfit, risks are unacceptable, data fail quality gates, or reproducibility
is not demonstrated. Status is recorded (rejected or retired) with the
evidence retained; no result is removed silently. This supports KPI R-02.

**Paper-trading recommendation** is a separate, later output: it recommends a
paper-trading effort and names prerequisites — P1 data infrastructure, P2
backtesting, P3 portfolio simulation, P4 deterministic control set, market-
specific rules, evidence pack completeness, and owner authorization. It does
not implement execution; execution remains specification-only during
establishment (roadmap P5 and P6).

## 11 Acceptance evidence

Closure requires documented lifecycle stages with named owners, sample charter
and evidence-pack templates referenced as future artifacts, and adherence to
KPIs R-01, R-02, R-03, A-04, and K-02, with QA validation before closure.
No live trading, live feeds, or credentials may appear in any artifact.
Blocked tasks carry named reasons; closure uses deliverables and phase
advancement, not a direct done write (per the office model).

## 12 Boundary statement

This lifecycle governs research only. It authorizes no market access,
credential use, or capital action, and it leaves protected controls unchanged.
Market scope, risk tolerance, retention, and paper-trading authorization
remain owner decisions recorded in the requirements and decisions register.
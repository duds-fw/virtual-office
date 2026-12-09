# Virtual Office Platform — Current & Target Architecture

- **Owner role:** Enterprise Architecture (`enterprise_architecture`)
- **Review date:** 2026-12-24
- **Status:** Draft baseline (evidence-based)

## Scope
Foundry virtual office platform, Harbor office instance, shared host apps/services, and Myoo portfolio interfaces (read-only context).

## Current state (observed)
### Business
- Two offices: Foundry (9012, /home/opencode/virtual-office) and Harbor (9013, /home/stocks/virtual-office) serving different domains but sharing platform patterns.
- Foundry supplies Harbor IT (D11; contract draft pending ratification).

### Application
- Parallel Node.js services: `server.js` + `agency.js` + `slack-bridge.js`/`collab-notify.js` per office.
- Foundry and Harbor have diverged copies (feature drift; e.g. threaded standup code committed in Harbor tree while runtime may lag).
- APIs: `/api/agency/*`, interoffice exchange filesystem + signed envelopes.

### Data
- Runtime state owned in memory and persisted under `state/` (gitignored); evidence/docs in git.
- Shared interoffice exchange: `/home/shared/interoffice-exchange/{inbox,outbox,processed}`.

### Technology / runtime
- Single host; separate processes/ports (Foundry 9012, Harbor 9013), opencode server 4099.
- Shared Slack bot/token and Trello workspace (per plan/contract draft); routing partly heuristic (`isHarbor()` string match) — risk of misroute.

## Target state
### Business
- Clear service contract Foundry→Harbor with explicit SLA/priority/capacity and owner-ratified decisions.
- Myoo managed as R&D product line with stage gates; no spill into production without evidence.

### Application
- Converged core engine/library for shared agency logic; office-specific adapters only where required.
- Explicit `office` field on tasks/requests; routing deterministic (no string heuristics for ownership).
- Idempotent, observable interoffice handlers and contract tests.

### Data
- Explicit schemas/versioned records for tasks/decisions/evidence; auditable decision/ADR links.
- Secrets only in 0600 secret files; never in state git or docs.

### Technology
- Independent deploy/restart per office with pre/post health and state-survival checks.
- Shared credential scope checks per office/channel/board; separation trigger documented.

## Gaps (current → target)
1. **Code divergence** between Foundry/Harbor copies (drift, duplicate fixes). 
2. **Routing ambiguity** (Harbor heuristic) — needs explicit office field (contract Decision 3).
3. **Service drift visibility** (serving commit != tree) — needs deploy discipline/check.
4. **Shared credentials** without per-office scope enforcement (contract Decision 4).
5. **Standards/governance ownership** was missing — addressed by new roles (this change).

## Consolidation roadmap (incremental)
- R1: establish ADRs/standards/policy registers (this change).
- R2: add explicit `office` field + routing tests (owner-ratified).
- R3: extract shared engine module used by both offices.
- R4: add credential-scope checks and change-control records.
- R5: retire heuristics after migration.

## Evidence
- `docs/foundry-both-offices-plan.md`, `docs/interoffice-operations.md`, `docs/interoffice-harbor-exchange-design.md`
- `docs/foundry-harbor-it-service-contract.md` (draft)
- live ports/processes observed 2026-12-10 (9012 Foundry, 9013 Harbor, 4099 opencode)

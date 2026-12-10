# ADR Register — Harbor

**Owner role:** Enterprise Architecture (`enterprise_architect`)
**Review date:** 2026-12-10
**Status:** initial skeleton — decisions recorded as they are made.

## 1. Purpose

Record architecture decisions with context and consequences so the pipeline
and the Harbor/Foundry boundary stay explainable.

## 2. Format

Each ADR: ID, date, status (proposed/accepted/superseded), context, decision,
consequences, owner role.

## 3. Register

### ADR-001 — Simulated capital only

- **Date:** 2026-10-26
- **Status:** accepted
- **Context:** The business must not touch real money or real clients.
- **Decision:** `boundaries.liveTrading = false`; broker adapter refuses an
  unauthorized read; no harness opens the broker credential.
- **Consequences:** All capital is simulated; live trading is out of reach by
  construction.
- **Owner role:** Enterprise Architecture

### ADR-002 — Promotion and execution are code, not judgement

- **Date:** 2026-10-26
- **Status:** accepted
- **Context:** An agent can argue for a trade but must not make one happen.
- **Decision:** `strategy.promote` re-measures; the desk sizes from NAV and
  submits to the risk engine, which decides.
- **Consequences:** Verdict "pass" is necessary but never sufficient.
- **Owner role:** Enterprise Architecture

### ADR-003 — Foundry is Harbor's IT supplier

- **Date:** 2026-12-10
- **Status:** proposed (pending owner ratification)
- **Context:** Harbor does not build or run its own platform.
- **Decision:** Foundry owns app/platform architecture and delivery; Harbor
  owns the business and acceptance.
- **Consequences:** No SLA invented; service contract pending ratification.
- **Owner role:** Enterprise Architecture

## 4. References

- `docs/architecture-current-and-target-harbor.md`
- `docs/role-guidelines.md` (R-23)
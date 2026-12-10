# Architecture — Current and Target (Harbor)

**Owner role:** Enterprise Architecture (`enterprise_architect`)
**Review date:** 2026-12-10
**Status:** initial skeleton — current state as observed; target state proposed.

## 1. Purpose

Map the end-to-end pipeline and the Harbor/Foundry boundary so changes can be
checked against it.

## 2. Pipeline (data providers → monitoring)

1. Data providers (Nasdaq, Frankfurter/ECB, Binance spot/futures)
2. Market-data store (Market Data Engineering)
3. Research (Investment Research, Quantitative Research, AI Research Engineering)
4. Thesis + proposal file (research agent)
5. Validation + verdict file (independent agent)
6. Promotion / demotion (code, `strategy.promote` / `strategy.demote`)
7. Risk engine (hard limits, pre-trade check)
8. Business desk (sizing, execution, snapshot)
9. Monitoring (re-measurement, daily digest, weekly report)

## 3. Current state (as observed)

- Simulated capital only; `boundaries.liveTrading = false`.
- Traditional futures adapter wired but switched off (no keyless feed).
- Exchange channel is files on disk under `docs/business-reports/exchange/`.
- State lives in `/home/stocks/state`; credentials outside version control.

## 4. Target state (proposed)

- Add the four governance roles to the roster (done, this task).
- Supplier management with Foundry ratified by the owner (pending).
- Data lineage recorded end to end (in progress).
- Model governance aligned to risk practice (in progress).

## 5. Harbor-builds vs Foundry boundary

- Harbor owns: mandate, risk limits, book, compliance posture, acceptance.
- Foundry owns: app/platform architecture, delivery, platform operations.
- Harbor does not hold Foundry credentials; requests route via the bridge or
  the owner channel.

## 6. Known gaps

- Foundry-Harbor IT service contract not yet ratified.
- Traditional futures feed unavailable.

## 7. References

- `docs/business-mandate.md`
- `docs/role-guidelines.md` (R-23)
- `docs/adr-register-harbor.md`
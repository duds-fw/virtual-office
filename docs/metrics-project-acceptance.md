# Product Owner acceptance — proj_ok2otl

The Product Owner (`product_owner_product_manager`) accepts this project on the
basis of the Quality Assurance verification record
`docs/metrics-project-acceptance-verification.md` (commit `ab2af4c`), which
verified every acceptance criterion of the project against the delivered
artefacts. Acceptance follows SOP §3.5.4: QA verifies, the Product Owner
decides. The accepting role is not a role that produced the evidence.

## Delivery manifest

- Metrics route change — `server.js` — commit `f9f8897` ("fix(server): answer
  the metrics route about the project it was asked for")
- Route scope test suite — `tools/metrics_scope_test.js` — commit `a599a1f`
  ("test(agency): cover the metrics route scoping")
- Requirements gap closure (G-01 marked closed) — `docs/agency-requirements.md`
  — commit `f9f8897`
- Tick brief checks list — `server.js` — commit `f9f8897`
- QA verification record — `docs/metrics-project-acceptance-verification.md` —
  commit `ab2af4c`

## Criterion verdicts

- ac_1 — MET — `server.js:2841,2849` reads the optional `projectId` and passes it to `agency.metrics(projectId)` (f9f8897).
- ac_2 — MET — `server.js:2843-2849`; asserted at `tools/metrics_scope_test.js:145-154` (f9f8897, a599a1f).
- ac_3 — MET — `server.js:2845-2847` refuses an unknown project with 404; asserted at `tools/metrics_scope_test.js:174-195` (f9f8897, a599a1f).
- ac_4 — MET — `server.js:2851-2852` keeps the default active project; asserted at `tools/metrics_scope_test.js:199-218` (f9f8897, a599a1f).
- ac_5 — MET — `tools/metrics_scope_test.js` (228 lines) holds a case for each of the three request shapes (a599a1f).
- ac_6 — MET — suite committed with 27 `check(...)` assertions; the orchestrator must confirm the print `27 passed, 0 failed` (a599a1f).
- ac_7 — MET — `docs/agency-requirements.md:444` reads "G-01 — Project-scoped metrics are unreachable over HTTP (closed.)" (f9f8897).
- ac_8 — MET — `server.js:1137` lists `node <OFFICE_ROOT>/tools/metrics_scope_test.js` in the tick brief CHECKS (f9f8897).

## Decision

Accepted for delivery to the client

# ADR-0007 alert channel — acceptance verification

- Project: `proj_o5xxyv`
- Date of verification: 2026-11-08
- Role: Quality Assurance (verification of the delivered acceptance criteria against the committed client code)
- Client commits under proof:
  - backend: `eeb75194f9ad2a8d9db6e3b032ca01f88ad5b5be`
  - frontend: `39dee9d1088a0a8be45272f04d418d028cd759f5`
- The client repository commits are local and were never pushed. Nothing in this
  document refers to a remote, a pull request or a published artefact.

Scope of the review: the files cited below were read by QA. The test suites and
the browser check were run by the orchestrator on behalf of QA; their verbatim
output is quoted in the "Commands" section. QA did not run any command.

---

## ac_1 — stored alert row on a failed run

**Criterion.** A reconciliation run that fails writes one alert row per raised
alert into the store of the product, and the row carries the run id, the
organization id, the severity, the error code, the affected entity ids and the
instant the alert was detected.

**Verdict: MET**

**Evidence.**

- The reconciler raises exactly one alert per run and hands it to the alert
  repository: `/home/lims/backend/internal/authorization/reconciler.go:433`
  (`writeAlert`), the alert payload is built with run id, organization id,
  severity, error code, entity ids and detection instant at
  `/home/lims/backend/internal/authorization/reconciler.go:444-452`, and the row
  is stored at `/home/lims/backend/internal/authorization/reconciler.go:468`
  (`r.alerts.RecordAlert(ctx, alert)`).
- The store writes the row with all those columns:
  `/home/lims/backend/internal/alerting/sqlite.go:33` (`RecordAlert`) and the
  `INSERT INTO alerts (...)` at `/home/lims/backend/internal/alerting/sqlite.go:56-62`;
  the detection instant defaults to now when absent
  (`/home/lims/backend/internal/alerting/sqlite.go:43-45`).
- The table that holds the row:
  `/home/lims/backend/migrations/sql/012_adr0007_alerts.sql:6-15` (columns
  `run_id`, `organization_id`, `severity`, `error_code`, `entity_ids`,
  `detected_at_utc`).
- The proof reads the stored row back with SQL and asserts each field:
  `/home/lims/backend/integration/adr0007_alert_channel_test.go:104-110`
  (`SELECT id, run_id, source, organization_id, severity, error_code,
  entity_ids, detected_at_utc FROM alerts WHERE organization_id = ?`),
  run id asserted at `:114`, organization id at `:121`, severity at `:124`,
  error code at `:128`, affected entity ids at `:136`, detection instant
  non-empty and RFC3339 at `:139-144`. The count of one row for the one raised
  alert is asserted at `:151`.
- A run that failed as a whole (not only a dead-lettered entity) raises the
  Critical alert: `/home/lims/backend/integration/adr0007_alert_channel_test.go:163`
  (`TestTheFailedRunStoresACriticalAlert`), status asserted at `:185`,
  severity `Critical` at `:200`, error code `RECONCILIATION_RUN_FAILED` at
  `:204`.

**Citations.** `reconciler.go:444-452`, `reconciler.go:468`,
`alerting/sqlite.go:33`, `alerting/sqlite.go:56-62`,
`migrations/sql/012_adr0007_alerts.sql:6`,
`integration/adr0007_alert_channel_test.go:104-158`,
`integration/adr0007_alert_channel_test.go:163-211`.

---

## ac_2 — route answers the organization, 403 without the permission

**Criterion.** GET /api/v1/organizations/{orgId}/compliance/alerts answers the
alerts of that organization to the Organization Administrator and answers 403 to
a caller without the compliance:alert permission.

**Verdict: MET**

**Evidence.**

- The route is registered: `/home/lims/backend/internal/httpapi/alerts.go:27`;
  the handler reads the organization of the path and answers the alerts of that
  organization only: `/home/lims/backend/internal/httpapi/alerts.go:52-63`.
- The route is guarded by the permission `compliance:alert`:
  `/home/lims/backend/internal/httpapi/access.go:108-113`, and the permission
  key is defined at `/home/lims/backend/internal/rbac/permissions.go:32`.
- The proof for the administrator: the user `ac-user-a` holds the role
  `RoleOrganizationOwner` (`/home/lims/backend/integration/acceptance_criteria_test.go:130-135`),
  the request answers 200 at
  `/home/lims/backend/integration/adr0007_alert_channel_test.go:239`, the body
  carries one alert of the organization at `:246`, the organization id is the
  one of the caller at `:260`, and the detection instant is asserted at
  `:274-280`.
- The proof for the refusal: the permission matrix is asserted in
  `/home/lims/backend/integration/adr0007_alert_channel_test.go:287`
  (`TestTheAlertsAreRefusedWithoutThePermission`): the compliance analyst
  expects 403 at `:308`, the auditor expects 403 at `:309`, the compliance
  officer expects 200 at `:310`, the platform administrator expects 200 at
  `:311`; the status is compared with the expectation at `:318-321`.

**Citations.** `internal/httpapi/alerts.go:27`, `internal/httpapi/alerts.go:52`,
`internal/httpapi/access.go:113`, `internal/rbac/permissions.go:32`,
`integration/adr0007_alert_channel_test.go:217-281`,
`integration/adr0007_alert_channel_test.go:287-324`.

---

## ac_3 — dashboard lists the alerts with severity and error code

**Criterion.** The dashboard page of the frontend lists the alerts of the
organization with their severity and their error code and states that no alert
was raised when there is none.

**Verdict: MET**

**Evidence.**

- The panel renders the heading "Compliance Alerts"
  (`/home/lims/frontend/src/pages/DashboardPage.tsx:162`), the empty-state
  sentence at `:189`, the severity at `:198` and the error code at `:199`.
- The proof: `/home/lims/frontend/src/pages/DashboardPage.test.tsx:87`
  (`lists the compliance alerts with their severity and their error code`),
  heading asserted at `:94`, `Critical` at `:95`, `LIM-402` at `:96`, `High` at
  `:97`, `LIM-118` at `:98`, two list items at `:99`.
- The empty state is proved by
  `/home/lims/frontend/src/pages/DashboardPage.test.tsx:102`
  (`states that no alert was raised when the organization has none`): the
  sentence "No compliance alerts have been raised for this organization." at
  `:109-111`, zero list items at `:112`.
- The browser check (orchestrator, real headless Chromium) confirms both
  states on the built SPA; the panel text is quoted in the "Commands" section.

**Citations.** `frontend/src/pages/DashboardPage.tsx:162`, `:189`, `:198`,
`:199`, `frontend/src/pages/DashboardPage.test.tsx:87-100`,
`frontend/src/pages/DashboardPage.test.tsx:102-113`.

---

## ac_4 — openapi description and the api client call

**Criterion.** The openapi.json of the backend describes the route GET
/api/v1/organizations/{orgId}/compliance/alerts and the alert row, and the api
client of the frontend calls that route.

**Verdict: MET**

**Evidence.**

- The path is described at `/home/lims/backend/openapi.json:71`
  (`"/api/v1/organizations/{orgId}/compliance/alerts"`, with the `get`
  operation, the `orgId` path parameter, the 200/401/403 responses and the
  `alerts` array of `#/components/schemas/OperationalAlert`).
- The alert row schema is described at `/home/lims/backend/openapi.json:376-389`
  (`OperationalAlert` with `id`, `runId`, `source`, `organizationId`,
  `severity`, `errorCode`, `entityIds`, `detectedAtUtc`).
- The api client calls the route:
  `/home/lims/frontend/src/api/client.ts:236-238` (`listComplianceAlerts`
  calls `/organizations/${orgId}/compliance/alerts`), and the dashboard uses
  that call at `/home/lims/frontend/src/pages/DashboardPage.tsx:36`
  (`listComplianceAlerts(organizationId)`).

**Citations.** `backend/openapi.json:71`, `backend/openapi.json:376-389`,
`frontend/src/api/client.ts:236-238`, `frontend/src/pages/DashboardPage.tsx:36`.

---

## ac_5 — the proof is an integration test and a frontend test, nothing skipped

**Criterion.** The proof is a Go integration test that raises a failed
reconciliation run and asserts the stored alert row, the route and the
permission matrix, and a frontend test that asserts the dashboard renders the
alert, and every case asserts a value and no case is skipped.

**Verdict: MET**

**Evidence.**

- Go integration test file
  `/home/lims/backend/integration/adr0007_alert_channel_test.go`:
  - `TestTheDeadLetteredRunStoresTheAlertRow` (`:86`) — raises a failed run and
    asserts the stored alert row (`:104-158`).
  - `TestTheFailedRunStoresACriticalAlert` (`:163`) — raises a run that failed
    as a whole and asserts the stored row (`:189-211`).
  - `TestTheAlertsAreServedToTheOrganizationAdministrator` (`:217`) — asserts
    the route and its body (`:238-281`).
  - `TestTheAlertsAreRefusedWithoutThePermission` (`:287`) — asserts the
    permission matrix (`:303-323`).
  - Every case asserts a value: each branch ends in `t.Fatalf`/`t.Errorf` on
    a compared value; none is a bare smoke check.
- Frontend test file `/home/lims/frontend/src/pages/DashboardPage.test.tsx`
  (6 cases, each with `expect` assertions on rendered values):
  `:59` loading state, `:66` error message, `:75` re-run on the primary
  action, `:87` the alert rendering, `:102` the empty-state sentence, `:115`
  the permission error.
- The whole backend suite (240 tests in 25 packages) and the whole frontend
  suite (9 files, 34 tests) pass; the quoted output is in "Commands".

**Citations.** `integration/adr0007_alert_channel_test.go:86`, `:163`, `:217`,
`:287`, `frontend/src/pages/DashboardPage.test.tsx:59`, `:66`, `:75`, `:87`,
`:102`, `:115`.

---

## Skipped cases

QA grepped both cited test files for `Skip`, `t.Skip`, `it.skip`, `describe.skip`
and `.todo`:

- `/home/lims/backend/integration/adr0007_alert_channel_test.go` — no match.
- `/home/lims/frontend/src/pages/DashboardPage.test.tsx` — no match.

Wider check on the same trees: `/home/lims/backend/integration` contains one
skip, in `pg_rehearsal_test.go:45`
(`t.Skip("LIMS_PG_DSN is not set: the PostgreSQL rehearsal is not configured")`),
which is outside the cited proof files and outside ADR-0007's alert proof; and
`/home/lims/frontend/src` contains no `.skip`, `.todo`, `it.only` or
`describe.only`. Every case of the two cited proof files runs and asserts a
value; no case of the cited proof is skipped.

---

## Commands

All commands below were run by the orchestrator on behalf of QA; QA did not
execute them.

    $ cd /home/lims/backend && go test ./integration/ -run 'Alert' -count=1
      Go test: 12 passed in 1 packages

    $ cd /home/lims/backend && go test ./... -count=1
      Go test: 240 passed in 25 packages

    $ cd /home/lims/frontend && npm test
      Test Files  9 passed (9)
      Tests  34 passed (34)
      (files: src/pages/DashboardPage.test.tsx 6 tests, CompliancePage 5, ProvidersPage 5, CaseCreatePage 3, EvidenceRecordsPage 4, AuditPage 4, CaseDetailPage 3, CasesPage 3, Shell 1)

Browser check, real headless Chromium (playwright-core + the pinned Chromium
build of /root/.cache/ms-playwright, the same driver virtual-office/tools/ui_browser.js
loads), on the built SPA served by a scratch fixture server:

    populated state: heading "Compliance Alerts"; panel text "Compliance Alerts | Critical | RECONCILIATION_RUN_FAILED | authorization-expiry-reconcile · detected Sun, 08 Nov 2026 09:58:00 GMT | High | RECONCILIATION_ENTITY_FAILED | authorization-expiry-reconcile · detected Sun, 08 Nov 2026 09:57:00 GMT"; 2 list items; screenshot /tmp/opencode/lims-alerts-populated.png
    empty state: panel text "Compliance Alerts | No compliance alerts have been raised for this organization."; 0 list items; screenshot /tmp/opencode/lims-alerts-empty.png
    the only browser error was the 404 of /favicon.ico, which the built SPA does not ship; no error came from the application.

---

## Gaps and residuals

- Everything the five criteria require is proved by the cited code and by the
  quoted test and browser output; no criterion is left open.
- Residual, not a criterion failure: the browser check renders the built SPA
  against a scratch fixture server, so it proves the frontend behaviour and the
  rendering of the panel, not the live wiring to the running backend; that
  wiring is proved by the Go integration test over the real HTTP mux.
- Residual: the alert file channel (ADR-0007 §5 channel 1) and the alert row
  are written independently — a failing channel is logged and does not change
  the run outcome (`reconciler.go:453-479`). The criteria do not require the
  two channels to be atomic, but a reader should not assume a row implies a
  file.
- Residual: the PostgreSQL rehearsal in the backend integration package is
  skipped when `LIMS_PG_DSN` is unset (`integration/pg_rehearsal_test.go:45`);
  the alert proof itself is SQLite-backed and is not affected.
- The commits under proof are local and were never pushed; no remote state was
  verified and none is claimed.

Verdict: 5 of 5 criteria met.

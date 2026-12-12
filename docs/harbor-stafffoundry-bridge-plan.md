<!-- office:board-history-record -->
# Harbor → Foundry Bridge Plan

Status: implemented (M1–M7), verified 2026-11-02. Section 10 records what
landed and how it is proven.

## 1. Purpose

This plan defines how a Harbor Trading project proposal is turned into a
Foundry project and staffable Foundry tasks, how delivery is verified against
Foundry's own done gate, and how acceptance is handed back to Harbor. It
applies the interoffice rules in `docs/interoffice-operations.md` and the
pipeline invariants in `project-pipeline.js`.

## 2. Current foundry-inbox flow (as implemented)

File: `foundry-inbox.js`, functions `once()`, `createFoundryProject()`,
`createFoundryTask()`.

1. Poll signed envelopes `from: harbor, to: foundry` (`io.readAll`).
2. For each distinct envelope:
   - `project_proposal` → state `triaged`; others → `received`.
   - For `project_proposal`:
     - POST `/api/agency/project` (owner token) with
       `{ name, goal, client: 'harbor', budgetHours }` using
       `payload.title / goal / description / estimatedHours` (default 8).
     - On success, POST `/api/agency/task` with
       `{ title: "Deliver …", projectId, phase: "Planning", role: "product_owner_product_manager", estimateHours, description }`.
     - Fallback project id `fpr_<uuid>` if API fails; task creation is then
       skipped.
   - Reply envelope `proposal_ack` (or `status_update`) with
     `state, harborProjectId, foundryProjectId, foundryTaskId, foundryOwner:
     'kael'`. The reply names the request it answers
     (`harborProjectId`), because the client can only find the project that
     carries its request by the id the request carried.
   - `io.markProcessed({ envelope, byOffice: 'foundry' })`; append log line.
3. Harbor-side companion is assumed to be `harbor-inbox.js` per the running
   bridge docs.

Flow checks:
- file: `foundry-inbox.js` exists.
- file: `state/interoffice-foundry-log.jsonl` gains one JSON line per handled
  message, with `messageId, kind, foundryProjectId`.
- task: Foundry project record has `client === 'harbor'`.
- task: at least one Foundry task with `projectId === foundryProjectId`,
  `phase === "Planning"`, `role === "product_owner_product_manager"`.
- envelope: reply kind is `proposal_ack` with `replyTo === m.id` and a
  signed envelope under `INTEROFFICE_BRIDGE_SECRET`.

## 3. Ownership (interoffice rules)

Foundry owns:
- implementation execution and release engineering.
- Foundry project/task state, sprints, verification evidence, and the Foundry
  done gate (`checkDoneGates`, `canTransition`).

Harbor owns:
- business need, priority, acceptance.
- Mira (Product Owner) accepts or rejects delivery.
- Oren (Engineering Director) deploys.
- Nina/Niva own security/release gates.
- Asha owns Harbor risk/compliance boundaries.
- Finn reconciles business/technical deltas.

Primary handoff path: `Ella (Harbor) → Kael (Foundry)`. Development decisions
are office-to-office unless they affect owner authority, risk, capital, live
trading, credentials, or scope/governance.

## 4. "Holds after delivery" — Foundry gate + Harbor handoff

Acceptance has two distinct owners.

Foundry-side gate (Foundry-owned, must hold before handoff):
- Foundry project reaches `acceptance` only via legal transition
  `delivering → acceptance`.
- All acceptance criteria have `met === true` with non-empty `metBy`.
- Each `metBy` task id is `done` and belongs to the same project
  (`checkDoneGates`).
- The accepting role is not a producer role (P7) and is an authorised acceptor
  (P8: product owner or client).
- Each completed task carries a `deliverable` (P3); for kind `code`, the
  deliverable ref carries the commit — a bare SHA for the office's own
  repository, or `<repository>:<sha>` for a commit in a client repository.

Harbor acceptance handoff (Harbor-owned, after delivery):
- Foundry emits a `delivery_ready` envelope to Harbor with evidence
  summaries and refs.
- Harbor (Mira) performs UAT and sends `uatt_result`, then
  `accepted` / `rework_request` / `rejected`.
- Foundry project may close to `done` only after Harbor's `accepted`
  arrives and Foundry re-verifies its done gate; Foundry does not assert that
  Harbor has accepted.

## 5. Staged plan and milestones

M1 — Ingest (Foundry inbox): signed Harbor envelope received and marked
processed; reply ack sent; log line written.

M2 — Register/triage (Foundry): Foundry project created with `client ===
'harbor'`; Foundry task created in `Planning` phase. Harbor business
priority stored in proposal payload; Foundry does not reprioritise.

M3 — Plan (Foundry, PO): checklist normalised via `normaliseCriterion`;
`validateChecklist` passes before `triaged → planning`; sprints created only
after planning (P1).

M4 — Deliver (Foundry): tasks moved through `planning → delivering`;
implementation merged locally with commit SHAs; task `deliverable` recorded.

M5 — Verify per criterion (Foundry QA/Niva): each criterion set
`met/metBy` with evidence; self-acceptance forbidden.

M6 — Report completion (Foundry→Harbor): `delivery_ready` envelope with
project/task ids, criterion states, commit refs, budget spent.

M7 — Harbor acceptance: `uatt_result` then `accepted` / rework /
rejected; on accepted, Foundry closes after re-verifying done gate.

## 6. Deliverables and acceptance criteria (inspectable)

D1 Plan file `docs/harbor-stafffoundry-bridge-plan.md` (this file).
D2 Foundry project record for a Harbor proposal with `client === 'harbor'`.
D3 Foundry task record with `phase === "Planning"`, role
`product_owner_product_manager`, and matching `projectId`.
D4 Envelope signature valid under `INTEROFFICE_BRIDGE_SECRET`; reply kind
`proposal_ack`.
D5 Foundry done-gate pass: all criteria `met === true`, non-empty
`metBy`, all referenced tasks `done`, same project.
D6 Commit present in `deliverable.ref` for every code task — a bare SHA, or
`<repository>:<sha>` for a commit in a client repository.
D7 Harbor acceptance message `accepted` received and matches
`replyTo`.

Acceptance criteria (Harbor-owned, pending input):
- The exact Harbor business acceptance criteria are not defined in this
  repository. Marked pending: Harbor owner must supply a typed binary
  checklist (id, text, met, metBy). Foundry has no basis to invent them.
- Inspectable placeholders only: when supplied, each Harbor criterion maps to a
  Foundry `acceptanceCriteria` entry passing `isFalsifiableCriterion`.

## 7. Risks and owner boundaries

- Risk: proposals carry no acceptance criteria today; Foundry cannot enter
  planning without a valid checklist (`triaged → planning` requires
  `validateChecklist`). Mitigation: Harbor includes criteria or an explicit
  follow-up is required before M3.
- Risk: task creation is skipped when project id starts with `fpr_`
  (fallback). Mitigation: Foundry logs the fallback; Kael must escalate.
- Risk: budget default 8 hours may be insufficient; Foundry must not exceed
  budget and must raise a report item with overrun/reason/options.
- Boundary: no self-acceptance (P7); Harbor accepting role differs from Foundry
  producer roles. Boundary: no config change to ports, secrets, state dir, or
  daemon interval in this plan.

## 8. Budget and time

- Estimate 8 hours Foundry effort per proposal (`estimatedHours` default 8,
  mirrored to `budgetHours` and `estimateHours`).
- Inbox polling every 10 minutes (`--interval-ms=600000`); any handoff
  latency ≤ 10 minutes per step.
- No additional infra cost; uses existing bridge and state dirs.

## 9. Open question for Harbor owner

What are the exact acceptance criteria (typed binary checklist) for Harbor to
accept a Foundry delivery? Until supplied, Foundry M3 cannot start.

**Answered (2026-11-02).** Harbor supplied the checklist:
`docs/harbor-trading-acceptance-criteria.md` holds the six typed criteria
`ac_1`–`ac_6` for the shared-office runtime repair. A Harbor request now
carries its checklist in the proposal payload, so the criteria travel with the
request instead of being invented on this side.

## 10. Implementation status (2026-11-02)

The plan is implemented on both sides. The two offices own one sender each,
and the handoff record is one vocabulary in both.

**Foundry (this office).**

- `foundry-outbox.js` — the sender. A project handed to Harbor whose own done
  gate holds and that has entered `acceptance` is announced as
  `delivery_ready`, carrying the criterion verdicts, the deliverables (each
  with its commit ref) and the hours. The gate is the office's own
  `checkDoneGates`, not a judgement.
- `foundry-inbox.js` — the receiver. A `project_proposal` becomes a Foundry
  project with `client: 'harbor'` and a Planning task; a request that is
  already on the board is **adopted** rather than duplicated, and the
  checklist is merged, never replaced. `accepted` closes the project,
  `rework_request` returns it to planning, `rejected` cancels it.
- `agency.js` — the handoff record (`recordHandoff`, `newHandoff`,
  `mergeAcceptanceCriteria`), the same state vocabulary Harbor uses, and
  `POST /api/agency/project/:id/handoff` plus `merge: true` on the
  acceptance-criteria route.

**Harbor.**

- `harbor-outbox.js` — the sender: `project_proposal` for a request, and the
  verdict (`uatt_result` then `accepted` / `rework_request` / `rejected`) for
  a delivery.
- `harbor-inbox.js` — the receiver: it records the delivery and the verdict
  the checklist check implies, decided by Harbor's Product Owner, which is
  not a role that produced the delivery.

**Handoff states** (identical in both offices): `requested → proposed →
delivered → accepted | rework_requested | rejected`, with `rework_requested →
proposed | delivered`. A state that is not on those edges is refused.

**Proof.** `node tools/bridge_test.js` exercises the Foundry leg over a
scratch exchange and a scratch board: the delivery notice, a proposal that
becomes staffable work, a repeated proposal that joins the open project
without clearing a verified criterion, and the client's acceptance closing the
project. Harbor's own `tools/bridge_test.js` exercises the Harbor leg. The
bridge runs with both services: each unit carries
`INTEROFFICE_BRIDGE_SECRET`, and `server.js` syncs the bridge every ten
minutes — inbox first, then outbox.

## 11. Live proof of the whole leg (2026-11-02)

The Harbor Trading request was carried end to end against the running
services, not against a fixture:

- Harbor project `proj_5ula3p` (client `harbor`, checklist `ac_1`–`ac_6`) sent
  `project_proposal` `io_bac8c271-6ff2-49a6-b687-6128f21dae2c`; Foundry
  adopted it as `proj_nk9lmc` with `client: 'harbor'` and a Planning task.
- All six criteria were verified against live evidence by the QA task
  `task_2frxjr` (`docs/acceptance-verification-harbor-trading.md`, commit
  `933bbe8`), and the project moved `planning → delivering → acceptance`.
- Foundry sent `delivery_ready` `io_c0dd949a-7c35-46a3-a5be-1b983e130cab`
  with every criterion met and its evidence.
- Harbor's inbox recorded the delivery, decided `accept` (every criterion met
  with evidence) and sent `uatt_result` then `accepted`.
- Foundry's inbox took the acceptance: `proj_nk9lmc` is `done`, handoff
  `accepted`, `acceptedBy: 'client'`; Harbor's `proj_5ula3p` handoff is
  `accepted` with `partnerProjectId: 'proj_nk9lmc'`.

**Defect found and fixed during the proof.** The `proposal_ack` reply did not
name the request it answered, so Harbor's `recordAck` could not find the
project that asked and `handoff.partnerProjectId` was never written on
Harbor's side — the two boards were not linked from Harbor's point of view.
The reply now carries `harborProjectId`; the fix is pinned by
`tools/bridge_test.js` on both sides (the ack names the request; the client
records the Foundry project that carries it).

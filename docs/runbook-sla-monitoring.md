# Runbook & SLA Monitoring

*Superseded for operations on 2026-12-06 by `docs/office-sla-monitoring-runbook-2026-12-06.md`, which owns the numbers and their triage. This file is kept as the record of the delivered work (acceptance criterion c10 in `docs/acceptance-checklist-office-build.md` cites it) and for the daily health checklist it still holds; where the two differ, the newer runbook is the current procedure.*

**Task:** *Runbook & SLA monitoring* · Operations phase (4 h) · owner `it_support_service_desk` (`sd`).  
**Purpose:** operating notes and SLA monitoring for the single-site Virtual Office, so an operator can keep the office healthy without reading source on demand.

## 1. Daily health (operator checklist)

Run in the morning and after any incident:

1. `GET /api/agency/health` — confirm no stuck subagent (idle threshold `stalledDelegateMinutes: 5` — five minutes *without activity*, not five minutes of age; a delegate that keeps working is never released, see `docs/office-delegation-liveness-2026-12-02.md`), provider state and autonomy status.
2. `GET /api/agency/state` (owner token) — confirm open tasks, backlog count, blocked count and open escalations.
3. `GET /api/agency/metrics` — record velocity, SLA, lead time, utilization, tokens and defects as a point-in-time snapshot.
4. `GET /api/autonomy/status` — confirm the tick ran in the last hour ([usage].lastTickAt), tick steps and tick refusals.
5. `GET /api/agency/models` — confirm free/paid routing and that no provider is silently exhausted.
6. `node tools/sop-consistency-check.js` — must stay green (`307 passed, 0 failed` baseline).
7. Confirm no uncommitted files: `git -C /home/opencode/virtual-office status --porcelain`.

## 2. What the metrics actually mean

- **Velocity / committed vs completed:** reported as committed points (points = estimateHours/4) and completed points per sprint, plus completed hours; it does not count tasks. A task moved back between phases (e.g. acceptance → planning on request changes) can still count as committed for its sprint until it closes.
- **SLA compliance:** completed-on-time / completed-total. With `dueAt` 14 days out, this is trivially 1.0 until late closures occur; treat 1.0 as "no late closures yet", not as a performance claim.
- **Lead time:** `avgHours` over tasks with `startedAt` → `completedAt`. With few samples, one instant closure dominates; do not quote it externally below ~30 samples.
- **Utilization:** `totalLoadHours / totalCapacityHours` summed across all roles and (currently) all sprints. A low number (≈ 5–15%) is normal and is not an idle-economy warning.
- **Escalations open:** `escalations[]` rows with no `resolvedAt`; resolved by `POST /api/agency/escalation/:id/resolve` with the approver appropriate to level. A resolve does not touch task `status` or `blockedReason` (PO decision D2).
- **Defects:** structurally 0 until a defect reporting path writes `task.defect`. Treat as unavailable, not as perfect quality.

Record these caveats alongside any number reported to the owner.

## 3. SLA thresholds (service assist)

| Signal | Watch | Action |
|---|---|---|
| Blocked task > 24 h | level rises to 2 (Orchestrator) | reassign or raise an escalation; consult owner only if scope/budget/risk |
| Blocked task > 48 h | level 3 (Client) | raise an owner decision with options |
| Unserved tick (queue non-empty) | queue_check report shows parked item | let it drain; notify owner if a model is "blind" |
| Daily token budget ≥ 90% | usage reports spend | no automatic pause at 90%; the tick refuses only at 100% (`daily_token_budget`); inform the owner of the exhaustion forecast and impact on dates |

| Per-role token budget exhausted | role-level refusal | that role stops picking up work; reassign only if the role is over capacity |
| Escalation open > 7 d | age and level | manually review; resolver is available now |
| Uncommitted office file | `office_uncommitted_files` in the tick summary | commit it before the office allows the next deliverable to close |

Thresholds above are operational defaults for a single site and sit below the owner's strategic level.

## 4. Escalation and owner channel

- Levels L1 (Product Owner) → L2 (Orchestrator) → L3 (Client). The owner is contacted through `POST /api/client/notify` (max 4000 chars) or via an open decision in `POST /api/client/decision`.
- Client-visible changes require a **real browser** check through the playwright MCP server; an HTTP assertion is not enough.
- Privileged work (autonomy, model probing, task advances) requires the `control` scope; never try to mutate them from a browser origin.

## 5. Capacity and overload handling

- Every task in `ready` or `in_progress` with an owner is that role's work *now*; a fully booked agent (committed = ceiling) is fully booked, not blocked.
- Over capacity means committed > ceiling; rebalance to a free agent of the same role.
- Active tasks remain in open statuses and still hold capacity even while awaiting review (`review` is in `OPEN_STATUSES`).
- Do not cancel in-flight work to free capacity without an owner decision; the backlog dispatcher reassigns when capacity exists.

## 6. Incident playbook (short)

1. **Auth breakage:** if an owner or agent token returns 401, rotate via `node tools/agency_credentials.js rotate <id>` (write store is printed), re-run `office_paths_test.js`, and re-check. Never write the secret into the office git.
2. **State write failure:** API returns 500 `internal_error`; the in-memory board survives. Check disk quota/permissions, then re-save; do not hand-edit `state/agency.json`.
3. **Provider exhaustion:** the tick is queued, not dropped; a later served tick pays the debt. Inform the owner of expected wait times; do not spin.
4. **Stuck subagent:** health endpoint names it; re-running the task or reaping stale runs is in scope; a restart is the last resort and requires owner go-ahead.
5. **Doc drift:** `sop-consistency-check.js` goes red; fix the drift in the document or code, never the check.
6. **Untracked file:** commit it before any task closes; the remaining office cleanliness invariant is a hard gate.

## 7. Metrics capture contract

- SLA and lead-time reports are point-in-time: if the number is quoted, note the snapshot date and the caveats in §2.
- Sprint 1 metric samples are artifacts of seed-minute data; comparisons must wait for at least one full sprint of closures.
- All metric values come from the office API (`/api/agency/metrics`); do not read `state/agency.json` directly while the server runs.

## 8. Checks

- `tools/sop-consistency-check.js` (307 passed, 0 failed baseline)
- `tools/agency_rules_test.js` (88 passed, 0 failed)
- `tools/project_pipeline_test.js` (99 passed, 0 failed)
- `tools/queue_check.js` (10 passed, 0 failed)
- `tools/office_paths_test.js` (17 passed, 0 failed)

This document is the operational source of truth for the office; changes to it should be justified and recorded in activity journal entries.

## Re-verification 2026-11-09

Runbook and SLA monitoring notes re-checked against `server.js` and agency metrics; no drift found.

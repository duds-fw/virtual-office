# Deployment Release Report — Agency Release
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

**Task:** *Deploy agency release* · Deployment phase (4 h) · owner `devops_sre` (`dso`).  
**Subject:** deploy the current Virtual Office agency release (console + API + office assets) and verify recoverability.  
**Scope:** deployment documentation for the single-site office; no remote push, tag or release publication is performed (owner only).

## 1. What ships

- Office service: `server.js` (HTTP API on 127.0.0.1, `AGENCY_*` path resolution via `office-paths.js`).
- Agency engine: `agency.js`, `project-pipeline.js`, `capacity.js`, `model-router.js`, `briefing.js`, `client.js`, `interoffice.js`, `foundry-inbox.js`, `foundry-outbox.js`.
- Console: `public/` (`index.html`, `app.js`, `model.js`, `shift-layer.js`, `app.css`, `shift-layer.css`, `manifest.webmanifest`, assets); build tokens in `public/index.html` (`__BUILD__` replacement owned by `tools`/deployment process).
- Office invariants and checks: `tools/sop-consistency-check.js`, `agency_rules_test.js`, `agency_transition_test.js`, `project_pipeline_test.js`, `bridge_test.js`, `office_paths_test.js`, `queue_check.js`, `agency_state_test.js`, `ui_verify.js`.
- Office documents (deliverables): the design specs, engineering contracts, reports and security delta cited by board tasks.

State (`state/agency.json`, `state/credentials.json`) is **never** part of the release: it is server-owned and `.gitignore`d. A deploy that carries state would overwrite the running office's board.

## 2. Pre-deployment gates

A Deployment task is gated on `security_signoff`, signed by `network_and_security` or `security_operations_soc`. Before the office is promoted:

1. `tools/agency_rules_test.js` passes (gate handling included).
2. `tools/sop-consistency-check.js` passes (SOP must still match the code).
3. The browser sweep `node tools/ui_verify.js` passes for any change touching `public/` (concrete command, Section 6).
4. Review lane is empty (otherwise capacity is held and the backlog is starved).

## 3. Deploy procedure (single site, local)

1. Confirm a clean working tree: `git -C /home/opencode/virtual-office status --porcelain` must be empty before deployment.
2. Run all checks in Section 6 and attach the output to the office journal (`activity[]` + daily digest). Do not shorten or skip one.
3. Rebuild/rename console assets with their build marker (no asset may ship under an unversioned name — prevents stale edge caches).
4. Restart is **not** performed by the agent without owner go-ahead (it aborts running subagents). If the API or model router must be reloaded, record it and request the owner.
5. Verify read-only health: `GET /api/agency/health` and `GET /api/agency/state` with an owner token; confirm `sop_consistency` shows no failure and no stuck subagent.
6. Confirm `/api/agency/models`, `/api/agency/workload` and `/api/agency/metrics` return sane numbers; utilisation and capacity must agree with the roster.
7. If the interoffice bridge is in use, run `node tools/bridge_test.js` and confirm the notice is signed and not duplicated.

## 4. Post-deployment verification

- Run the checks again after the restart (Section 6) and record the actual pass/fail counts in `activity[]`.
- Confirm every agent principal (`ux`, `po`, `ns`, `soc` at minimum) can authenticate and that rotating one does not disturb the others.
- Confirm path resolution still agrees: `office_paths_test.js` 17/0 after deployment, so a key or state file is never read from two owners.
- Confirm autonomy is not stuck: `GET /api/autonomy/status` shows no refusal beyond budget, and `GET /api/agency/health` reports no stuck subagent.
- Browser: the FOUNDRY console shell (`public/index.html`) and its panels render, and the agency popups show real counts (browser sweep counts only).

## 5. Rollback and recoverability (DevOps/SRE owns this)

- The office root is under git; rollback is `git checkout` to the last deploy commit (recorded SHA in the activity journal). No tag or release is created here; release naming is the owner's.
- State is never rolled back from git: if a state file is corrupt, restore from the last known-good backup and let `migrateLegacyState()` (`agency.js`) repair it. Do not hand-edit `state/agency.json` while the server is running.
- `save()` returns false on failure (`agency.js`); the API surface exposes `internal_error` (500) rather than a partial write, so a failed deploy step never leaves a half-written board.
- Credential rotation is reversible by rotate/rotate again, but a revoked agent stays revoked until an explicit `unrevoke`; record any revocation in the journal.
- Cache-busting: never use Force Refresh on a single file; rebuild the full marker so the edge cannot serve an old `app.js`.

## 6. Checks run (Deployment)

Run these six and record the outputs:

```bash
node /home/opencode/virtual-office/tools/office_paths_test.js   # 17 passed, 0 failed
node /home/opencode/virtual-office/tools/queue_check.js          # 10 passed, 0 failed
node /home/opencode/virtual-office/tools/project_pipeline_test.js# 99 passed, 0 failed
node /home/opencode/virtual-office/tools/bridge_test.js          # 44 passed, 0 failed
node /home/opencode/virtual-office/tools/sop-consistency-check.js# 307 passed, 0 failed
node /home/opencode/virtual-office/tools/ui_verify.js            # browser sweep: pass
```

A failing smoke here blocks promotion. A UI change is **not** accepted without the browser sweep; an HTTP assertion is not a browser check.

## 7. Risks and follow-ups

- A real restart (when approved) aborts every in-flight tick and any running subagent; coordinate before acting.
- The single-site deploy cannot produce a cross-region rollback; that choice remains the owner's.
- Deliverable of this task names the committed release document, never the state directory.

## Re-verification 2026-11-09

Deployment release and recoverability notes re-checked against `office-paths.js`, state dir resolution, and runbook: no drift found.

## Re-verification 2026-11-09 (task_eezk1l)

- **Owner/task:** task_eezk1l, Deployment stage, 4h, devops_sre delegate devops.
- **Preconditions:** `security_signoff` gate must be approved before a task advances into the Deployment phase (`advanceTask` + `GATES.Deployment`, agency.js 1602-1665).
- **Release checks to run and pass before promotion:**
  - `node tools/agency_transition_test.js`
  - `node tools/project_pipeline_test.js`
  - `node tools/queue_check.js`
  - `node tools/office_paths_test.js`
  - `node tools/sop-consistency-check.js`
- **Recoverability:** every office change committed locally; `state/` never committed; no push, tag or PR without owner approval.
- **UI verification rule:** a client-visible change requires a real browser check via playwright (`node tools/ui_verify.js`); this tick changes no UI, so no browser sweep is required.
- **Conclusion:** release document remains accurate; no drift found.

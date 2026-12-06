# Agency release / deployment readiness record
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

- **Task:** `task_i9ehbs` "Deploy agency release" (owner: `dso`, phase: Deployment)
- **Record type:** local release-readiness record (documentation only)
- **Workspace:** `/home/opencode/virtual-office`
- **Date recorded:** 2026-12-06

## Scope

- Local release readiness for the `virtual-office` office runtime.
- **No push. No remote write. No release tag. No pull request.**
- This record documents readiness state; it does not perform deployment.

## Pre-deploy checks (as reported)

| Check | Result | Note |
|---|---:|---|
| `agency_rules` test suite | 146/0 | pass/fail as reported |
| `agency_transition` test suite | 99/0 | pass/fail as reported |
| `project_pipeline` test suite | 119/0 | pass/fail as reported |
| SOP consistency | 307/0 | as reported |

No test commands were executed during this record (read-only record authoring). Results above are the reported gate inputs.

## Deployment gate / policy context

- SOP-4.6: `security_signoff` has never been approved and the Deployment gate is **closed**. Findings F-01, F-06, F-07 remain open (`docs/agency-security-review.md`) until landed and re-reviewed.
- SOP-8.1: a release MUST have, at minimum, an approved `security_signoff`, a named rollback path, and a recorded change description.
- SOP-8.3: rollback MUST be known before release; a live-surface release MUST be revertible in one step.
- SOP-15.2: pushing/opening PR/tagging release/writing to a remote MUST NOT be performed without the Client's explicit go-ahead.

**Readiness implication:** code/test checks are reported green, but the Deployment gate (`security_signoff`) remains closed per SOP-4.6; actual deployment sign-off is blocked until security sign-off is approved after re-review.

## Release artifact / run surface (local)

- Systemd unit: `deploy/virtual-office.service`
  - Runs as `root`, `WorkingDirectory=/home/opencode/virtual-office`
  - `ExecStart=/usr/local/bin/node /home/opencode/virtual-office/server.js`
  - Binds `HOST=127.0.0.1`, `PORT=9012` (loopback; public face via Cloudflare tunnel)
  - `AGENCY_CORS_ORIGINS=https://office.duddev.my.id`
  - `Restart=always`, `RestartSec=5`, journal output
- Sync helper: `deploy/sync-site.sh <source-root> <target-root>`
  - rsyncs code while excluding site-owned/runtime files: `/state`, `/.git`, `/site.json`, `/docs`, `/prompt`, `/node_modules`
  - Confirms site identity/data are not overwritten by code sync

## Recoverability

- **Version control:** git repository present (`/home/opencode/virtual-office` is a git repo; commits are local).
- **Commit discipline:** changes must be committed locally before task leaves `in_progress` (SOP-15.1). Deliverable code refs carry commit SHA.
- **State not committed:** `state/` is live runtime state owned by the server and rewritten on tick; it MUST NOT be committed (SOP-15.3). `state/client.json` holds owner bot token and must never enter history.
- **How to restore (local):**
  1. Identify the desired known-good commit in local git history (`git log` / recorded SHA).
  2. Restore working tree to that commit (`git checkout -- <files>` or `git revert <sha>` / `git reset --hard <sha>` per operator decision; prefer non-destructive revert for shared history).
  3. Reconcile runtime state: keep `state/` as server-owned runtime data; do not restore `state/` from VCS (not tracked). If config drift is suspected, compare against `deploy/virtual-office.service` and site-owned files.
  4. Restart service only with explicit owner/operator go-ahead (restart is a mitigation/action with service impact; not performed here).
- **Rollback path (named):** revert to the last known-good local commit on the serving host and restart the `virtual-office` systemd unit after explicit approval; site-owned files (`site.json`, `docs/`, `prompt/`, `state/`) remain untouched.

## Drift note

- `service-drift.js` model: records the commit the process booted with (`state/service.json`) and compares serving commit vs tree HEAD; "serving code" is top-level `*.js` (process-loaded). Non-code/site-read data changes are not process drift.
- Reported drift at tick (as provided): **"moved, serving code unchanged (serving f31a8bf, tree ed8c622; 6 other file(s) changed)".**
- Interpretation: working tree moved ahead of serving commit; reported as serving code unchanged (changes outside top-level serving `*.js` scope per drift model). A restart would be required to serve a new top-level JS commit, but no restart was performed.

## Explicit operational statement

**No restart performed; no push; no remote write.**

## Conclusion

Release readiness documented. Local checks are reported green (agency_rules 146/0, agency_transition 99/0, project_pipeline 119/0, SOP consistency 307/0). Recoverability/rollback path is named and local git history is the source of restore. Deployment gate `security_signoff` remains closed per SOP-4.6, so deployment sign-off/release is blocked pending security approval and re-review; no runtime or remote actions were taken.

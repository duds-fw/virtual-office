<!-- office:board-history-record -->
# Foundry daily standup thread (2026-12-10)

## Task
- Board task: `task_fxmuzc` (proj_3u0ejx, Operations, dso)
- Scope: Foundry only (`/home/opencode/virtual-office` code). No Harbor, no opencode server, no shared config edits.

## New standup flow
- `server.js` `recordDailyStandup()` still records once per local day after 08:00 and skips if `agency.hasStandup(today)` is already true (restart-safe). It now calls `collab-notify.notifyStandup(record, officeContext.OFFICE_ID)`.
- `collab-notify.notifyStandup()` posts a **threaded** standup in the office channel (`#foundry` for Foundry):
  1. Lead opener (Orchestrator identity, name+emoji) posted once per day: date, totals (done/in progress/blockers), active role count, idle count, and a call for thread replies.
  2. One reply per role that has entries (done/in-progress/blockers), posted as that role's own identity (username+icon_emoji). Reply text mirrors that role's `agency.standup()` entries (done/doing/blocked + load/capacity).
  3. Roles with no entries post nothing (idle count is stated in opener).
- Idempotency / no-duplicates: before posting, looks up today's standup opener by marker `Daily standup <date>` in channel history (paged). If found, reuses that thread; replies are skipped when a reply with the same role username already exists in the thread. Re-run for same date adds nothing (including after restart).
- Safety: bot-posted thread replies carry distinct usernames and are regular bot messages; the Slack bridge's own-message filter (`isOwn` = bot_id or bot user id) continues to skip them. Reply failures are logged and do not block the opener or other replies.

## Identities used
- Lead/opener: `Orchestrator Lead` :robot_face:
- Role replies (mapped by roster agent id / matrix role): Product Owner :clipboard:, Business Enablement :briefcase:, Software Engineer :computer:, DevOps SRE :gear:, QA :mag:, UI/UX :art:, Database Engineer :floppy_disk:, Security :shield:, Data Analyst :bar_chart:, AI Engineer :brain: (fallback bust_in_silhouette).

## Verification evidence (2026-12-10, #foundry C0CPZ23UV5J)
- Foundry had no 2026-12-10 standup message before this run (`foundry_standup_2026-12-10_count=0`); `agency.hasStandup('2026-12-10')` was true (record existed) with 1 active role (DevOps SRE) / 14 idle, totals done 1 / in progress 2 / blockers 0.
- Triggered `notifyStandup(currentStandup(),'foundry')` once (normal standup path). Result: `ok=true date=2026-12-10 channel=foundry threadTs=1796845714.230859 openerPosted=true active=1 idle=14 replies=[{role:devops_sre,name:DevOps SRE,ok:true,ts:1796845714.764999}]`.
- Opener (ts `1796845714.230859`, username `Orchestrator Lead`, bot, reply_count 1): ":clipboard: *Daily standup 2026-12-10* (led by Orchestrator) / done: 1 · in progress: 2 · blockers: 0 / Reporting: 1 role(s) with updates. Idle (no report): 14. / Please post your update in this thread."
- Thread reply (ts `1796845714.764999`, username `DevOps SRE`, bot): "*DevOps SRE* — done: Restore Harbor's Slack bridge so its daily standup and notifications reach #harb | doing: Daily standup as a thread led by the office lead (Harbor); Daily standup as a thread led by the office lead (" (matches DevOps standup entry; load 16/32h).
- Re-run idempotency: guarded by `hasStandup(today)` in `recordDailyStandup()` and by thread-lookup+existing-username check in `notifyStandup()`; no second opener/reply posted for same date.
- Foundry API: `http://127.0.0.1:9012/api/ecosystem/status` slack.running=true lastError=null (checked post-change). Foundry process unchanged (pid 575689, started Tue Dec 8 09:39:18 2026, port 9012). Harbor (1898235, 9013) and opencode (1729762, 4099) unchanged/alive.

## Rollback
- Revert the collab-notify/server standup-thread commit(s) in `/home/opencode/virtual-office` (`git revert <sha>`), restart Foundry if the running service needs the old behavior. No state migration; existing standup records remain valid.

## Constraints
- No secret values in code/docs/task. Only Foundry standup thread posts were made (opener + 1 role reply). No Harbor/opencode/shared-config changes.

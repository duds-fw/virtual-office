# Harbor daily standup thread (2026-12-11 update)

## Task
- Board task: `task_7xj3y5` (proj_3u0ejx, Operations, dso)
- Scope: Harbor only (`/home/stocks/virtual-office` code). No Foundry code changes, no opencode server, no shared config edits.

## New standup flow (as implemented in Harbor code)
- `recordDailyStandup()` (Harbor `server.js`) runs on ticks: guards on local date (`lastStandupDay`), hour (`STANDUP_HOUR`), port `9013`, and `agency.hasStandup(today)` so one standup per day, restart-safe.
- It posts exactly one opener in #harbor (`C0CPDV16MAT`) via `ecosystemSlack.post({ identity: lead })` with date + totals (done/in_progress/blockers) + idle count, then posts one thread reply per role that has entries using that role's own identity (username + icon_emoji). Roles with no entries post nothing (idle count in opener).
- Duplicate protection: opener skipped if a standup for the date is already recorded; each role reply is skipped when its identity already replied in the thread (`threadReplyUsers`). Bot own-message filter remains in `slack-bridge.js` (`isOwn`).
- Failure handling: reply failures are logged and recorded per-role; opener still posted.

## Current state (evidence, 2026-12-11)
- Harbor threaded-standup code is present in Harbor repo history: `fe4dc01` (slack-bridge threaded support) and `87f0987` ("fix(standup): post Harbor daily standup as lead-led thread"). Current Harbor HEAD is `111fb2e` (later docs commits; standup code unchanged).
- Running Harbor process (observed this tick): pid `2234035`, command `/usr/local/bin/node /home/stocks/virtual-office/server.js`, elapsed ~1d00:05, listening on 9013 (HTTP 401 on unauthenticated probe = service up). This is not the stale pid `1898235` noted in the 2026-12-10 attempt; Harbor has been restarted since the code landed.
- Foundry (9012) responds HTTP 200 to authenticated state probe this tick. Opencode server pid `1729762` alive (elapsed 1-10:08:27, `opencode serve --service`). (Start times reported as observed now; 575689/1898235 from the 2026-12-10 note are no longer the running pids.)
- Harbor 2026-12-10 flat standup (old format) exists: #harbor `C0CPDV16MAT` ts `1796838285.811599` (recorded 2026-12-10). That is historical; the "current date" acceptance criterion now refers to 2026-12-11.
- No Slack posts were made by this tick. This tick could not read Harbor's Slack-side opener/thread ts for 2026-12-11 because Harbor's owner credential is not available in this Foundry session (Harbor 9013 rejected Foundry token with 401). Therefore Slack message-count/thread evidence for 2026-12-11 is NOT verified here.

## Acceptance status (honest)
- Code/identity/guard requirements: satisfied in code (`87f0987`/`fe4dc01`), restart-safe guard present.
- "For the current date #harbor contains exactly one standup opener..." / thread replies / counts before-after: **not verifiable from this session** (no Harbor credential, no Slack read). Needs Harbor-side verification (read ecosystem status with Harbor credential + confirm #harbor thread for 2026-12-11).
- Harbor API/ecosystem status slack.running/lastError: not verifiable with Foundry credential (401). Process is up on 9013.
- No extra test/spam messages posted.

## Rollback
- Revert Harbor commits `87f0987`/`fe4dc01` in `/home/stocks/virtual-office` and restart Harbor; no state migration.

## Constraints
- No secret values recorded. No Harbor restart/post performed by this tick. No opencode/shared-config changes.

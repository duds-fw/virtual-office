<!-- office:board-history-record -->
# Token optimisation watch — 2026-11-28

Result (one line): Upstream was measured today: no OpenCode release or changelog entry dated 2026-11-28, rtk's newest prerelease is `dev-1.3.0-rc.689` (2026-11-28T02:12:02Z) with newest stable `v1.2.1` (2026-11-19T17:49:33Z), caveman-mcp's newest entry is `v0.1.1` (2026-04-26T19:07:30Z), and MiniMax pricing has no 2026-11-28 entry; none of that justifies adoption while the installed OpenCode version, rtk hook state, caveman route ownership, provider billing and per-day savings are **not established**, and the board's 44,802 tokens of 48,000,000, 17 collections with 0 failed and 307 SOP checks passed with 0 failed remain the other established facts.

*Every finding below is a proposal. This document changes no configuration, code, policy or budget — it is the only file written.*

*This tick was unattended: no shell-based check could be run here. The lead performed the checks and the read-only HTTP measurements; only results supplied by the lead are reported below, and no check is reported as passed without a supplied result.*

## Current state (2026-11-28, figures measured or supplied by the lead)

- **Task:** `task_rcdoes`, `token-watch:2026-11-28`; owner `iti`, role `it_infrastructure`, deliverable kind `doc`. Source: the lead's live board figures for this tick.
- **Office spend today: 44,802 tokens** of the **48,000,000** daily cap; per-role budget **4,000,000**; the only role spend shown is `orchestrator_lead` at **44,802**. Source: the lead's live board figures for this tick. No hourly rate or end-of-day projection is offered.
- **Token collections today: 17 attempted, 0 failed.** Source: the lead's live board figures for this tick.
- **SOP consistency: 307 passed, 0 failed.** Source: the lead's live board figures for this tick.
- **Service drift: "moved, serving code unchanged (serving db77d75, tree 41b9b50; 11 other file(s) changed)".** Source: the lead's live board figures for this tick, quoted verbatim; no reconciliation was performed here.
- **Board: 1 open sprint task, 0 blocked, 0 escalations, 0 backlog waiting for capacity, review lane empty, 0 pending owner decisions.** Source: the lead's live board figures for this tick.
- **Retrospective lessons in force:** chat compression only applies to caveman-owned routes (`openai`, `anthropic`, `opencode-go`); `minimax-coding-plan` stays on its direct API path; every dispatch names exact file paths and an expected output size. Source: the lead's live board figures for this tick. These are lessons in force, not a measurement of today's proxy state.
- **OpenCode upstream, measured 2026-11-28:** releases API newest `v2.4.2`, published `2026-11-26T00:59:05Z` (`v2.4.1` `2026-11-23T15:57:40Z`, `v2.4.0` `2026-11-23T09:22:21Z`); no release dated 2026-11-28. `https://opencode.ai/changelog` has a 2026-11-26 entry and no 2026-11-28 entry. Source: the lead's read-only HTTP measurements, 2026-11-28.
- **rtk upstream, measured 2026-11-28:** releases API newest prerelease `dev-1.3.0-rc.689`, published `2026-11-28T02:12:02Z` (`rc.682` `2026-11-28T01:36:12Z`, `rc.681` `2026-11-27T23:12:57Z`, `rc.680` `2026-11-27T20:15:59Z`, `rc.679` `2026-11-27T10:04:49Z`); newest non-prerelease `v1.2.1`, published `2026-11-19T17:49:33Z`. Source: the lead's read-only HTTP measurements, 2026-11-28.
- **caveman and MiniMax upstream, measured 2026-11-28:** caveman-mcp `releases.atom` newest entry `v0.1.1`, updated `2026-04-26T19:07:30Z`, no newer entry; MiniMax pricing overview returned HTTP 200 with no `2026-11-28` entry. Source: the lead's read-only HTTP measurements, 2026-11-28.
- **Not established today:** the installed OpenCode version; rtk global-hook state; caveman proxy route ownership; provider-specific billing; per-day rtk, caveman and office saving counters. Source: none of these was measured in this tick, as stated by the lead. Prior-day figures are not carried forward as today's facts.

## Finding 1 — Upstream was measured; nothing in it justifies adoption today

**Claim:** No OpenCode release or changelog entry carries 2026-11-28; the newest upstream item dated today is the rtk prerelease `dev-1.3.0-rc.689` (with `dev-1.3.0-rc.682` earlier the same day), and the newest rtk stable remains `v1.2.1`; caveman-mcp's newest entry is `v0.1.1` and MiniMax pricing has no today entry. With the installed OpenCode version and today's route state **not established**, none of this supports an upgrade, a proxy change or a pricing claim.

**Source:** https://api.github.com/repos/sst/opencode/releases (`v2.4.2` 2026-11-26T00:59:05Z, `v2.4.1` 2026-11-23T15:57:40Z, `v2.4.0` 2026-11-23T09:22:21Z) and https://opencode.ai/changelog (2026-11-26 entry, no 2026-11-28 entry); https://api.github.com/repos/rtk-ai/rtk/releases (`dev-1.3.0-rc.689` 2026-11-28T02:12:02Z, `dev-1.3.0-rc.682` 2026-11-28T01:36:12Z, `rc.681` 2026-11-27T23:12:57Z, `rc.680` 2026-11-27T20:15:59Z, `rc.679` 2026-11-27T10:04:49Z, `v1.2.1` 2026-11-19T17:49:33Z); https://github.com/standardbeagle/caveman-mcp/releases.atom (`v0.1.1`, 2026-04-26T19:07:30Z); https://platform.minimax.io/docs/pricing/overview (HTTP 200, no 2026-11-28 entry). All read by the lead, 2026-11-28.

**Expected effect:** None. Today's rtk item is a prerelease, not a stable candidate, and the installed version is **not established**, so the proposal set is unchanged and no upgrade or routing change is made from this task.

**Risk:** Reading a quiet OpenCode and changelog day as clearance to upgrade, treating an rtk prerelease as stable, or carrying the 2026-11-27 installed version or caveman release date into today as measured facts.

## Finding 2 — The day's spend is small and all of the role spend shown is on one role

**Claim:** The office has spent 44,802 of the 48,000,000 daily cap. The only role spend shown is `orchestrator_lead` at 44,802, against a 4,000,000 per-role budget. Whether the per-role budget binds before the local day ends is **not established**: no time series was supplied, and none is projected here.

**Source:** The lead's live board figures for this tick, as recorded in Current state.

**Expected effect:** None by itself. The proposal is that the per-role budget remains the nearer constraint to watch, and that any future budget statement name its period rather than divide an all-time counter by a day's spend.

**Risk:** Turning a cumulative figure into a rate or an end-of-day forecast, or quoting the role spend as a bill — provider-specific billing is **not established** in this tick.

## Finding 3 — Collections and SOP checks show no failure in the supplied results

**Claim:** Token collections today were 17 attempted with 0 failed, and SOP consistency was 307 passed with 0 failed. These are the results supplied by the lead; no other check result is available, and no check is claimed passed here without a supplied result.

**Source:** The lead's live board figures for this tick, as recorded in Current state.

**Expected effect:** None. The proposal is that this pair of counters stays the recorded health baseline for the day, with the zero-failure readings stated as measured outcomes and nothing inferred beyond them.

**Risk:** Reading 0 failed collections as evidence that collection was free, or treating 307 passed SOP checks as a claim about the installed version, hook state, billing or saving counters, all of which are **not established** here.

## Finding 4 — Service moved while serving code stayed unchanged

**Claim:** Service drift reads "moved, serving code unchanged (serving db77d75, tree 41b9b50; 11 other file(s) changed)". The serving code is reported unchanged; the 11 other changed files are not attributed to this task, and no restart or reconciliation was performed here.

**Source:** The lead's live board figures for this tick, quoted verbatim in Current state.

**Expected effect:** None. The proposal is to record the drift line as-is and leave any interpretation of the tree difference to the lead; this watch proposes no code or configuration change.

**Risk:** Attributing the 11 changed files to `token-watch:2026-11-28`, or treating "serving code unchanged" as a verified build or deployment check — no such check result was supplied.

## What the office should not do

- Do not carry the 2026-11-27 installed version, hook state, route ownership, billing or saving figures forward as 2026-11-28 facts; only the upstream figures recorded above were measured today.
- Do not treat the measured quiet upstream day as clearance to upgrade, install an rtk prerelease as stable, assert a MiniMax pricing change, or read an unmeasured installed version or provider bill as "no change" or "zero".
- Do not install an rtk hook, change routing, or move `minimax-coding-plan` through the caveman proxy from this task; a retrospective lesson is a rule to honour, not proof of today's route state, which is **not established**.
- Do not omit exact file paths and an expected output size from a future dispatch on the grounds that a report is short.
- Do not quote 44,802 tokens as a rate, a forecast, or a provider bill; no period beyond today and no billing split was supplied.
- Do not attribute the 11 changed files or the service move to this doc-kind task, or restart the service from here.
- Do not change router policy, `opencode.jsonc`, `config/model-policy.json`, budgets, skills, allow-lists or code; this document is the only file written, and every finding above is a proposal.

Verification: the two named files were read successfully; no shell-based check was run in this unattended tick — the lead performed the checks and the read-only HTTP measurements, and only the results supplied by the lead are reported. No check is reported as passed without a supplied result.

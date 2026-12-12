<!-- office:board-history-record -->
# Token optimisation watch — 2026-11-30

Result (one line): OpenCode `v2.4.3` appeared since the last watch but its named changes are desktop UI, themes/fonts and lifecycle/transport — no context or token-reduction feature — rtk has only new prereleases (`dev-1.3.0-rc.701`) above its newest stable `v1.2.1`, caveman-mcp is unchanged at `v0.1.1`, and the day's 27,690 tokens of the 48,000,000 cap with 18 attempted/0 failed collections and 307 passed/0 failed SOP checks are health readings rather than savings evidence; nothing measured justifies a change, and this document proposes none.

*Every finding below is a proposal. This document changes no configuration, code, policy or budget — it is the only file written.*

*No shell command was run for this tick. The lead performed the read-only HTTP measurements and the board checks; only results supplied by the lead are reported, and no check is reported as passed without a supplied result.*

## Current state (2026-11-30, figures supplied by the lead)

- **Task:** `task_gdel9c`, `token-watch:2026-11-30`; owner `iti`, role `it_infrastructure`, deliverable kind `doc`. Source: the lead's board figures for this tick.
- **Office spend today: 27,690 tokens** of the **48,000,000** daily cap; per-role budget **4,000,000**; the only role spend shown is `orchestrator_lead` at **27,690**. No hourly rate or end-of-day projection is offered.
- **Token collections today: 18 attempted, 0 failed.**
- **SOP consistency: 307 passed, 0 failed.**
- **Service drift: "moved, serving code unchanged (serving db77d75, tree c944c13; 12 other file(s) changed)".** Quoted verbatim; no reconciliation was performed here.
- **Board: 1 open sprint task, 0 blocked, 0 escalations, 0 backlog waiting for capacity, review lane empty, 0 pending owner decisions.**
- **Retrospective lessons in force:** chat compression only on caveman-owned routes (`openai`, `anthropic`, `opencode-go`); `minimax-coding-plan` stays direct; every dispatch names exact files and an expected output size. These are lessons in force, not a measurement of today's route state.
- **Not established today:** the installed OpenCode version, rtk global-hook state, caveman route ownership, provider billing and per-day saving counters. Source: none of these was measured this tick. Prior-day figures are not carried forward as today's facts.

## Finding 1 — OpenCode v2.4.3 appeared, but nothing in it is a token-reduction feature

**Claim:** The releases API's newest OpenCode release is `v2.4.3`, published `2026-11-29T19:38:33Z`, above `v2.4.2` (`2026-11-26T00:59:05Z`), `v2.4.1` (`2026-11-23T15:57:40Z`) and `v2.4.0` (`2026-11-23T09:22:21Z`). Its notes name Desktop Automations, 11 new themes with WCAG 2.2 contrast calibration, OpenMono as the default font, voice/embedding/transcription models read from config, agent `name` frontmatter, gzip-compressed request bodies to OpenCode endpoints, Claude Agent subagent processes stopping when idle, mobile push notification details, MCP skills per-version approval, Code Mode `agent()` and `llm()` with optional JSON Schema behind the `codemode_agents` flag, and a Windows machine worker behind the `machines` flag. No context-caching, compaction, tool-result truncation or subagent-scoping feature is named. **Proposal: do not upgrade from this task.**

**Source:** https://api.github.com/repos/sst/opencode/releases and https://api.github.com/repos/sst/opencode/releases/tags/v2.4.3, read by the lead on 2026-11-30.

**Expected effect:** None. A UI, theme, font, lifecycle or transport release does not change what a task costs, and with the installed OpenCode version **not established** there is no version gap to close from here.

**Risk:** Reading gzip-compressed request bodies, a Windows worker or a desktop-UI release as token savings, and treating "subagent processes stop when idle" as subagent context scoping.

## Finding 2 — rtk has new prereleases only; the newest stable is still v1.2.1

**Claim:** rtk's newest release is the prerelease `dev-1.3.0-rc.701`, published `2026-11-29T12:34:57Z`, above `rc.700` (`2026-11-29T02:05:18Z`), `rc.699` (`2026-11-29T01:34:25Z`), `rc.698` (`2026-11-28T17:17:40Z`) and `rc.696` (`2026-11-28T16:08:21Z`). The newest non-prerelease remains `v1.2.1`, published `2026-11-19T17:49:33Z`. **Proposal: no adoption of a prerelease.**

**Source:** https://api.github.com/repos/rtk-ai/rtk/releases, read by the lead on 2026-11-30.

**Expected effect:** None. The stable channel has not moved since 2026-11-19, so there is no stable candidate to evaluate and the proposal set is unchanged.

**Risk:** Treating an `rc.*` build as stable, and installing one to chase a saving figure the rc notes do not claim.

## Finding 3 — caveman-mcp is unchanged at v0.1.1

**Claim:** caveman-mcp's `releases.atom` newest entry is `v0.1.1`, updated `2026-06-25T04:48:47Z`, with no newer entry. **Proposal: nothing to adopt.**

**Source:** https://github.com/standardbeagle/caveman-mcp/releases.atom, read by the lead on 2026-11-30.

**Expected effect:** None. The feed carries no new build, so today's compression behaviour is whatever the installed build does — and caveman route ownership is **not established** this tick.

**Risk:** Assuming a new build exists because a date moved, or reading an unchanged feed as proof that the installed build is current.

## Finding 4 — The health counters are green, and they are health, not savings

**Claim:** Token collections today were 18 attempted with 0 failed, and SOP consistency 307 passed with 0 failed, against 27,690 tokens of the 48,000,000 daily cap. **Proposal: keep these as the day's recorded baseline**, with the zero-failure readings stated as measured outcomes and nothing inferred beyond them.

**Source:** The lead's board figures for this tick, as recorded in Current state.

**Expected effect:** None by itself. The proposal is that the pair of counters remains the health baseline and that any savings claim waits for a measured saving counter, which is **not established** this tick.

**Risk:** Reading zero failures as zero cost, or quoting 27,690 tokens as a rate, a forecast or a provider bill — no period beyond today and no billing split was supplied.

## Finding 5 — Service drift: serving code unchanged, 12 other files changed

**Claim:** Service drift reads "moved, serving code unchanged (serving db77d75, tree c944c13; 12 other file(s) changed)". The serving code is reported unchanged; the 12 other changed files are not attributed to this task. **Proposal: record the line as-is and propose no restart.**

**Source:** The lead's board figures for this tick, quoted verbatim in Current state.

**Expected effect:** None. The drift line is recorded, and interpreting the tree difference is left to the lead.

**Risk:** Attributing the 12 changed files to `token-watch:2026-11-30`, or reading "serving code unchanged" as a verified build or deployment check — no such check result was supplied.

## What the office should not do

- Do not upgrade OpenCode, install an rtk prerelease, or adopt a caveman build from this task; every finding above is a proposal, and this document is the only file written.
- Do not read `v2.4.3`'s gzip request bodies, Desktop Automations or idle-subagent stop as token savings.
- Do not treat `dev-1.3.0-rc.701` as a stable release, or carry the 2026-11-28 rc figures forward as today's.
- Do not read 0 failed collections or 307 passed SOP checks as evidence of savings, and do not quote 27,690 tokens as a rate, a forecast or a provider bill.
- Do not attribute the 12 changed files or the service move to this doc-kind task, and do not restart the service from here.
- Do not change router policy, `opencode.jsonc`, `config/model-policy.json`, budgets, skills, allow-lists or code, and do not move `minimax-coding-plan` through the caveman proxy.

Verification: the lead performed the read-only HTTP measurements against the four upstream sources and the board checks for this tick; the specialist wrote this document with file tools only and ran no shell command; no check is reported as passed without a supplied result.

<!-- office:board-history-record -->
# Token optimisation watch — 2026-12-05

**Task:** `task_vmztxr`, `token-watch:2026-12-05`; owner `iti`, role `it_infrastructure`, phase Operations, delegate `devops`, deliverable kind `doc`.

**Result:** one thing is worth adopting — a candidate proposal to raise the installed caveman binaries from `bin-v4.0.1` to the current `v5.1.0` line, on the strength of its published 16.3% session-input-token reduction; the upgrade itself, its measurement and the owner decision are out of scope for this watch, and nothing else read today changes a token line. OpenCode moved to v2.4.5 since yesterday's watch while the office's client is still 2.3.0, so the gap widens by one release without a token lever the office may pull.

**Status:** every finding below is a proposal only — no configuration, policy, code, board task or budget was changed by this watch, this file is the only file written under the office root, and both sources were read successfully (no source could not be read). The tick's one operational matter — the office serving code its tree no longer holds, and the office's own restart discharging it — is recorded under "Action this tick" and changes no configuration either. Authorship, stated plainly: the `devops` delegate's turn was cancelled before it produced anything, so this document was written by the lead from the tick's server block and the two upstream release feeds, both read today.

## Current state (2026-12-05, figures supplied by the server for this tick)

- **Office spend today: 327,678 tokens** of the **48,000,000** daily cap (1% as the tick block reports it); **47,672,322** tokens of the cap remain. Per-role budget **4,000,000**; the only role spend shown is `orchestrator_lead` at **327,678** — the one role the cap does not reach (`agency.js` `UNLIMITED_TOKEN_ROLES`).
- **Token collections today: 715 attempted, 2 failed (day 2026-12-05).**
- **SOP consistency: 307 passed, 0 failed.**
- **Office check sweep: 46 checks, 1465 passed, 2 failed (took 166s).** The red row is `service_drift_check.js` (31 passed, 2 failed).
- **Service drift:** "STALE (serving d0d4dfd, tree 15918f0; serving code changed: server.js)". Quoted verbatim from this tick's block; the restart that moves the served ladder fired after the tick closed, and the office now serves `f5755f4` — its tree's own commit — with the verdict `clean` (see "Action this tick").
- **Board:** 1 open task (this watch), 0 blocked, 0 escalations, 0 backlog waiting for capacity, review lane empty, 2 pending owner decisions; the sprint "Sprint delegation liveness" holds 0 open tasks; utilisation 0%.
- **The base the findings use:** the **327,678** tokens the board reported when this watch was written. The office's spend moves with the tick that writes this file, so every percentage below is computed against this base and no other.
- **Not established today:** rtk's global-hook state, caveman route ownership, provider billing counters and the office's per-day saving counters. None of these was measured in this tick, and prior-day figures are not carried forward as today's facts.

Installed versions, established today with file tools:

- **caveman: `bin-v4.0.1`** — every module in `/root/.caveman/modules.lock.json` records `"installed": "bin-v4.0.1"` (read 2026-12-05).
- **OpenCode: 2.3.0** — `/root/.local/share/opencode/log/opencode.log` records `message="cli starting" version=2.3.0` for the office's CLI invocations on 2026-12-04, and no `2.4.x` entry appears in that log (both searched 2026-12-05); the source checkout's packages carry `"version": "2.3.0"`. The version of the managed server process itself is not established by file tools today.

## Findings

### 1 — Caveman's newest release is unchanged at v5.1.0, so the installed build is still three releases behind

- **Claim:** the caveman release feed's newest entry is still **v5.1.0** (published 2026-11-30) — unchanged since the 2026-12-03 watch, so the gap did not close this week because the release did not move. v5.1.0 cuts total session cost by 42.9% ($1.6615 → $0.9482), session input tokens by 16.3% (2,447,108 → 2,047,020, 95% CI 5.1%–26.6%) and provider cache-write tokens by 57.2% (497,432 → 212,966) across a 32-task wrapped Claude Code benchmark (`claude-sonnet-5-5`), passing 32/32 tasks with 0 cache busts and 0 recoveries; v5.0.0 makes `smart_max` the default in `compress` mode, adds cross-turn shingle delta compression and TTL-aware epoch compaction, and enables the cache-safe stack (tool-schema shrink, canonical tool ordering, MCP tool deferral, split cache TTLs) by default.
- **Source:** https://github.com/JuliusBrussee/caveman/releases — read 2026-12-05 (newest release v5.1.0, published 2026-11-30); installed version from `/root/.caveman/modules.lock.json` — read 2026-12-05.
- **Expected token effect against the base:** the 16.3% input-token figure scales to roughly **53,412 tokens** if it transferred to this office's sessions (95% CI ≈16,712–87,162). It is a scaled proxy, not a forecast: the benchmark runs Claude Code with `claude-sonnet-5-5`, this office runs OpenCode with MiniMax-M3.1-Flash, and the benchmark measures session input tokens whereas the 327,678 base is billed spend. The 42.9% is a dollar figure on a different price sheet and is deliberately not carried into any token figure here.
- **Risk:** harness and model do not match the office's, so the transfer is unproven and the CI spans 5.1%–26.6%; a two-major-version jump on a live proxy and MCP path changes every role's output shape, and v5.1.0's fail-open verbatim fallback means compression can silently not happen. This is an owner decision about an installed binary — not a configuration, policy, skill or budget change, and therefore not this watch's to make.

### 2 — OpenCode moved to v2.4.5 since yesterday's watch, and two of its fixes name behaviour the office depends on

- **Claim:** the GitHub releases API returns **v2.4.5**, published **2026-12-04T23:55:08Z**, as the newest release — the first after the v2.4.4 the 2026-12-03 watch read. Its headline items: MCP servers survive a dropped connection (the experimental `mcp_resilience` flag is gone), a Desktop Question UI, "Run an Automation Now", a bundled ripgrep 16.0.0, `opencode run` without `-m` uses the most recent session's model, Anthropic-compatible endpoints keep thinking across turns with one retry, and the Code Mode catalog lists namespaces and pinned tools. Its fixes: MCP reconnect and sign-in, "declining a permission ends the turn cleanly", "a failed tool call stops its parallel siblings", "the shell tool honors `cwd` as `workdir`", "the patch tool keeps a trailing blank line", OpenAI-compatible providers without a `baseURL` error instead of sending keys elsewhere, and the automation scheduler survives storage failures.
- **Source:** https://api.github.com/repos/sst/opencode/releases — read 2026-12-05 (the API serves the repository under its current path, `anomalyco/opencode`).
- **Expected token effect against the base:** none that this watch can claim. The installed client is 2.3.0, and the brief forbids touching the router policy, the autonomy budget and the skill allow-lists, so no item above is a lever the office may pull today.
- **Risk:** the first two fixes name behaviour the office's own delegation rules depend on — a declined permission ends a turn cleanly, and a failed tool call stops its parallel siblings — and the office runs 2.3.0, where neither holds as it does now. The `cwd`/`workdir` fix is the same class of defect the office hit when a delegate's command ran in the wrong directory. An upgrade is therefore a behaviour change to read against the office's rules, not a version bump to take on trust.

### 3 — The installed client is 2.3.0, so the release gap widens without a token lever

- **Claim:** the office's OpenCode client is **2.3.0** while the newest release is **v2.4.5** — the same installed version the 2026-12-03 watch recorded, against a feed that has moved twice since. The upstream work since 2.3.0 is context and connectivity work: compaction-turn token counts, shell-output truncation, MCP resilience and Code Mode durability. The office runs none of it.
- **Source:** `/root/.local/share/opencode/log/opencode.log` and `/home/opencode/opencode/packages/*/package.json` — read 2026-12-05; newest release from the releases API — read 2026-12-05.
- **Expected token effect against the base:** none measurable today. The value of the gap is what it tells the office about an upgrade — that the measurement path (compaction-turn counts) is the part worth having — and what it would risk (the behaviour changes in finding 2).
- **Risk:** reading a version gap as a saving is a mistake: the office has no per-tool-output or per-compaction-turn measurement, so no figure in this document depends on the client's version.

### 4 — The day's spend sits entirely in the one role the office does not cap

- **Claim:** `orchestrator_lead` has spent **327,678** tokens — the whole of the office's base for the day — and the 4,000,000 per-role budget does not apply to it: `agency.js` holds `orchestrator_lead` in `UNLIMITED_TOKEN_ROLES`, so `server.js` excludes it from the exhaustion check, from the "do not delegate here" marking in the tick block and from the hot-role list in the briefing. Every other role shows no spend today.
- **Source:** figures from the tick server block (2026-12-05); the exemption from `agency.js` (`UNLIMITED_TOKEN_ROLES`), confirmed against the serving code.
- **Expected token effect against the base:** the shape of the day's spend is the finding: every token the office has spent today is in the one role its only token guard cannot reach, so at 1% of the daily cap the guard has nothing to act on.
- **Risk:** reading an uncapped role as a capped one would misreport the office's behaviour and could wrongly suggest that the lead's own turns are refused. The exemption is deliberate.

### 5 — The office's own check is red because the office is serving code its tree no longer holds

- **Claim:** the sweep's two red rows are `tools/service_drift_check.js:193-194` — "the running office knows what it is serving" (`state === 'clean' || state === 'moved'`) and "the running office is not serving older code than its tree" (`state !== 'stale'`). The verdict is **STALE**: the process booted at `d0d4dfd` while the tree is at `15918f0`, and `server.js` changed between them. The check is correct and must not be changed — the office is the defect. **Discharged:** the office's own restart fired after this tick closed and the office now serves its own tree (`f5755f4`); the same check, run after it, is green (33 passed, 0 failed).
- **Source:** the tick server block's `service_drift` and `office_checks_red` lines (2026-12-05); the two assertions read from `tools/service_drift_check.js` — read 2026-12-05.
- **Expected token effect against the base:** none directly. What it costs is what the office's own 2026-12-02 lesson records: the office served its pre-fix liveness code for 1 h 42 min, and stale serving code is what interrupts live delegations.
- **Risk:** treating the verdict as a note for a later tick is the failure mode the rule was written for. The office owns the restart, it is a tool (`tools/restart_service.js`), it runs between ticks, and the sweep's verdict stays red until the new process proves itself. That is exactly what happened here: the red row outlived the tick that read it and was cleared by the restart, not by a later tick noticing it — which is why the office owns the restart instead of leaving it to the reader.

## Checks

The office runs `sop_consistency` and its own check sweep on its own cadence, and reports both in the tick block; today's results are quoted from there, where the office publishes them:

- `sop_consistency`: **307 passed, 0 failed**.
- office check sweep: **46 checks, 1465 passed, 2 failed** (took 166s) — the red row was `service_drift_check.js` (31 passed, 2 failed), the two live-office assertions named in finding 5. The next sweep was still in flight when this tick closed ("sweeping (started just now; the verdict is not in yet)").

Re-run from the office root after the restart:

- `node tools/sop-consistency-check.js` → **307 passed, 0 failed**
- `node tools/service_drift_check.js` → **33 passed, 0 failed**, verdict `clean (serving f5755f4, tree f5755f4)`

The red row is gone: the office serves the code its tree holds, so the two assertions the finding named are green. The sweep that carries the verdict stays on the office's own cadence — the two runs above are this document's evidence, not a replacement for it.

## Action this tick

The drift verdict was STALE when this tick opened, and the office's own tool carried the restart: `tools/restart_service.js --execute` arms the office's kill switch through the office's own API, schedules the restart with `systemd-run` so it fires after the tick's turn ends, waits for the new process, and removes the switch only once the boot record (`state/service.json`) names the tree's commit.

The plan was already armed when this tick read the verdict; the timer elapsed after the tick closed, at 2026-12-05 11:24:20 CST, and the tool reported:

    restart complete — the office is serving the tree's code again
    verdict : clean (serving f5755f4, tree f5755f4)
    kill switch: armed before the restart, removed after the new process was proven

The boot record now names `f5755f40` (pid 243671, 2026-12-05T03:24:20.846Z), the kill switch is absent, the service is active, and the restart watcher unit is deactivated with its timer collected. The tree moved twice while the plan was pending — a parallel session committed `f5755f4` — and the tool accepts the plan's commit or the current head, so the office came back on the tree it actually holds. Nothing was pushed, and no file outside this document was written under the office root.

## Adopt now

Nothing — no configuration, skill, flag, budget or binary was changed by this watch, and no vendor item read today is adoptable without an owner decision on the caveman upgrade (finding 1) or a client upgrade (findings 2 and 3).

## Watch

The caveman `bin-v4.0.1` → `v5.1.0` gap and whether its 16.3% input-token reduction survives on OpenCode with MiniMax models (finding 1), and OpenCode v2.4.5's permission-decline and failed-sibling-call fixes read against the office's own delegation rules before any client upgrade (finding 2).

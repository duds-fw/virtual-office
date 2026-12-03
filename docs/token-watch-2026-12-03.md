# Token optimisation watch — 2026-12-03

**Result:** one thing is worth adopting — a candidate proposal to raise the installed caveman binaries from `bin-v4.0.1` to the current `v5.1.0` line, on the strength of its published 16.3% session-input-token reduction; the upgrade itself, its measurement and the owner decision are out of scope for this watch, and nothing else in what could be read today changes a token line.

**Status:** every finding below is a proposal only — no configuration, policy, code, board task or budget was changed by this watch, this file is the only file written, and both sources were read successfully (no source could not be read).

## Current state

All figures are the tick's server block for day 2026-12-03, quoted as given. The base for every percentage below is **8,871,185 tokens**.

| Figure | Value | Source |
| --- | --- | --- |
| Office spend today | 8,871,185 tokens of the 48,000,000 daily cap (19%) | tick server block |
| Per-role budget | 4,000,000 tokens — and it does not apply to `orchestrator_lead` | tick server block; `agency.js` `UNLIMITED_TOKEN_ROLES` |
| Per-role spend | orchestrator_lead 8,357,292; engineering 385,485; devops_sre 87,163; data_analyst 51,646 | tick server block |
| Lead role vs the per-role budget | 8,357,292 tokens; the office does not cap this role, so the 4,000,000 per-role budget does not apply to it | tick server block; `agency.js` `UNLIMITED_TOKEN_ROLES` |
| Lead role vs office spend | 8,357,292 = 94.2% of the 8,871,185 base | computed against the base |
| Other roles vs base | engineering 4.35%; devops_sre 0.98%; data_analyst 0.58% | computed against the base |
| Cap headroom | 39,128,815 tokens of the 48,000,000 cap remain (81.5% unused) | computed against the base |
| Token collections today | 631 attempted, 1 failed (day 2026-12-03) | tick server block |
| SOP consistency | 307 passed, 0 failed | tick server block |
| Office check sweep | 46 checks, 1458 passed, 0 failed (took 156s) | tick server block |
| Service drift | "moved, serving code unchanged (serving a11ade9, tree a11ade9; 1 other file(s) changed)" | tick server block |
| Board | 1 open task (this watch), 0 blocked, 0 escalations, 0 backlog waiting for capacity, review lane empty, 1 pending owner decision | tick server block |

Measurement note, offered as a fact and not as a proposal: the four per-role figures sum to 8,881,586, which is 10,401 tokens (0.12%) more than the office total of 8,871,185. Per-role and office-level counters are not reconciling exactly today; the figure used for every percentage in this document remains the office total, as briefed.

Installed versions, established today with file tools:

- **caveman: `bin-v4.0.1`** — every module in `/root/.caveman/modules.lock.json` records `"installed": "bin-v4.0.1"` (read 2026-12-03). The caveman MCP server the office runs is `/root/.caveman/bin/caveman-mcp`, per `/home/opencode/.config/opencode/opencode.jsonc`.
- **OpenCode: 2.3.0** — `/root/.local/share/opencode/log/opencode.log` records `message="cli starting" version=2.3.0` on 2026-12-03T00:00:51Z, and the source checkout `/home/opencode/opencode/package.json` carries `"version": "2.3.0"` (both read 2026-12-03). The version of the managed server process itself is not established by file tools today.

## Findings

### 1 — Caveman v5.1.0 publishes a 16.3% session-input-token reduction on a reproducible benchmark

- **Claim:** Caveman 5.1.0 (released 30 Nov 2026) cuts total session cost by 42.9% ($1.6615 → $0.9482), session input tokens by 16.3% (2,447,108 → 2,047,020, 95% CI 5.1%–26.6%) and provider cache-write tokens by 57.2% (497,432 → 212,966) across a 32-task wrapped Claude Code benchmark (`claude-sonnet-5-5`), passing 32/32 tasks with 0 cache busts and 0 recoveries across all 27 SWE tasks. The release also ships verified omission summaries and multi-language unit pooling, so agents answer without extra `caveman_retrieve` round trips.
- **Source:** https://github.com/JuliusBrussee/caveman/releases — read 2026-12-03 (release v5.1.0, commit `35c0b30`).
- **Expected token effect against the base:** the 16.3% input-token figure scales to roughly **1,445,973 tokens** if it transferred to this office's sessions. It is reported as a scaled proxy, not a forecast: the benchmark runs Claude Code with `claude-sonnet-5-5`, while this office runs OpenCode with MiniMax models, and the benchmark measures session input tokens whereas the 8,871,185 base is billed spend. The 42.9% is a dollar figure on a different price sheet and is deliberately not carried into any token figure here.
- **Risk:** harness and model do not match the office's, so the transfer is unproven; the 95% CI spans 5.1%–26.6%, i.e. the low end is a fifth of the point estimate.

### 2 — The installed caveman is three releases behind, and the v5 line changes default compression behaviour

- **Claim:** the office runs caveman `bin-v4.0.1` while the newest published release is `v5.1.0`. v5.0.0 makes `smart_max` the default in `compress` mode, adds cross-turn shingle delta compression and provider-aware TTL-aware epoch compaction, and enables the cache-safe stack (tool-schema shrink, canonical tool ordering, MCP tool deferral, split cache TTLs) by default; v5.1.0 adds verified omission summaries, multi-domain unit pooling for Go/Python/Rust/React/CSS/SQL/HCL/diffs/Markdown, per-session prefix-cache scoping, and a fail-open verbatim code fallback when `trim-2` declines to trim.
- **Source:** https://github.com/JuliusBrussee/caveman/releases — read 2026-12-03 (v5.1.0 and v5.0.0 notes); installed version from `/root/.caveman/modules.lock.json` — read 2026-12-03.
- **Expected token effect against the base:** same order as finding 1 and equally unproven — approximately 1.45M tokens at the published 16.3% on an 8,871,185 base — but only if the upgrade is adopted and the effect survives on OpenCode + MiniMax. No local caveman savings measurement appears in today's figures, so the office has no measured baseline for its own caveman spend.
- **Risk:** a two-major-version jump on a live proxy and MCP path; new defaults change what gets trimmed and what has to be retrieved; the fail-open verbatim fallback can raise payload size where trimming declines. This is an owner decision about an installed binary — not a configuration, policy, skill or budget change, and therefore not this watch's to make.

### 3 — v2.4.4 is the only OpenCode release after v2.4.3, and it changes nothing the office can adopt today

- **Claim:** the GitHub releases API returns v2.4.4 as its newest entry, published 2026-12-03T00:37:51Z (created 2026-12-02T23:40:40Z, commit target `dev`). Releases are returned newest-first, so v2.4.4 is the newest release and the only one after v2.4.3. Its headline items are `session.http.request` hooks that can answer model HTTP requests directly, pop-out settings with a swatch theme picker, and session deep links — no change to compaction thresholds, provider caching or subagent scoping.
- **Source:** https://api.github.com/repos/sst/opencode/releases — read 2026-12-03 (the API serves the repository under its current path, `anomalyco/opencode`; the `sst/opencode` path redirects).
- **Expected token effect against the base:** none that this watch can claim. The installed client is 2.3.0, and nothing in v2.4.4 is a lever the office is permitted to pull.
- **Risk:** low for adoption, non-zero for the installed-version gap itself (finding 4).

### 4 — v2.4.4 makes compaction-turn token counts accurate, which changes what the office's own counter means

- **Claim:** v2.4.4 "kept assistant message token counts accurate to context size across Anthropic fallback and compaction turns while preserving billed cost accuracy" (#67833, #67758).
- **Source:** https://api.github.com/repos/sst/opencode/releases — read 2026-12-03 (v2.4.4 body, bug fixes).
- **Expected token effect against the base:** no direct saving. The effect is on measurement: the 8,871,185 base is read off the token counter, so any miscounting across compaction turns is inside today's number and its direction is unknown. The office's own compaction config keeps 50,000 tokens with a 20,000 buffer (`/home/opencode/.config/opencode/opencode.jsonc`), so compaction turns are in play.
- **Risk:** the fix is absent from the installed 2.3.0 client; correcting the measurement path is outside this watch's remit, and today's figures should be read with this caveat rather than as settled.

### 5 — v2.4.4 changes shell-output truncation and renames a tool-result field

- **Claim:** v2.4.4 "kept both the start and end of long shell output when truncating, renamed the shell result field `outputPath` to `fullOutputPath`, and stopped deleting saved shell output when old commands are evicted" (#67159, #67421, #67666).
- **Source:** https://api.github.com/repos/sst/opencode/releases — read 2026-12-03 (v2.4.4 body, improvements).
- **Expected token effect against the base:** retaining the head *and* tail of a truncated shell result raises the tokens kept per truncated output relative to the older head-only behaviour. Today's figures contain no per-tool-output token measurement, so the size of this against the 8,871,185 base is unmeasured and is not estimated here.
- **Risk:** the `outputPath` → `fullOutputPath` rename is an interface change for anything reading that field; and because evicted saved output is no longer deleted, disk use grows over time. Both are reasons to read the office's tooling against a 2.4.4 upgrade before it is taken.

### 6 — The experimental surfaces in v2.4.4 are off by default and are out of scope for this watch

- **Claim:** v2.4.4 adds experimental `mcp_resilience` and Code Mode durability and multi-turn worker improvements behind feature flags (#62756, #67628, #67411), plus SHA-256 content deduplication on the experimental Blob API (#67016, #67662). Feature flags are off in release builds by default and experimental endpoints carry no compatibility guarantee.
- **Source:** https://api.github.com/repos/sst/opencode/releases — read 2026-12-03 (v2.4.4 body, improvements).
- **Expected token effect against the base:** none unless enabled, and the brief forbids touching the router policy, the autonomy budget, the skill allow-lists and any skill, so enabling a flag is not available to this watch.
- **Risk:** enabling a flag changes the behaviour of the office's own running service, and experimental surfaces may change without notice or migration help.

### 7 — Candidate finding: 94.2% of the day's spend sits in the one role the office does not cap

- **Claim:** orchestrator_lead has spent 8,357,292 tokens — 94.2% of the office's whole 8,871,185 base — with the day still running. The per-role budget of 4,000,000 does **not** apply to this role: `agency.js` holds `orchestrator_lead` in `UNLIMITED_TOKEN_ROLES`, so `server.js` excludes it from the exhaustion check, from the "do not delegate here" marking in the tick block, and from the hot-role list in the briefing. This is therefore not a breach of a cap — it is the shape of the day's spend, and the office's only token guard cannot reach the role that spends the most.
- **Source:** figures from the tick server block (2026-12-03); the exemption from `agency.js` (`UNLIMITED_TOKEN_ROLES`), confirmed against the serving code. The rule the tick quotes — "Every role that exceeds its budget is refused further work until the next local day" (`AGENTS.md`, Token discipline) — binds the roles the per-role budget covers, so it says nothing about this one. The consequence is left to the owner: the day's spend is concentrated where the guard does not reach, and no office rule acts on it.
- **Expected token effect against the base:** the shape of the day's spend is the finding: 94.2% of the base sits in one role, while the other three roles together account for 5.91% (524,294 tokens). Any per-role refusal therefore addresses most of the base, not a minor part of it.
- **Risk:** reading an uncapped role as a capped one would misreport the office's behaviour and could wrongly suggest that the lead's own turns are refused. The exemption is deliberate: the lead was once billed to a phantom role and looked like a specialist that had blown its cap, and the office stopped delegating (`server.js`, `roleKeyForSession`).

**Adopt now:** nothing — no configuration, skill, flag, budget or binary was changed by this watch, and no vendor item read today is adoptable without an owner decision on the caveman upgrade (finding 2) or a client upgrade (findings 4 and 5).

**Watch:** the caveman `bin-v4.0.1` → `v5.1.0` gap and whether its 16.3% input-token reduction survives on OpenCode with MiniMax models (finding 1 and 2), and the OpenCode `outputPath` → `fullOutputPath` rename plus retained shell-output tails against the office's own tooling before any client upgrade (finding 5).

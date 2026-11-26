# Token Optimisation Watch — 2026-11-26

**Office**: Virtual Stockbroker Company · **Role**: it_infrastructure · **Scope**: docs-only, file tools only. No config, skill, budget, router policy or agent was changed.

## Research availability
`webfetch` works: `https://opencode.ai/changelog` fetched today — frontier now **v2.4.1 (2026-11-23)**, up from v2.3.2 (2026-11-18) at the last business-reports watch (11-22). `websearch` not attempted (unavailable, HTTP 402). rtk/caveman: no public release notes reachable; local evidence only. Provider pricing/quota/rate-limits (MiniMax coding-plan) not independently verified this run.

## Verdict
New token-relevant fixes shipped in OpenCode v2.4.0/v2.4.1. Each is a proposal only; none applied. All require upgrading OpenCode from the pinned v2.1.3 to v2.4.1 — an orchestrator-only decision.

## Findings (proposals, not changes)

**1. Compaction no longer over-retains recent history.**
- *Claim*: Fixed compaction retaining more recent history than `keep.tokens`, including when a single newest message already exceeds the allowance.
- *Source*: `https://opencode.ai/changelog` v2.4.1 (2026-11-23), PR #65768.
- *Expected token effect*: post-compaction context lands closer to the configured `keep.tokens` (50000); fewer over-retained tokens per compaction.
- *Risk*: requires upgrade v2.1.3→v2.4.1; compaction boundary behaviour changes; re-verify `keep.tokens` after upgrade.

**2. Extra cache cost in long goal sessions after compaction fixed.**
- *Claim*: Fixed occasional extra cache cost in long goal sessions after a compaction.
- *Source*: changelog v2.4.1, PR #65788.
- *Expected token effect*: avoids the extra cache cost in goal sessions (office relies on goal sessions).
- *Risk*: upgrade required; effect is occasional-case; measure before/after to confirm.

**3. GPT WebSocket transport no longer resends the whole conversation after freeform tool calls.**
- *Claim*: Fixed GPT models over OpenAI's WebSocket transport resending the whole conversation after a freeform tool call such as `execute` or `patch`.
- *Source*: changelog v2.4.0 (2026-11-23), PR #64706.
- *Expected token effect*: large reduction in input tokens per turn after `execute`/`patch` on GPT-over-WebSocket; only applies to GPT models on that transport.
- *Risk*: office primary provider is MiniMax coding-plan, so effect is limited unless GPT models are used; upgrade required.

**4. Fewer reads for large-file tail/far reads.**
- *Claim*: Reading far into a large file, or reading its tail, takes far fewer reads.
- *Source*: changelog v2.4.0, PR #65611.
- *Expected token effect*: fewer tool round-trips; modest.
- *Risk*: upgrade required.

**5. Config reloads only when a feeding file changes.**
- *Claim*: Config now reloads only when a file that feeds it changes, not on every write under `.opencode` such as editing a skill.
- *Source*: changelog v2.4.0, PR #62158.
- *Expected token effect*: avoids reload overhead; indirect.
- *Risk*: upgrade required.

## Watch
- Upgrade decision (v2.1.3 → v2.4.1) is orchestrator-only. If approved, pin `compaction.background: false` unless measured (carried from 11-19/11-20/11-21/11-22).
- No price/quota/rate-limit change found in reachable sources; MiniMax coding-plan terms not re-verified.
- rtk/caveman: no new release notes reachable; standing proposals (duplicate-instructions block, background-compaction pin) carried.

## Evidence
Fetched `https://opencode.ai/changelog` today (newest entry v2.4.1, 2026-11-23). Read `/home/stocks/virtual-office/docs/business-reports/token-watch-2026-11-22.md`. Read `/root/.config/opencode/opencode.jsonc` compaction section (`keep.tokens` 50000). No file other than this report was touched; no config, allow-list, budget, router or skill changed; no follow-up tasks created.

/home/stocks/virtual-office/docs/business-reports/token-watch-2026-11-26.md
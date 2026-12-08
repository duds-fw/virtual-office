# Token Optimisation Watch — 2026-12-08

**Task:** daily watch `token-watch:2026-12-08` (Operations / it_infrastructure)
**Scope:** OpenCode release-note items that affect token spend, assessed as proposals only (no change made).

## Findings

### 1. GPT-6.2 prompt caching fix (OpenCode v2.3.2, 2026-11-18) — unchanged from 2026-12-07 watch
- Claim: GPT-6.2 did not cache the system prompt sent in the Responses `instructions` field, so every step re-billed it as uncached input. OpenCode now sends it as a leading developer message on every Responses route (OpenAI API key / ChatGPT sign-in, GitHub Copilot, Zen, Azure, OpenRouter), so it caches from the 2nd step. Compaction via `/responses/compact` reads the same cached prefix.
- Source: https://opencode.ai/changelog (v2.3.2); https://github.com/anomalyco/opencode/releases; https://agentupstart.com/playbooks/opencode-232-gpt62-prompt-caching/
- Expected token effect: large for long multi-step GPT-6.2 runs (prompt billed once, not per step); near-zero for single-step questions. Measured example: GitHub Copilot `gpt-6.2-sol` uncached input per step dropped from ~14,000 tokens to 3.
- Risk: none if already on >=2.3.2; applies only to GPT-6.2 Responses routes.

### 2. Background compaction on by default (OpenCode v2.3.1, 2026-11-17) — unchanged from 2026-12-07 watch
- Claim: `compaction.background: true` writes the summary ahead of time so automatic compaction does not pause the next prompt. Prompt-cache warming pings derive from model `cache.ttl` by default (`interval: "auto"`).
- Source: https://opencode.ai/changelog/v2.3.1; https://opencode.ai/docs/compaction
- Expected token effect: indirect (latency/avoided rework); unused summaries still cost tokens; warming pings add small keepalive cost but prevent a full prompt re-cache.
- Risk: unused background summaries waste tokens; warming pings add small cost.

### 3. Background subagents by default (OpenCode v2.3.0, 2026-11-13) — unchanged from 2026-12-07 watch
- Claim: subagents return immediately, continue in background, and report back when idle; multiple subagents run concurrently.
- Source: https://opencode.ai/changelog/v2.3.0
- Expected token effect: no direct token reduction; can reduce wall time but may increase total tokens if over-delegated.
- Risk: over-delegation/fan-out inflates spend (relevant to our max-3-subagent rule).

### 4. Percentage compaction buffer (OpenCode v2.2.5, 2026-10-30) — unchanged from 2026-12-07 watch
- Claim: `compaction.buffer: "20%"` fits models with small or large windows.
- Source: OpenCode changelog/docs (v2.2.5).
- Expected token effect: tuning the buffer can avoid too-late compaction (costly retries/overflow) or too-early compaction (context loss, re-reads).
- Risk: mis-sized buffer.

### 5. rtk / caveman — unchanged from 2026-12-07 watch
- Claim: no new release evidence gathered this tick beyond what the office already uses; no superiority change to claim.
- Source: n/a (no external lookup performed this tick).
- Expected token effect: none new.
- Risk: none.

No new external evidence was gathered this tick beyond the 2026-12-07 watch; no new confirmed release-note items to assess.

## Recommendation (proposal only — no change made)

- No new adoption-worthy item appeared this tick. Confirm OpenCode >=2.3.2 only if GPT-6.2 Responses-route sessions occur (carried over); otherwise no action. Do not change `opencode.jsonc`, agent skill allow-lists, autonomy budget, router policy, or any skill from this watch.
- Keep `compaction.background` and cache-warming defaults as-is unless unused-summary waste is observed; review `compaction.buffer` only if overflow/re-read symptoms appear.
- Reaffirm the max-3-subagent rule given background fan-out risk.
- No new follow-up tasks created.

## Verdict

Nothing worth adopting appeared this tick; no immediate change required. Carried-over items remain proposals only and are unchanged from the 2026-12-07 watch.

No follow-up tasks created. No config/skill/policy changes made.

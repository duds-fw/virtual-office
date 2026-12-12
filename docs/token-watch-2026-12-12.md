# Token optimisation watch — 2026-12-12

Task: `task_jw6wzr` (Operations / ITI). Scope: new ways for the office to do the same work for fewer tokens. No config, router, budget, skill, or opencode.jsonc changes made.

## Findings (proposals only)

1. **GPT-6.2 prompt caching fix (OpenCode v2.3.2, 2026-11-18)**
   - Claim: GPT-6.2 models re-billed the system prompt as uncached input on every step when sent in the Responses `instructions` field; OpenCode now sends it as a leading developer message on Responses routes (OpenAI API key/ChatGPT sign-in, Copilot, Zen, Azure, OpenRouter), so it caches from step 2. Reported drop: ~14,000 uncached tokens/step → 3 on Copilot `gpt-6.2-sol`.
   - Source: https://github.com/anomalyco/opencode/releases/tag/v2.3.2 ; https://opencode.ai/changelog (v2.3.2).
   - Expected token effect: Large (only if the office runs GPT-6.2-family models on a Responses route). Zero effect on non-GPT-6.2 models or non-Responses routes.
   - Risk: None to adopt (it's an OpenCode core fix; benefit comes from running a version >= v2.3.2). Risk is misattribution if we assume it helps our current free model.

2. **Percentage compaction buffer (OpenCode v2.2.5, 2026-10-30)**
   - Claim: `compaction.buffer` accepts a percentage of the model context window (e.g. `"20%"`) so one setting fits small and large windows; token counts still work. Also context-window compaction/cap fixes in v2.2.5/v2.4.2.
   - Source: https://github.com/anomalyco/opencode/releases/tag/v2.2.5 ; https://dev.opencode.ai/docs/compaction
   - Expected token effect: Small–medium. Prevents overfilled-context retries/failed turns (wasted tokens) and makes compaction predictable across models.
   - Risk: Low, but it is a config change (`opencode.jsonc`) — proposal only per rules. Needs per-model validation.

3. **Automatic media/payload recovery + compaction accuracy (v2.4.6 / v2.4.4, 2026-12)**
   - Claim: v2.4.6 auto-trims older inline media and falls back to compaction on media-count/payload-too-large rejections; v2.4.4 keeps assistant message token counts accurate to context size across Anthropic fallback/compaction turns (preserving billed cost accuracy).
   - Source: https://github.com/anomalyco/opencode/releases/tag/v2.4.6 ; https://github.com/anomalyco/opencode/releases/tag/v2.4.4
   - Expected token effect: Small/indirect. Fewer wasted retries on oversized payloads; more accurate compaction decisions.
   - Risk: None to adopt (core fixes in >= those versions). Verify our running OpenCode version includes them.

4. **MCP reconnect keeps tools available (v2.4.5, 2026-12-05)**
   - Claim: When an MCP server drops, its tools stay available and reconnect on next call; new sessions start with each server's saved tool list instead of waiting for connect. Also retries in-flight MCP tool calls aborted during session-expiry reconnect.
   - Source: https://github.com/anomalyco/opencode/releases/tag/v2.4.5
   - Expected token effect: Small/indirect. Avoids failed-tool retries and wasted context from reconnect churn; reduces session-start overhead.
   - Risk: Low; core behavior change. Worth confirming against our MCP-heavy workflow (caveman/rtk/graphify).

## Net recommendation
- No change to apply now (rules prohibit touching config/router/budget/skills). 
- Confirm the office's OpenCode version >= v2.4.6 to inherit fixes #1-#4 where applicable.
- If/when config changes are allowed: evaluate `compaction.buffer: "20%"` as a single low-risk setting (proposal, needs owner/PO decision).

Nothing else worth adopting appeared in this scan.

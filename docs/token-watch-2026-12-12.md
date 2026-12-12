# Token optimisation watch — 2026-12-12

Daily check for same-work-for-fewer-tokens opportunities. Proposal log only — no config, policy, skill, router or budget changed. No shell run.

## Areas checked

### 1. OpenCode context features (caching, compaction, truncation, subagent scoping)
- **Claim:** OpenCode V2 compaction is already cache-friendly and on by default: background summary generation, `keep.tokens` (default 15000), `buffer` (default 15%), native compaction for OpenAI Responses models, and automatic retry on "too long". Tool output is shortened and attachments replaced during compaction. No new feature observed that the office is not already positioned to use.
- **Source:** opencode.ai/docs/compaction (fetched 2026-12-12).
- **Expected token effect:** none new; status quo already captures the benefit.
- **Risk:** compaction is lossy; raising `keep.tokens` preserves detail but leaves less room. Adopting native compaction would need config change (out of scope).

### 2. Routing / batching / prompt-caching techniques
- **Claim:** Prompt caching still prices cached input ~10% of normal (90% off) on major providers, but cache-write premiums and low prefix reuse can raise cost; break-even depends on reuse. The office's active model is `opencode-go/iceman-contributor-free` (free), so caching savings are near-zero today and only matter on paid routes.
- **Source:** ngrok "Prompt caching: 10x cheaper LLM tokens" (secondary; verify against provider pages before any routing decision).
- **Expected token effect:** near-zero (free tier).
- **Risk:** cache-write premiums; any routing change is a strategic decision, not an execution tweak.

### 3. Compression/summarisation tooling vs rtk/caveman
- **Claim:** Two contenders could beat the stack on long sessions: **Headroom** (Apache-2.0, local, reversible, keeps cached prefix byte-identical; 13.8% of bill removed in one live replay) and **condense** (hosted, compresses re-read history; 37.3% of bill on a full session, 72% on a 938-turn session). **rtk** is not free savings: in one Terminal-Bench run it raised cost per pass ($25.46 → $29.33) and lowered solve rate (81.5% → 75%). **Caveman** voice measured only 3% shorter than asking for concise answers.
- **Source:** condense.chat "Best token compression tools in 2026" (facts checked 21 Nov 2026: rtk v1.2.1, Headroom v0.44.0, Caveman v4.1.0).
- **Expected token effect:** potentially +13–72% on long sessions only; unmeasured on this office's workload.
- **Risk:** hosted proxy trust/privacy (condense), added tooling complexity, cache breakage if two tools rewrite the same history; rtk can hurt solve rate. Add one at a time and measure cost per solved task.

### 4. Provider pricing / quota / rate limits (free-first routing)
- **Claim:** `iceman-contributor-free` remains free but limited-time, with prompts/completions used to improve the model; free models carry a daily request cap (100–200/day observed). No pricing/quota change observed that affects free-first routing today.
- **Source:** opencode.ai/console/go, julien.cloud/opencode-go-models, models.litellm.ai (checked Dec 2026).
- **Expected token effect:** none.
- **Risk:** free tier can be withdrawn or its lineup changed; prompts are used for training (privacy). Monitor availability.

### 5. Release notes for depended tools
- **Claim:** No verified new release of rtk/caveman/headroom/graphify/opencode-go beyond the versions already in use (rtk 1.2.1, caveman 4.1.0, headroom 0.44.0 as of 21 Nov 2026) observed today.
- **Source:** condense.chat comparison page (21 Nov 2026); no external lookup beyond that.
- **Expected token effect:** none.
- **Risk:** unverified; findings are "no verified change", not proof of no upstream change.

## Finding

Nothing worth adopting today. Proposals only: (a) measure Headroom or condense on a long session before considering either; (b) re-check rtk's effect on solve rate given the Terminal-Bench regression; (c) monitor free-model availability and privacy terms.

## Limits

No shell commands. No config, policy, skill, router or budget changed. No follow-up tasks created. No secrets. Findings are proposals, not changes.
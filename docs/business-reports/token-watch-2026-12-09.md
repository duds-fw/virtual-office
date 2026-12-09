# Token optimisation watch — 2026-12-09

**Office**: Virtual Stockbroker Company · **Role**: it_infrastructure · **Mode**: docs-only, file tools + web. No config, skill, autonomy budget, router policy, allow-list or agent touched; no follow-up task.

## Claim

One new token-relevant lever appeared since the 2026-12-08 watch: OpenCode v2.5.0 (released 2026-12-09) starts forks and reverts from the instruction state at their boundary so a revert keeps its prompt cache (#69000). A second minor item: the `execute` description was shortened to fit under 2048 characters (#69169), trimming per-request overhead. Also new on the free-route side: LiteLLM now lists "Longcat 2.5 Preview Free" (free, 1M context) alongside the already-carried "Beam Free"/Beam Contributor. No pricing change; carried proposals (background compaction unpinned, version gap v2.3.0→v2.5.0) remain open.

## Source

opencode.ai/changelog/v2.5.0 (2026-12-09); opencode.ai/console/go (fetched 2026-12-09); models.litellm.ai/providers/opencode_go (updated 2026-12-09); /home/opencode/opencode/CHANGELOG.md (local ceiling still v2.3.0).

## Expected token effect

Prompt-cache preservation on revert avoids re-billing the cached system prompt when a session is reverted — magnitude unmeasured, no meter in office. Shorter `execute` description trims a small per-request constant. Longcat 2.5 Preview Free is a potential free-first routing addition for non-critical ticks (same lever as Beam Contributor). No change proposed this tick.

## Risk

Low for the prompt-cache item (automatic, no config). Medium for free-route additions (limited regions/time, no SLA, may vanish). Nothing adopted; no regression surface introduced.

No follow-up tasks created. No configuration, skill, router policy, or budget touched.

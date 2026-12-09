# Token optimisation watch — 2026-12-08

**Office**: Virtual Stockbroker Company · **Role**: it_infrastructure · **Mode**: docs-only, file tools + web. No config, skill, autonomy budget, router policy, allow-list or agent touched; no follow-up task.

## Claim

No new adoptable token-saving technique appeared today: upstream advanced the carried version gap from v2.4.5 to v2.4.6 (2026-12-08; v2.5.0 landed 2026-12-09), which folds in the already-proposed token fixes (keep.tokens enforcement, ~700 tokens/request Code Mode defs, 50 KB grep cap, compaction-count accuracy, prompt-cache preservation on revert, shorter `execute` description) but adds no new lever. The free-route pool is unchanged in kind — Beam Contributor (new) plus Iceman Contributor Free and SubQ Savant 1.4 Free all carry ∞ allowance, limited regions/time, the same lever already carried. Background compaction still unpinned (no `background` key). Compression tooling (caveman bin-v4.0.1, rtk) and provider pricing unchanged.

## Source

opencode.ai/changelog (v2.4.6, 2026-12-08; v2.5.0, 2026-12-09); opencode.ai/console/go (fetched 2026-12-09); models.litellm.ai/providers/opencode_go (prices unchanged). Local ceiling still v2.3.0 per /home/opencode/opencode/CHANGELOG.md.

## Expected token effect

none beyond the carried proposals — no change proposed this tick.

## Risk

none — nothing adopted, so no regression surface introduced.

No follow-up tasks created. No configuration, skill, router policy, or budget touched.
# Token optimisation watch — 2026-12-10

**Office**: Virtual Stockbroker Company · **Role**: it_infrastructure · **Mode**: docs-only, file tools + web. No config, skill, autonomy budget, router policy, allow-list or agent touched; no follow-up task.

## Claim

No new adoptable token-saving technique appeared today. Upstream's latest release is still OpenCode v2.5.1 (2026-12-09); no v2.5.2 or newer landed on 2026-12-10, so the carried version gap (local v2.4.5 vs. v2.5.1) and its already-proposed levers (prompt-cache preservation on revert, shorter `execute` description, Code Mode definitions ~700 tokens/request, 50 KB grep cap, compaction fixes) are unchanged. The free-route pool is unchanged in kind: Beam Contributor, Iceman Contributor Free and SubQ Savant 1.4 Free all still carry ∞ allowance on limited regions/time, and Longcat 2.5 Preview Free remains the carried LiteLLM free route — no new free model appeared. The only new console note is a limited-time Step 5 allowance increase, which is capacity headroom, not a per-task token reduction. Background compaction remains unpinned (no `background` key); caveman (bin-v4.0.1) and rtk (1.0.1) unchanged; provider pricing/quota unchanged.

## Source

opencode.ai/changelog (latest v2.5.1, 2026-12-09) and RSS feed (no 2026-12-10 item); opencode.ai/console/go (fetched 2026-12-10); models.litellm.ai/providers/opencode_go (data as of 2026-12-09, unchanged); /home/opencode/opencode/CHANGELOG.md (local ceiling still v2.3.0); caveman doctor (opencode v2.4.5).

## Expected token effect

None beyond the carried proposals — no change proposed this tick. Expected additional token saving from this watch: zero tokens.

## Risk

Low. Nothing adopted, so no regression surface introduced. Carried proposals (free-route additions, background compaction unpinned, version gap v2.3.0→v2.5.1) remain open and unverified; any future adoption must demonstrate measured savings on the same payload and pass the office's normal checks.

No follow-up tasks created. No configuration, skill, router policy, or budget touched.
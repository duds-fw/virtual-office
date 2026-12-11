# Token optimisation watch — 2026-12-11

**Office**: Virtual Stockbroker Company · **Role**: it_infrastructure · **Mode**: docs-only. No config, skill, budget, router policy, allow-list or agent touched; no follow-up task.

## Claim

No new adoptable token-saving technique appeared on 2026-12-11. Upstream's last noted release stays OpenCode v2.5.1 (2026-12-09); no v2.5.2+ is evidenced locally, so the carried version gap (live v2.4.5 vs. v2.5.1) and its levers (prompt-cache preservation on revert, shorter `execute` description, Code Mode defs ~700 tokens/request, 50 KB grep cap, compaction fixes) are unchanged. Free-route pool unchanged (Beam Contributor, Iceman Contributor Free, SubQ Savant 1.4 Free at ∞ on limited regions/time; Longcat 2.5 Preview Free on LiteLLM). Background compaction still unpinned (no `background` key); caveman (bin-v4.0.1) and rtk (1.0.1) unchanged; provider pricing/quota unchanged. No change proposed.

## Source

Local evidence: `/home/opencode/opencode/CHANGELOG.md` (ceiling v2.3.0), `/root/.caveman/modules.lock.json` (bin-v4.0.1, all modules asked==installed), `/root/.config/opencode/opencode.jsonc` compaction block (no `background`), and the 2026-12-10 watch (upstream v2.5.1). No web fetch this tick.

## Expected token effect

None beyond carried proposals — no change proposed. Expected additional saving from this watch: zero tokens.

## Risk

Low. Nothing adopted, so no regression surface. Carried proposals remain open and unverified; any future adoption must show measured savings on the same payload and pass normal checks.

No follow-up tasks created. No configuration, skill, router policy, or budget touched.
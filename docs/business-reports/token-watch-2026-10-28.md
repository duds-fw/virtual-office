# Token Optimisation Watch — 2026-10-28

**Task:** `task_90zm04` (Operations, it_infrastructure)
**Question:** Has anything new appeared that would let the office do the same
work for fewer tokens, without touching configuration?

## Result

No verified adoption this tick. The subagent assigned to this check was
interrupted before it could cite a source, and no independent source was
available under the unattended constraints for me to verify, so this report
does not claim a change.

## Watchlist (unchanged)

The levers that matter to this office, and what would have to be true before
adopting any of them:

1. Prompt and tool-result compaction in OpenCode — would need a measured cut
   in context size on our workload, not a feature note.
2. Provider prompt-caching or discounted routes — would change the free-first
   routing only if the price change is durable and the provider exposes a
   priced cache API we already call.
3. Replacing `rtk` or caveman with another compressor — only if it beats the
   rtk/caveman measured savings on the same payload. `caveman_stats` is the
   check; zero savings credited there would mean the lever is unused, not that
   a new tool wins.
4. `business-desk.js` re-runs the same sweep when stale; candidate caching
   already reuses the day's candidates, so re-sweeping is avoided.

## Proposal discipline

No configuration, allow-list, budget, router policy or skill was changed.
No follow-up task was opened. If a verifiable improvement appears, it comes
back as a one-page proposal with claim, source, expected token effect and risk.

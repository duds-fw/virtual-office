# Token optimisation watch — 2026-11-14

## OpenCode v2.3.0: background subagents + quieter transcripts (released 2026-11-13)
**Claim:** Subagents now return immediately and run in the background; the TUI collapses each run of tool calls/thoughts into one activity row, reducing transcript bulk in the parent session.
**Source:** https://opencode.ai/changelog/v2.3.0
**Expected token effect:** Smaller parent-session context per delegated task; fewer tool-output dumps re-sent to the model in orchestrator sessions that fan out subagents.
**Risk:** Requires an OpenCode upgrade — never restart OpenCode mid-session per standing rule; only adopt at a safe restart window. Background mode may delay error visibility.

## Percentage compaction buffer (v2.2.5)
**Claim:** `"compaction": { "buffer": "20%" }` in `opencode.json` keeps a fixed share of each model's window free, so one setting fits both small- and large-window models instead of per-model token counts.
**Source:** https://opencode.ai/changelog/v2.2.5
**Expected token effect:** Earlier, more predictable compaction on large-window models; avoids overflow-retry cycles that re-send oversized contexts (retries cost full input price).
**Risk:** Compacting earlier loses verbatim detail sooner on long tasks; needs a value tuned to the office's typical session lengths.

## Caveman savings are ~8.5%, not the advertised 65% (independent measurement)
**Claim:** JetBrains measured Caveman-style forced terse output at −8.5% output tokens across 82 clean pairs (a k=1 first run falsely showed −30%). A related HN thread disputes RTK's self-reported savings against cost benchmarks.
**Source:** https://blog.jetbrains.com/ai/2026/07/speak-to-ai-agents-like-cavemen-tosave-tokens/
**Expected token effect:** None new — current rtk+caveman practice stays. But office reports should quote measured savings (caveman_stats, /api/agency/savings), not vendor-advertised percentages.
**Risk:** Overstated savings inflate owner-facing reports; a tool whose savings vanish under measurement may still carry integration cost.

Verdict: adopt — see finding(s) above.

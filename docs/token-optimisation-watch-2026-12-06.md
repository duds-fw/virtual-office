# Token Optimisation Watch — 2026-12-06
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

Task: `task_39jj96` (Sprint 1 — Agency Foundation, IT & Infrastructure, Ops)
Date: 2026-12-06

## Scope checked
- OpenCode features that cut context (caching, compaction, tool-result truncation, subagent scoping)
- Routing/batching/prompt-caching techniques
- Compression/summarisation options (caveman/rtk/graphify usage)

## Findings (one page)

1. **Claim:** No new adoptable token-saving platform change identified today; existing controls remain the best available lever.
   - **Source:** Office tick payload + local repo state (`graphify-out/graph.json` present; AGENTS rules require rtk/caveman/graphify-first; subagent cap=3 enforced in tick instructions).
   - **Expected token effect:** Neutral today (no change). Avoids regression from unvetted changes.
   - **Risk:** Low. Missed external improvement if not rechecked.

2. **Claim:** Subagent scoping/cap discipline is the highest-impact control in current ticks.
   - **Source:** Tick instructions (max 3 subagent calls; exact files + expected output size; no shell for subagents).
   - **Expected token effect:** High savings vs unconstrained fan-out (bounds delegation/context growth).
   - **Risk:** Low; may slow throughput when many tasks are ready.

3. **Claim:** Graphify-first reads reduce repeated file scanning.
   - **Source:** `graphify-out/graph.json` present; AGENTS rule to `graphify update .` before reading.
   - **Expected token effect:** Moderate savings on repeated code/doc lookups.
   - **Risk:** Low if graph is stale; mitigate with `graphify update .` (no API key).

4. **Claim:** Caveman/rtk compression is required but usage is not visible in tick payload.
   - **Source:** Tick payload shows token totals but no caveman ratio/stats field.
   - **Expected token effect:** Unknown-to-moderate; depends on actual compression on bulky outputs.
   - **Risk:** Medium (missed savings) — measurement gap, not a behavior change.

## Recommendation
No change proposal this watch. Keep max-3 subagent cap, graphify-first, rtk, and caveman-for-bulky-output rules. Next watch: surface caveman ratios in tick/reporting (proposal only, no config change).

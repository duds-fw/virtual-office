# Token optimisation watch — 2026-12-07

Result: no verified adoptable change identified in this tick; rtk + caveman remain
the baseline optimisation layer. No external release-note fetch was performed, so
absence of new changes is not claimed — only that none were verified today.

1. rtk remains the primary measured lever (project scope, today 2026-12-07): 13 commands saved 6,288 tokens (79% reduction). All-time: 17,007 commands, 2.50M tokens saved (40.2%).

- Source: /api/agency/savings (rtk, project scope /home/opencode/virtual-office).
- Measured effect (today): 13 commands, 6,288 tokens saved, 79% reduction.
- All-time: rtk grep 8,041 cmds / 6.2M saved / 67.6%; rtk read 1,138 cmds / 4.9M saved / 82.3%.
- Interpretation: read/grep-heavy command patterns continue to drive measured savings.
- Risk: magnitude depends on command patterns staying read/grep heavy.

2. Caveman is unmeasured today (0 records, 0 tokens saved); do not attribute savings to it. All-time: 15 records, 2,380 tokens saved (terminal only, ~5.4%). Complementary to rtk, not a replacement.

- Source: /api/agency/savings (caveman, current office snapshot).
- Measured effect (today): 0 records, 0 tokens saved.
- All-time: 15 records, 2,380 tokens saved (terminal).
- Interpretation: caveman remains complementary and unmeasured in this run; RTK savings are measured.
- Risk: none; complementary layer unchanged.

3. No provider, route, or budget change is justified. Board budget spent today: 42,820 tokens (orchestrator only, uncapped) of 48,000,000 total (0%). 780 token collections attempted, 0 failed. MiniMax stays direct (caveman proxy owns openai/anthropic/opencode-go only).

- Source: /api/agency/metrics + /api/agency/savings + tick state (2026-12-07).
- Measured effect: no adoptable change.
- MiniMax: stays direct; no routing change (proxy route ownership unchanged).
- Budget/collections: 42,820 spent today, 780 collections / 0 failed — usage observation, not a config change.
- Risk: none; no configuration changed.

4. External watch (OpenCode context features, routing/batching/prompt-caching, compression tooling beyond rtk/caveman, provider pricing/quota/rate-limits, model/tool release notes): not verified in this tick (no external fetch performed). Proposal: none. Expected token effect: unknown. Risk: low — deferring verification costs nothing; re-check next watch.

Rules followed:
- Proposal-finding only; no configuration changed.
- No follow-up tasks created.
- No opencode.jsonc, skill allow-lists, autonomy budget, router policy, or skill touched.
- No provider calls, pricing, quota, or budget changes made.
- rtk + caveman remain the baseline for token optimisation.

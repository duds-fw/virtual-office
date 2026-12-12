<!-- office:board-history-record -->
# Token optimisation watch — 2026-11-13

task `task_axucv2` · watch `token-watch:2026-11-13` · owner `iti` (`it_infrastructure`)

**Result (one line):** nothing worth adopting appeared — no new OpenCode release past v2.2.7, no new rtk stable, no new caveman release, MiniMax plan card unchanged.

## Finding 1 — OpenCode still at v2.2.7 (the standing item is unchanged)

- **Claim:** Newest changelog entry is still v2.2.7 (2026-11-10). It carries the token-relevant work we already queued: prompt-cache warming timed from `cache.ttl` with `interval: "auto"`, MCP tool-list deltas instead of a full catalog per turn, and cache-warming fixes.
- **Source:** https://opencode.ai/changelog — seen 2026-11-13.
- **Expected token effect:** 0 today (no new release). The queued v2.2.7 upgrade/context decision is still the standing item and is still unmeasured.
- **Risk:** none from waiting; the saving stays unrealised until the upgrade is evaluated.

## Findings 2–4 — no change in the tooling we depend on

- **Claim:** rtk latest stable is v1.2.0 (2026-11-08); everything newer is pre-release only (`dev-1.2.1-rc.631`…`rc.637`, 11–12 Nov — a dotnet test-project count fix, a tracking `history_days` fix, dependency bumps, docs). caveman latest is 4.1.0 (2026-11-08), maintenance only. The MiniMax token plan (M Plan Go/Explore/Build, M3.1 Flash, 5-hour + weekly limits) shows no price, quota or rate-limit change.
- **Source:** https://github.com/rtk-ai/rtk/releases · https://github.com/JuliusBrussee/caveman/releases · https://platform.minimax.io/docs/token-plan/intro — all seen 2026-11-13.
- **Expected token effect:** 0.
- **Risk:** none; pre-release bodies describe fixes, not new behaviour.

## No action taken

Proposals only. No config, skill, allow-list, autonomy budget, router policy or provider setting was touched, and no follow-up task was created.

## Verdict

Quiet window: nothing new to adopt. The single open item remains the v2.2.7 upgrade/context decision, which needs a measurement before it is either taken or closed.

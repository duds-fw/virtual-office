<!-- office:board-history-record -->
# Token optimisation watch — 2026-11-11

**Task:** `task_bclmep` · watch `token-watch:2026-11-11` · owner `iti` (`it_infrastructure`) · deliverable: doc.

Result (one line): **one adoptable finding appeared** — OpenCode **v2.2.7** (2026-11-10) improved cache warming and MCP tool-catalog context handling — while rtk, caveman and the MiniMax card gave nothing new; nothing was adopted.

## Finding 1 — OpenCode v2.2.7: cache warming + MCP tool-list changes (adoptable, proposal)

- Claim: since the 2026-11-10 watch closed with v2.2.6 as newest, OpenCode shipped **v2.2.7** (2026-11-10). Cache warming now times its pings from the model's `cache.ttl` by default (`interval: "auto"`, else every 4 min; skips models whose cache outlasts the warming duration), stops pinging when a ping rebuilds rather than reads the cache, and `session.generate` now counts warming tokens in session totals. Code Mode sends a short change-list instead of the whole tool catalog when MCP servers connect, disconnect or change tools.
- Source: OpenCode changelog v2.2.7, seen 2026-11-11, https://opencode.ai/changelog; PRs [#62831](https://github.com/anomalyco/opencode/pull/62831), [#62176](https://github.com/anomalyco/opencode/pull/62176), [#62926](https://github.com/anomalyco/opencode/pull/62926), [#62972](https://github.com/anomalyco/opencode/pull/62972), [#63006](https://github.com/anomalyco/opencode/pull/63006).
- Expected token effect: **positive, unmeasured.** Better warming timing may cut wasted warming pings; the MCP change may trim context payloads. The office's open cache-TTL session-warming proposal (v2.2.6) now has improved upstream behaviour to adopt; the warming saving itself is small and needs a cold-cache baseline before any config edit.
- Risk: low-moderate. v2.2.7 is a minor bump with SDK breaking changes (`@opencode/ai` `ImageResponse.image` removal; SDK endpoints no longer wait for plugin load). Proposal only — no opencode.jsonc, skill, budget, router or provider setting touched.

## Findings 2–4 — nothing new worth adopting in the window

- **rtk:** only new tag is **dev-1.2.1-rc.628** (2026-11-10, docs-only PR #5053); no runtime change → expected token effect **0 tokens**.
- **caveman:** no release since the **v4.1.0** companions (04–08 Nov); office runs **4.0.1** → expected token effect **0 tokens**.
- **MiniMax:** M3.1-Flash card unchanged ($0.15 in / $0.60 out / $0.015 cached read); RPM/TPM (200 / 10M) and the LLMTR 10%-off discount (from 08 Nov) verified pre-window; no in-window pricing/quota change alters the free-first route.

## Also checked — other tooling

- Claude Code idle compaction (documented 2026-11-07) and Pi compactor 3.0.3 (04 Nov) are outside the office's stack or pre-window; Headroom and CompactionBench are research, not adopted tooling.

## No action taken

- Findings are proposals, not changes. No configuration, skill, allow-list, autonomy budget, router policy or provider setting was touched, and no follow-up task was created.

## Verdict

- **Adoptable finding:** OpenCode **v2.2.7** — cache warming + MCP tool-list context handling.
- **Verdict:** **hold all levers; queue an upgrade/context decision against v2.2.7.**

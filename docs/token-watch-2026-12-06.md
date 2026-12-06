# Token Optimisation Watch — 2026-12-06
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

**Task:** `task_39jj96` (Operations / it_infrastructure) · daily watch `token-watch:2026-12-06`
**Scope:** same-work-for-fewer-tokens opportunities observable in the local office environment on 2026-12-06.

## 1. Environment snapshot (measured)

- `opencode` CLI: not on PATH in this runtime (`opencode --version` -> command not found). Version drift cannot be confirmed from inside the tick.
- `rtk` (token-reducing command wrappers): `rtk 1.0.1` installed (`/usr/bin/rtk`).
- `caveman` (compression MCP / tool): installed (`/usr/local/bin/caveman`).
- Model policy (`config/model-policy.json`): free-first routing in effect — prefers `opencode-go/*-contributor-free` / `*-flash` tiers first, then paid/stronger tiers (`qwen3.7-plus`, `gemini-4-argon`, `gpt-5.6-luna`, `kimi-k3.1-pro`, `minimax-coding-plan/MiniMax-M3.1-Flash` last). No pricing/quota change recorded in-repo today.

## 2. What is already used (no regression)

- AGENTS.md mandates: rtk wrappers for common commands, source-side filtering (`jq`/`grep -m`/`head`), caveman for bulky payloads, knowledge-graph-first reads, no re-reads, scoped subagent delegations, outcome-only checkpoints.
- Tick prompt reinforces: `caveman_compress` / `caveman_toon_encode` for bulky payloads, rtk-wrapped commands, graphify query before grep/read.

## 3. Opportunities / findings (today)

| Area | Finding | Action | Impact |
|---|---|---|---|
| Compression adoption | AGENTS.md notes "Zero records in `caveman_stats` means the lever is unused". This watch did not run a live stats query (no caveman stats CLI surfaced in PATH beyond binary); adoption remains an operator-visible risk. | Next tick that handles bulky output: confirm `caveman_stats` shows non-zero records; if zero, treat as a process defect and log. | Medium — prevents silent full-payload context loads. |
| Subagent scoping | Tick prompt already enforces max 3 subagent calls and exact-file/size briefs. No new change needed. | Keep enforcing; defer over-cost delegations. | High (prevents runaway fan-out). |
| Graphify | `graphify-out/` present in office root. Incremental `graphify update .` is the no-API-key path per instructions. | Refresh incrementally when stale (>1 day) before large reads. | Medium (avoids re-reading codebase). |
| rtk coverage | rtk 1.0.1 installed; AGENTS.md lists supported wrappers. No new rtk capability verified today. | Keep defaulting to `rtk read/grep/ls/git/diff/json`; avoid raw dumps. | Low/steady. |
| Model routing | Policy remains free-first. No in-repo evidence of provider pricing/quota change on 2026-12-06. | Re-check provider notes when a routing failure/quota error is observed; do not guess. | Low today. |
| OpenCode features | Could not verify OpenCode release notes from this runtime (CLI absent on PATH, no external release-note fetch performed to stay within token budget). | Operator: check OpenCode release notes for context-caching/compaction/tool-result truncation changes; adopt only if compatible with this harness. | Unknown (needs external check). |

## 4. Recommendation (no code change)

- No policy or code change warranted today. Existing levers (rtk, caveman, graphify-first, scoped delegations, free-first routing) cover the known opportunities.
- Single follow-up: verify `caveman_stats` non-zero on the next tick that compresses a real payload; record evidence in the next watch.

## 5. Evidence / limits

- Evidence: local command outputs (`rtk --version`, `which caveman`, model-policy read), office instructions (AGENTS.md / tick prompt).
- Limits: no external web/release-note lookup (token discipline); no `caveman_stats` runtime snapshot; opencode CLI not on PATH in this environment. Findings are "no new in-repo/locally-observable change", not a claim that no upstream changes exist.

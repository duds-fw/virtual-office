# Token Optimisation Watch — 2026-12-06
<!-- office:board-history-record: this document cites task ids the board no longer holds. -->

**Task:** `task_39jj96` (Operations / it_infrastructure) · watch `token-watch:2026-12-06`  
**Scope:** same-work-for-fewer-tokens opportunities for the Virtual Office stack.  
**Method:** read-only local inspection (`docs/token-watch-2026-12-06.md`, `token-savings.js`, `config/model-policy.json`, `docs/token-optimisation.md`); 2 web searches attempted (no usable results returned by the search tool in this runtime). No shell commands run.

## 1. Environment snapshot (observed)

- `opencode` CLI: not confirmed on PATH in this runtime (per 2026-12-06 watch record); version/release notes not verifiable locally.
- `rtk`: installed (2026-12-06 watch recorded `rtk 1.0.1`; `token-savings.js` expects `/usr/local/bin/rtk`).
- `caveman`: installed (`/usr/local/bin/caveman` per prior watch; `token-savings.js` reads `/root/.caveman/ccr.db`).
- Model routing (`config/model-policy.json`): free-first prefer list — `opencode-go/*-contributor-free` / flash tiers first (`iceman-contributor-free`, `beam-contributor`, `muse-spark-*`, `deepseek-v4.1-flash`, `glm-5.3-flash`, `mimo-v2.6-flash`, `qwen3.8-flash`), then `ollama-cloud/*`, then stronger paid tiers (`qwen3.8-max`, `kimi-k3.1-pro`, `gemini-4-argon`, `gpt-5.6-luna`, `qwen3.7-plus`, `minimax-coding-plan/MiniMax-M3.1-Flash` last).
- Savings measurement: `token-savings.js` reports RTK + Caveman separately, period-scoped to the local day (same period as office spend) and keeps all-time context separate — avoids the period-mismatch error noted in its header.

## 2. Five watch areas

| Area | What changed (observed) | Impact | Action |
|---|---|---|---|
| 1. OpenCode features cutting context | No locally verifiable change. `opencode` CLI/version not observable in this runtime; web search returned no usable release-note results. Known levers (context compaction, tool-result truncation, prompt/session reuse) cannot be confirmed as changed/new here. | Unknown externally; no in-repo evidence of missed new lever. | None now. When `opencode` CLI is available on PATH, check release notes for context-compaction/prompt-caching/tool-output truncation changes and adopt only if compatible with this harness. |
| 2. Routing / batching / prompt-caching techniques | No change in repo policy. `config/model-policy.json` remains free-first. No batching layer or prompt-cache control surfaced in inspected files; prompt caching is provider/model-side and not configurable in this repo. `token-savings.js` already measures real savings per local day. | Low / steady. Free-first routing limits spend exposure; no new batching opportunity evidenced. | None. Keep free-first prefer order; only revisit on observed quota/rate-limit pressure or measured miss. |
| 3. Compression / summarisation tooling vs rtk/caveman | No new tooling observed. Existing stack: `rtk` wrappers (read/grep/ls/git/diff/json/tree/wc) + `caveman_compress`/`caveman_toon_encode` with reversible `caveman_retrieve`; AGENTS.md mandates "bulk output goes through caveman, not context". `token-savings.js` already reads RTK gain and Caveman CCR DB. | Medium if caveman is unused; low if already active. | Small: on the next tick that handles bulky output, confirm `caveman_stats`/CCR records are non-zero; if zero, treat as process defect and record evidence in next watch. |
| 4. Provider pricing / quota / rate-limit changes affecting free-first routing | No in-repo evidence of pricing/quota/rate-limit change on 2026-12-06. Model policy unchanged. Web search could not confirm external provider notices. | Low today. Risk is external and unobserved, not local. | None. Re-check only when a routing failure, quota error, or rate-limit is observed; record the observed error before changing policy. |
| 5. Release notes for models/tools in use | Not verifiable in this runtime. `opencode` CLI absent/unconfirmed; web search tool returned no usable results. Tools/models in use (per config/watch): `rtk 1.0.1`, `caveman`, OpenCode Go free/flash models listed in `config/model-policy.json`. | Unknown for upstream changes; no local regression signal. | None. Operator check: review OpenCode/rtk/caveman/model release notes when network/CLI access is available; accept only changes with measured token win and no harness regression. |

## 3. Cross-check against existing levers

- Graphify-first / no re-read / scoped subagent delegations / outcome-only checkpoints: already mandated by AGENTS.md and tick prompt.
- RTK command wrappers: mandated; steady.
- Caveman bulk-payload compression: mandated; adoption remains an evidence gap (needs non-zero stats/records).
- Period-correct savings reporting: implemented in `token-savings.js` (local-day scope, RTK/Caveman separated, silent-zero avoided).
- Previous watch (`docs/token-watch-2026-12-06.md`): same conclusion, no code/policy change.

## 4. Limits

- No shell commands run (task constraint).
- No `caveman_stats` runtime snapshot and no live `rtk gain` output captured in this watch.
- Web search attempted twice but returned no usable results; external release/pricing changes may exist but are unconfirmed.
- Findings are "no new locally observable/repo-evidenced change", not proof of no upstream change.

## 5. Recommendation

Recommendation: no change. Keep existing free-first routing + rtk + caveman + graphify-first discipline. Small follow-up only: capture a non-zero caveman/rtk savings evidence snapshot on the next real bulky-output tick and log it in the next watch.

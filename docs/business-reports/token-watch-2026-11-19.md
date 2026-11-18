# Token Optimisation Watch — 2026-11-19

**Office**: Virtual Stockbroker Company · **Role**: iti/devops · **Scope**: docs-only, no config change (this role may not touch `opencode.jsonc` — `daily-watch.js:66`).

**Verdict**: one checkable lever, still un-adopted from the 2026-11-17 watch, now with the exact mechanism found: the office loads the same rule block **twice** in every request.

## Claim

Dropping the single entry `"/root/AGENTS.md"` from the `instructions` array of `/root/.config/opencode/opencode.jsonc` removes a byte-for-byte stale duplicate of the office's own rules from the cached prompt prefix of every model request, saving ≈3.5k input tokens on every turn with no rule lost.

## Source

- `/root/.config/opencode/opencode.jsonc` lines 360–366 — `instructions` lists `"AGENTS.md", "README.md", "global-knowledge.md", "/root/AGENTS.md", "/home/opencode/virtual-office/AGENTS.md"`.
- `/root/AGENTS.md` (201 lines) vs `/home/opencode/virtual-office/AGENTS.md` (211 lines): the same 10 sections; the root copy is a **stale** one — it says "Procedure (draft — not yet in force)" (project copy: "in force") and "2M/day budget" (project copy: 4,000,000; `docs/agency-decisions.md` §D11: 1,000,000 paid tokens/role/day). The project copy is a strict superset.
- The office runs the CLI with `cwd: '/home/opencode'` and inherits `HOME` (`server.js:1371`, `childEnv()` at `server.js:377`), so it loads that config; this session received both blocks verbatim.
- `token-watch-2026-11-17.md` proposed this dedupe; it is still not done.

## Expected saving

201 lines ≈ 14 kB ≈ **3.5k tokens** at the office's own 4 chars/token ratio (`/root/.config/opencode/TOKEN_SPIKE_INCIDENT.md` §6.2). Because 91% of office tokens are `cache_read` prefix re-read (same report, §2), the duplicate is re-sent on **every turn**: at ~300–1,000 office model turns/day (15 standing patrols + project roles) that is **≈1.0M–3.5M tokens/day** of prefix re-read avoided. Money value is negligible (at the paid-fallback cached rate of $0.015/M recorded in `token-watch-2026-11-16.md`: ≈US$0.02–0.05/day, ~Rp 250–850); the real value is free-quota and context headroom on the 1M-token window. Turn count is the one unmeasured term — confirm with `GET /api/agency/metrics`.

## Cost, risk, breakage

One-line config edit; no restart, no upgrade. Risk: a session running outside the office tree that relied on `/root/AGENTS.md` for office rules would lose them — but the array lists the office file explicitly, so that is covered. If wrong: the office loses at most the stale duplicate; nothing else changes. Side benefit: the 2M-vs-4M budget drift disappears from the prompt.

## Status

**In place**: rtk (1.50M tokens saved, 28.1% baseline), caveman, filtered JSON, scoped delegations, `compaction {auto, keep 150k, buffer 100k}`. **Not worth changing**: no new compressor beats rtk/caveman (PointFive: +48.4% cost); no provider pricing/quota change alters free-first routing; `minimax-coding-plan` stays direct, never via the caveman proxy.

**Watch**: OpenCode v2.3.1/v2.3.2 (2026-11-18) — v2.3.2's GPT-6.2 prompt caching is irrelevant to our route; v2.3.1 makes background compaction default and warns "an unused background summary still costs tokens", so pin `compaction.background: false` when the office leaves v2.1.3. `kiro/minimax-m2.5` (`opencode.jsonc:489`) is a retired-model catalog entry no agent routes to — dead entry, no action.

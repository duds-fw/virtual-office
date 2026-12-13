# Token optimisation watch — 2026-12-13

Installed baseline (verified): OpenCode v2.4.5, rtk 1.0.1, caveman 4.0.1 (bin-v4.0.1), graphify 0.9.101. Newer releases below are proposals only — no config, skill, budget or router changes made.

## Findings (claim | source | expected token effect | risk)

1. **OpenCode 2.4.6/2.5.0 (we are on 2.4.5)** keeps a revert/fork's prompt cache: forks and reverts start from the instruction state at their boundary instead of replaying history, and compaction-hook native windows are stamped with the session's model rather than the compaction agent's. Source: opencode.ai/changelog (v2.4.6, v2.5.0). Effect: avoids cache bust on revert/fork; correct cache attribution. Risk: upgrade only; verify revert semantics on our sessions.

2. **OpenCode 2.4.3/2.4.4** bound tool output at source: `read` returns whole lines, `grep` windows long lines and caps output at 50 KB, shell truncation keeps both head and tail and saves output under `fullOutputPath` (not deleted on eviction). Source: opencode.ai/changelog (v2.4.3, v2.4.4). Effect: caps runaway tool output; preserves error tails. Risk: truncation can hide middle detail; raise limits for verbose build logs.

3. **OpenCode 2.4.6** recovers automatically from oversized/rejected requests by trimming older inline media before falling back to compaction, and catches password-protected PDFs before send. Source: opencode.ai/changelog (v2.4.6). Effect: avoids failed oversized requests and retry loops. Risk: trimmed media may drop context; only relevant to media-heavy sessions.

4. **OpenCode 2.5.0** treats Copilot's `user_request_timeout` as a too-large request so compaction shrinks it instead of retrying. Source: opencode.ai/changelog (v2.5.0). Effect: prevents retry loops on oversized Copilot requests. Risk: Copilot routes only.

5. **Graphify 0.9.101 → 0.9.129** adds terse `file:line` lookups (`def`/`callers`/`callees`/`chain`/`importers`/`tests`/`outline`) returning tens of tokens, Claude prompt caching of the stable system prompt, and performance work. Source: github.com/Graphify-Labs/graphify releases v0.9.127–v0.9.129. Effect: cheaper precise lookups; faster builds. Risk: AST cache schema bumps force re-extraction on upgrade.

6. **Provider routing (free-first)**: Muse Ember 1.1 is free until 2026-12-15, then $0.07/$0.35 per 1M; AA score 41 but hallucination rate rose to 24.2% (from 17.4%). Source: opentools.ai/dev.to (Dec 2026). Effect: free delegated-task route for a short window. Risk: quality regression; Meta geographic-use policy; contributor models train on prompts. Also: DeepSeek ZDR agreement is valid only through 2026-12-31 — re-check routing at year end. Source: opencode.ai/docs/console/go.

7. **Compression plugins surveyed** (opencode-ctx, dynamic-context-pruning) claim 40–60% cuts but have no independent measurement on our workload; nothing new beats caveman 4.0.1 + rtk 1.0.1 end-to-end. Source: github.com (Dec 2026). Effect: possible but unverified. Risk: vendor claims; added plugin footprint. Not recommended until measured.

## Bottom line

Upgrade OpenCode to 2.5.x for cache-preserving revert/fork and tool-output caps; trial Muse Ember 1.1 as a free delegated route before 2026-12-15 with a quality check; upgrade graphify to 0.9.129 for terse lookups. No config, policy, budget, skill or router changes made; no follow-up tasks created.
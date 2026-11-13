# Token Optimisation Watch — 2026-11-13

**Office**: Virtual Stockbroker Company · **Role**: iti/devops · **Scope**: docs-only, no config changes.

## Already adopted (running today — verified in docs)

| Claim | Source | Expected token effect | Risk |
|---|---|---|---|
| rtk wrappers (ls, read, grep, rg, find, git, diff, json, tree, wc, docker, kubectl, log) strip boilerplate command output | token-watch-2026-11-04.md | Part of the recorded **1.50M tokens saved (28.1% of baseline)** across 10,187 rtk commands | Low; keep |
| caveman compression (compress, toon_encode, toon_decode, retrieve, stats) for bulky text and tabular JSON | token-watch-2026-11-04.md; token-optimisation-watch-2026-10-31.md | Shares the 1.50M saving; `caveman_stats` proves measured before/after | Low; keep |
| Free-first model routing (opencode free tier primary; minimax-coding-plan stays **direct**, never via caveman proxy) | token-watch-2026-11-12.md; agency-workflow-requirements-map-2026-11-02.md | Avoids paid-token cost on primary route | Quota pauses queue and resume; do not spin |
| Per-role token budgets enforced (12M/day office cap, 1M/role per 11-12 watch; role exceeding cap refused until next local day) | token-watch-2026-11-12.md | Caps worst-case daily spend | Budget refusal blocks work, not data |

## NEW candidates found in docs — proposals only, NOT adopted

| Claim | Source | Expected token effect | Risk / verdict |
|---|---|---|---|
| Headroom free CLI whole-request compressor, claimed −34% input | token-watch-2026-11-11.md | **Negative**: PointFive (arXiv 2607.12161v5) measured **+48.4%** pooled billed cost — compression busts prompt-cache prefixes | Reject; contradicted by independent measurement |
| OpenCode v2.2.x knobs: `compaction.buffer` (percentage), `cache.ttl` cache-warming auto-tuning, short Code Mode diff | token-watch-2026-11-11.md; token-watch-2026-11-10.md | Unverified on office traffic; arrive on upgrade, no adoption action | Adopt nothing until measured side-by-side vs rtk/caveman |
| Paritok compressor (2026-07-15) needs a 24 GB GPU; Tokenade (Oct 2026) closed-source, self-benchmarked | token-watch-2026-11-10.md | Unknown / unverifiable | Reject; no evidence on our workload |
| Pause IWM-mean-reversion signal if daily-loss cap nears, to stay inside the 4M token/day budget | token-optimisation-2026-11-10.md | Avoids budget-overrun spend on signal validation | Trading-behaviour proposal; needs Product Owner sign-off, not a devops change |
| MiniMax M2.5/M2.7 retire 2026-11-18 | token-watch-2026-11-11.md | None — appears only in an unused Kiro gateway entry | No action; verify gateway entry is still unused before the date |

## Summary

No new adoptable finding this tick. Checked: business-reports/token-watch-2026-11-12.md and -11-11.md (latest two watches), business-reports/token-optimisation-2026-11-10.md, and a docs-wide grep for rtk/caveman (38 hits across 16 docs incl. the 10-31, 11-07, 11-08 optimisation watches and office-tasks/iti-token-watch-task-211h1c.md). Baseline rtk + caveman + free-first routing + role budgets remains the lowest-cost evidenced path; every new candidate above is a rejected or unverified proposal.

*This office is not a licensed broker, investment adviser or fund manager and does not present itself as one. Live trading, real capital and external publishing are OFF.*

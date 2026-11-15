# Token Optimisation Watch — 2026-11-15

**Office**: Virtual Stockbroker Company · **Role**: iti/devops · **Scope**: docs-only, no config changes. Web access: **none this tick** — the run had file tools only, so no changelog, release note or pricing page was fetched. Nothing below claims otherwise.

**Verdict: nothing worth adopting appeared by 2026-11-15.** No new verified context-reduction, caching, routing or compression change is evidenced; both open items are carries from 11-14, restated because they still have dates attached.

## Carried over unchanged (from token-watch-2026-11-14.md — not re-derived)

rtk wrappers · caveman compression · free-first routing (minimax-coding-plan stays direct, never via the caveman proxy) · per-role 1M/day, office 12M/day budgets. No new evidence against any of them; spend today 0/12M at tick start, SOP check 327 passed / 0 failed.

## Findings — proposals only, NOT adopted

| Claim | Source | Expected token effect | Risk |
|---|---|---|---|
| The primary free model serving this tick is `opencode/big-pickle`; the 11-12 watch recorded `nemotron-3.5-lightning-free` | **this session's own runtime identity** — not a web source | None by itself. Confirms the churn flagged 11-14: a pinned primary that dies mid-tick wastes every token already spent in that run | **Proposal (carried)** — the 11-14 pre-tick "pinned primary still exists" check remains the mitigation; no router change |
| MiniMax M2.5/M2.7 retire 2026-11-18 — now 3 days out | platform.minimax.io/docs/faq/models, as recorded in token-watch-2026-11-14.md | Avoids failed-call re-work if anything still names M2.x | **Verified 2026-11-15 (idle tick)** — see carry closure below; nothing routes to M2.x |

## Rejected or unverified this tick

- **Unverified — OpenCode context-reduction features** (caching, compaction, tool-result truncation, subagent scoping): no changelog reachable this tick. Omitted rather than asserted from memory.
- **Unverified — provider pricing / quota / rate-limit changes** affecting free-first routing: same reason.
- **Rejected — a compressor beating rtk/caveman on our workload**: nothing new, and the 11-13 rejection still stands (PointFive measured **+48.4%** pooled billed cost when compression busts prompt-cache prefixes).
- **No token-watch evidence added in-repo**: grep `caveman|rtk |compact|prompt-cach|token` across docs dated `*2026-11-15*` → 1 incidental hit (an unrelated security finding).

No config file, routing policy, autonomy budget, agent skill allow-list or skill was changed. The two proposals remain owner decisions.

## Carry closure — MiniMax M2.5/M2.7 retirement (checked 2026-11-15)

Verified against the live config (`/home/opencode/.config/opencode/opencode.jsonc`, outside this office's root and therefore not editable from here):

- `minimax-m2.5` and `minimax-m2.1` appear **only** as catalogue entries under the `kiro` provider block; no agent, alias, `small_model`, `model.default` or plugin references them.
- Live routes are `kiro / claude-sonnet-4.5-1m` (default) and `minimax-coding-plan / MiniMax-M3.1-Flash` (small model) — neither is a retiring M2.x model.
- **Conclusion:** the 2026-11-18 retirement breaks nothing in this office's routing. The stale Kiro catalogue entries can be pruned later at zero risk; no owner decision and no action this date.

*This office is not a licensed broker, investment adviser or fund manager and does not present itself as one. Live trading, real capital and external publishing are OFF.*

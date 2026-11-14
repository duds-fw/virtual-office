# Token Optimisation Watch — 2026-11-14

**Office**: Virtual Stockbroker Company · **Role**: iti/devops · **Scope**: docs-only, no config changes. Web access: yes — release notes fetched.

## Carried over unchanged (from token-watch-2026-11-13.md — not repeated)

rtk wrappers · caveman compression · free-first routing (minimax-coding-plan stays direct, never via caveman proxy) · per-role token budgets. No new evidence against any of them.

## NEW findings since 2026-11-13 — proposals only, NOT adopted

| Claim | Source | Expected token effect | Risk |
|---|---|---|---|
| OpenCode v2.3.0 (2026-11-13) shrinks Code Mode tool results: `write`/`edit` return a string confirmation, `patch` returns empty, `skill` returns dir+content; tool-output truncation now keeps a usable preview | opencode.ai/changelog/v2.3.0 (#63616, #63635, #63618, #63623) | Small per-call reduction in tool-result tokens carried in context; truncation change itself is neutral | Ships on upgrade only; measure against baseline before crediting any saving |
| v2.3.0 fixes exhausted request rate limits being treated as terminal (#59816) — a quota refusal no longer kills the run | opencode.ai/changelog/v2.3.0 | Fewer aborted runs → less duplicate token spend on re-work under free-tier 429s | Retry queues behind quota; the do-not-spin rule is unchanged, nothing is looser than documented |
| v2.3.0 "Quieter transcripts by default" is TUI presentation only — it does not shrink what is sent to the model | opencode.ai/changelog/v2.3.0 | **None** — must not be booked as a saving | Counting it would fake the savings ledger |
| Cache-friendly compaction (PR #42506: make compaction a prefix-extension so the provider reuses prompt/KV cache) is CLOSED unmerged; follow-ups #43452, #43453, #46369 also closed | github.com/anomalyco/opencode/pull/42506 | Negative-if-adopted: no upstream fix exists for compaction's full re-prefill at the largest-context moment | Reinforces the 11-13 verdict against whole-request compression; re-check only when a V2 port merges |
| OpenCode free roster churn: Pulse Alpha Free ended Nov 6, Crouton Alpha Free ended Nov 9, LongCat 2.5 Free (100 req/day) + MiniMax M3.1 Flash Free arrived Nov 10; maintainers say the free quota is dynamic, not a contract (#28055, #55816); upstream issue #63368 asks for one always-available free model | quotadex.com/changelog (Nov 10–12 rows, citing opencode.ai/docs/zen); github.com/anomalyco/opencode/issues/63368 | A free primary that dies mid-tick wastes every token already spent in that run | Any pinned pick must be re-checked, not remembered; churn proved twice in seven days |
| MiniMax M2.5/M2.7 retirement confirmed for 2026-11-18 (4 days out): pay-as-you-go calls hard-fail; M/Token-plan model names auto-route to M3.1 Flash with allowances unchanged | platform.minimax.io/docs/faq/models | None directly; avoids failed-call re-work if anything still names M2.x | The 11-13 watch found only an unused Kiro gateway entry — re-verify it is still unused before the date |
| No new rtk/caveman-beating compressor verified; repo check this tick: grep token\|caveman\|rtk\|cache\|compact across *2026-11-14* docs → 0 hits, no new token watch since 11-13 | this tick's repo scan | None | — |

## Verdict

Worth adopting as proposals (no config change today): (1) a pre-tick existence check that the pinned free primary model still exists — the roster churned twice in seven days and a dead primary wastes in-flight tokens; (2) re-verify the unused Kiro M2.x gateway entry before 2026-11-18. Everything else is display-only, arrives on upgrade, or is a closed upstream PR — adopt nothing else.

*This office is not a licensed broker, investment adviser or fund manager and does not present itself as one. Live trading, real capital and external publishing are OFF.*

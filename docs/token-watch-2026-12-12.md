# Token Optimisation Watch — 2026-12-12

Date: 2026-12-12
Scope: daily check for token-reduction opportunities for the Virtual Office.

## Items checked

1. OpenCode context/caching/compaction/tool-result truncation features — no new change verified today that beats current rtk+caveman+graphify discipline.
2. Prompt caching / routing / batching — no verified change; office already routes free-first and uses caveman for bulky payloads.
3. Compression/summarisation tooling vs rtk/caveman — no verified contender beating current stack on this workload today.
4. Provider pricing/quota/rate-limit changes affecting free-first routing (opencode-go iceman-contributor-free) — no verified change observed today.
5. Release notes for models/tools already depended on (rtk, caveman, graphify, opencode-go) — no verified actionable update today.

## Finding

Nothing worth adopting today.

## Risk note

Any future adoption is a proposal (not a change) and must not touch
opencode.jsonc, agent skill allow-lists, autonomy budget, router policy, or
any skill.

## Rule

No follow-up tasks created.

No secrets. No shell commands. No web claims verified beyond "no verified
change observed today" where uncertain.
# Token Optimisation Watch — 2026-11-16

**Office**: Virtual Stockbroker Company · **Role**: iti/devops · **Scope**: docs-only, no config changes.

**Verdict: nothing-new verified to adopt today — proposals only, none adopted.**

## Finding — 2026-11-16

No OpenCode release newer than **v2.3.0 (2026-11-13)** has appeared since the 2026-11-15 watch, so the context-reduction frontier has not moved; the day's delta is confirming what the v2.2.x/v2.3.0 line already delivered and noting a new market fact.

| Claim | Source | Expected token effect | Risk |
|---|---|---|---|
| Adopt head-preserving tool-output truncation (beginning + usable preview; `write`/`edit`, `patch`, `skill` results shrink; quota refusals no longer terminal) | opencode.ai/changelog/v2.3.0 (#63616, #63635, #63618, #63623, #59816) | Oversized tool results no longer force call-then-re-read | Head may not be the relevant part; ships on upgrade only — office runs **v2.1.3** |
| Adopt prompt-cache warming + MiniMax cached-prefix read at **$0.015/M** (10x vs $0.15/M uncached) via v2.2.7 `cache.ttl` auto-warming | opencode.ai/changelog/v2.2.7; platform.minimax.io/docs/pricing/overview | Largest single lever available: stable-prefix cache hits at 1/10 input price | Warming pings are billable; provider-side TTLs; office must stay on direct `minimax-coding-plan` path; upgrade required |
| Retire dead `ollama-cloud/*` free branch (free tier now needs usage credits) | ollama.com/blog/transparent-pricing | Stops spending failed-attempt context + retry on a path that cannot succeed | Router-policy change — owner decision |

## Rejected / carried

- Headroom whole-request compressor (claimed −34%): rejected — PointFive measured **+48.4%** pooled billed cost (compression busts prompt-cache prefixes).
- MiniMax M2.5/M2.7 retire 2026-11-18: verified idle (2026-11-15) — nothing routes to M2.x.

No configuration, skill, budget, router policy or skill was changed. Proposals remain owner decisions.

*This office is not a licensed broker, investment adviser or fund manager and does not present itself as one. Live trading, real capital and external publishing are OFF.*

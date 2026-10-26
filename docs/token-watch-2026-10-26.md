# Token optimisation watch — 2026-10-26

Finding 1 — claim: OpenCode 2 background compaction reuses prompt cache and preserves more context during compaction.
- Source: opencode.ai changelog (Oct 2026) and OpenCode 2 notes (standardcompute.com, 2026-10-11), checked 2026-10-26.
- Expected token effect: lower summary-model calls and better cache hit on repeated turns (magnitude unmeasured).
- Risk: experimental feature; behaviour may change or be removed; validate before enabling.

Finding 2 — claim: per-agent compaction configuration lets read-only explore subagents disable auto-compaction.
- Source: OpenCode issue #16372, 2026-03-06.
- Expected token effect: avoids compaction passes for short explore runs.
- Risk: config surface may have changed in OpenCode 2; verify against current schema.

Finding 3 — claim: per-turn token limits can truncate tool output silently; Opencode 2 reports truncated turns more clearly.
- Source: OpenCode issue #40146, 2026-08-02.
- Expected token effect: none directly; reduces wasted retries on truncated tool calls.
- Risk: informational only; no config change needed.

No adoptable pricing/quota change found this run. rtk + caveman remain baseline; no router or budget changes made.
<!-- office:board-history-record -->
# Token optimisation watch — 2026-12-12

**Task:** task_jw6wzr (Operations, IT Infrastructure)  
**Scope:** daily scan for token-saving changes; proposal only (no config/skill/router/budget changes).

## Today’s signals (from board/harness tick)
- Token spend today: 29,270 (0% of 12,000,000). Collections: 5 attempted, 0 failed.
- Spend by role: orchestrator_lead 29,270 (uncapped). No other role spend recorded.
- SOP consistency: 323 passed, 0 failed. Office checks: not run yet. Service drift: clean.

## Findings (claim / source / expected token effect / risk)

1. **Claim:** Keep delegations bounded (exact files + expected output size) and prefer existing repo artifacts over re-generation.  
   **Source:** this tick’s board work (tasks qmrv5c/sxshwx/an7ckq/8uoezt had existing deliverables).  
   **Expected effect:** avoids redundant subagent/context spend; saves ~1 delegation + document-generation tokens per already-satisfied task.  
   **Risk:** low, if deliverable is verified to exist and match the task before closing.

2. **Claim:** Use board API summary + targeted `jq` slices instead of full state reads.  
   **Source:** TOKEN DISCIPLINE rule; applied this tick (filtered task fields only).  
   **Expected effect:** small but steady reduction (hundreds of tokens per tick) vs full payloads.  
   **Risk:** low; may miss a field not queried (mitigate by fetching specific task when needed).

3. **Claim:** No new OpenCode/provider/routing change adopted today.  
   **Source:** no external release-note check performed in this harness tick; no config evidence of change.  
   **Expected effect:** none.  
   **Risk:** none.

## Recommendation
No changes. Continue: bounded delegations, reuse verified existing deliverables, filter board payloads at source. 

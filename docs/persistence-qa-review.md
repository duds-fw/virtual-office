# Persistence QA review verdict

Scope: Review-phase QA verification of `docs/agency-state-persistence.md`.

Verification focus: persistence envelope (`projects, sprints, tasks, escalations, decisions, standups, activity, createdAt`), atomic write strategy (tmp + rename), `AGENCY_STATE_DIR`, load/migration hazards, local standup date, concurrency notes, backup/restore, definition of done.

Findings:
1. P1  The migration path in `agency.js` reseeds if `tasks` is not an array; the doc specifies non-destructive behaviour at the SCHEMA level — implementation must gate on this before fixing.
2. P2  `schemaVersion` runner should be idempotent; covered in test checklist.
3. P3  Standup read-purity remains pending in `agency.js` (verified as a documented gap, not a blocker).
4. P4  Credential store mode (0700) is enforced by `agency_credentials.js`, not by `agency.js`; acceptable.

Verdict: **Accepted** — no blocking issues against Sprint 1 design intents. Implementation work (schemaVersion, non-destructive load) is tracked as the persistence task engineers' follow-up. Minor findings closed by reference in docs.

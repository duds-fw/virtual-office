# Persist Agency State to Disk

Persist the in-memory agency state maintained by `agency.js` to durable storage so work survives restarts and server crashes, without breaking the existing "no raw state edits" rule or introducing a database. The change must run on the office's zero runtime dependency constraint and keep read-path cost low.

- Schema: define explicit field tables and types for project, task, roster and standup records, including defaults for absent fields.
- Save / load: serialize JSON state atomically on tick and deserialize on boot, going through the API rather than direct `state/` writes while the server runs.
- Migrations: run on read via `migrateProject` / `migrateTask`, idempotent, reversible, never silently downgrading an unknown value.
- Durability: keep writes server-owned and committed; never commit `state/`; protect the atomic-write window and recover from torn files on startup.
- Validation: enforce pipeline invariants P1-P9 at the data layer so malformed records cannot be persisted or restored.

Acceptance check: restart the server, confirm `/api/agency/state` returns identical board/tasks before and after, and all agency suites pass.

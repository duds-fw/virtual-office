# LIMS Management Platform — client brief and working repository

Status: registered on the board as `proj_ctkjjx` (LIMS Management Platform), client `owner`.

## The brief

The client's own brief lives in the client repository, not here:
`/home/lims/starter.prompt`. It is the source of truth for the project — mission,
modules, technology stack, constraints, governance rules, deliverables and the
first assignment.

## Where the work is delivered

This project is delivered **in the client repository `/home/lims`**, which is a git
repository on branch `main`. The office rule that deliverables live under the
office root does not apply here: `/home/lims` is the contracted working
repository for this project, and the office commits there locally (never pushes).

- Documentation deliverables: `/home/lims/docs/00-project-charter/ … /home/lims/docs/13-deployment/`
- Later phases (application code): `/home/lims/backend/` (Go) and `/home/lims/frontend/`
  (React + TypeScript + Vite + Tailwind CSS + shadcn/ui), once the owner approves
  the initiation report.
- Deliverable refs recorded on the board are paths relative to `/home/lims`
  (for example `docs/04-solution-architecture/architecture.md`), and for code the
  commit SHA in the `/home/lims` repository.

## Scope of the current assignment

Initiation only (starter.prompt section 12, "First Assignment"): charter, product
capability map, MVP scope, proposed solution architecture, technical risks,
regulatory dependencies and the initial project plan. **No application code**
before the owner approves the initiation report.

The acceptance criteria for this assignment are on the project record
(`proj_ctkjjx`).

## Boundaries

The platform governs lawful authorisation, case management, approval workflows,
provider administration, compliance and audit. It is **not** an interception
engine: no covert surveillance, no traffic capture, no bypassing of security
controls.

## Constraints

2 vCPU / 4 GB Linux VM, no Docker, no Kubernetes, SQLite (WAL) first with
PostgreSQL migration readiness, native Linux binary + systemd, Caddy only when
HTTPS or reverse proxying is required.

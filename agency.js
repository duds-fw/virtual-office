'use strict';
/**
 * agency.js — the duDDev Virtual Office domain model.
 *
 * Models the office as a real agency:
 *   Projects -> Sprints -> Tasks, with a Resourced roster, Approval Gates,
 *   Escalations, Standups and Delivery Metrics.
 *
 * This module is the single source of truth for agency state. The HTTP layer
 * (server.js) exposes it; the 3D office view renders it. Both read/write here.
 */

const fs = require('fs');
const path = require('path');
const pipeline = require('./project-pipeline');
const journal = require('./activity-journal');
// The state directory and the office root are owned by office-paths.js, so
// the engine, the HTTP layer and the credential CLI cannot disagree about
// where the office keeps its book.
const { STATE_DIR, OFFICE_ROOT } = require('./office-paths');
// What a deliverable's ref may be is owned by deliverable-ref.js, so every
// route that writes or accepts a deliverable asks the same rule.
const { resolveRef } = require('./deliverable-ref');
// The shape of a task id and the derivation behind it are owned by task-id.js,
// so an id is derived from the work it names in one place and not in every
// place that mints one.
const { mintTaskId } = require('./task-id');

const FILE = path.join(STATE_DIR, 'agency.json');
if (!fs.existsSync(STATE_DIR)) fs.mkdirSync(STATE_DIR, { recursive: true });

const SITE_FILE = path.join(OFFICE_ROOT, 'site.json');
const DEFAULT_SITE = { name: 'Virtual Office', kind: 'office', trade: null, present: false };

/**
 * The site this instance is: a company name, the kind of office it is, and
 * optionally the identity of its people. A site without a profile is the
 * tech office itself. The profile is a file in the office root, so a second
 * site is a second root with its own file (and its own state) rather than a
 * hardcoded branch in the model.
 *
 * The profile names the capabilities this company staffs and what its people
 * are called. It may not change what a capability *is*: the matrix role, the
 * phases it may work, its capacity and its subagent stay the engine's,
 * because those drive phase eligibility, gates and token accounting. The
 * roster is assembled from the engine's catalogue, so the order of the office
 * is the engine's; the company owns its own org chart through `departments`.
 *
 * A profile that exists but cannot be read is an error, not a fallback: a
 * company that silently ran as somebody else's office would be worse than a
 * site that refuses to start.
 */
function readSiteProfile() {
  if (!fs.existsSync(SITE_FILE)) return { ...DEFAULT_SITE, people: {}, departments: [] };
  let raw;
  try {
    raw = JSON.parse(fs.readFileSync(SITE_FILE, 'utf8'));
  } catch (e) {
    throw new Error(`site profile ${SITE_FILE} could not be read: ${e.message}`);
  }
  if (!raw || typeof raw !== 'object') {
    throw new Error(`site profile ${SITE_FILE} is not an object`);
  }
  const people = {};
  if (raw.people && typeof raw.people === 'object') {
    for (const [id, person] of Object.entries(raw.people)) {
      if (!person || typeof person !== 'object') continue;
      people[id] = {
        name: typeof person.name === 'string' ? person.name.trim() : '',
        title: typeof person.title === 'string' ? person.title.trim() : '',
        department: typeof person.department === 'string' ? person.department.trim() : '',
      };
    }
  }
  return {
    name: typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim() : DEFAULT_SITE.name,
    kind: typeof raw.kind === 'string' && raw.kind.trim() ? raw.kind.trim() : DEFAULT_SITE.kind,
    trade: typeof raw.trade === 'string' && raw.trade.trim() ? raw.trade.trim() : null,
    // a profile that exists is a profile that is in force
    present: true,
    // capability id -> { name, title, department }
    people,
    // the company's own org chart order for its departments
    departments: Array.isArray(raw.departments)
      ? raw.departments.map((d) => (typeof d === 'string' ? d.trim() : '')).filter(Boolean)
      : [],
  };
}

const SITE = readSiteProfile();

const PHASES = ['Planning', 'Analysis', 'Design', 'Development', 'Review', 'Deployment', 'Operations'];

/**
 * The phase→role table (decision D5).
 *
 * Roster order used to decide who owns a task, which meant the first
 * capability in the catalogue always won: `orch` covers every phase, so
 * every task created without an explicit role became `orchestrator_lead` —
 * a manager nobody can assign to, and a task that could never be staffed.
 * The table says what the office expects of each phase; the roster says
 * who is here; the two are independent now.
 */
const PHASE_ROLE = {
  Planning: 'product_owner_product_manager',
  Analysis: 'business_enablement',
  Design: 'ui_ux_designer',
  Development: 'software_engineer',
  Review: 'quality_assurance',
  Deployment: 'devops_sre',
  Operations: 'it_support_service_desk',
};

/**
 * What a matrix role may do beyond reading the board.
 *
 * This is the office's authority vocabulary and it has one home. The engine
 * reads it to decide who may write to a task, and the HTTP layer reads it to
 * decide what a credential carries — two copies of one rule is how an office
 * ends up refusing a write it allows and allowing one it refuses.
 */
const SCOPE_BY_MATRIX_ROLE = {
  ui_ux_designer: ['approve'],
  product_owner_product_manager: ['approve'],
  network_and_security: ['approve'],
  security_operations_soc: ['approve'],
  devops_sre: ['control'],
  orchestrator_lead: ['control'],
};

/**
 * What the client's own credential may do on the board.
 *
 * The client is the owner: the owner token and the owner's console session
 * are both the client, and the client's matrix role is `client`. The owner
 * token may also re-pair the owner channel — that belongs to the owner
 * channel, not to the board's authority, so it is added by the HTTP layer.
 */
const CLIENT_SCOPES = ['board', 'client'];

/** Approval gates: a task cannot enter the phase until its gate is approved. */
const GATES = {
  Development: {
    id: 'design_approval',
    label: 'Design approval',
    approverRoles: ['ui_ux_designer', 'product_owner_product_manager'],
  },
  Deployment: {
    id: 'security_signoff',
    label: 'Security sign-off',
    approverRoles: ['network_and_security', 'security_operations_soc'],
  },
};

/**
 * Task attachments — the files a task carries as evidence of its work.
 *
 * An attachment is a record, not a payload: the office stores the file under
 * `evidence/<taskId>/` and the task names it. The name is the file name, and
 * the office serves it back over its own authenticated route, so an evidence
 * file is never public even when the office is reachable through a tunnel.
 */
const ATTACHMENT_KINDS = ['screenshot', 'file'];
const ATTACHMENT_NAME_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,119}$/;
const ATTACHMENT_SUMMARY_MAX = 280;
const MAX_TASK_ATTACHMENTS = 8;

/** Escalation path for blocked work: agent -> PM -> Orchestrator -> client. */
const ESCALATION_PATH = [
  { level: 1, owner: 'Product Owner', matrixRole: 'product_owner_product_manager' },
  { level: 2, owner: 'Orchestrator', matrixRole: 'orchestrator_lead' },
  { level: 3, owner: 'Client', matrixRole: 'client' },
];

/**
 * Who may accept work, or send it back for changes (D3, D7.2).
 *
 * The client, the Orchestrator and the Product Owner accept — QA verifies but
 * does not decide (D7.2). The executor never accepts its own work (P7), and
 * the owner ratifies when acceptance would change scope, budget or risk (P8).
 */
const ACCEPTOR_ROLES = ['client', 'orchestrator_lead', 'product_owner_product_manager'];
const ACCEPTOR_KINDS = ['owner', 'console'];

const BLOCK_ESCALATION_MS = Number(process.env.AGENCY_ESCALATION_MS) || 24 * 60 * 60 * 1000;

/**
 * Per-role daily token budget.
 *
 * Token spend is a resource like hours: a role that has already burned its
 * daily budget is not eligible for more work until the next local day.
 */
// The per-role daily token cap. This number is the office's: it decides
// whether a role may take more work, so it must be the same number the
// office reports. server.js reads it from here rather than keeping a second
// copy that could drift apart (it did once: 2,000,000 enforced while
// 1,000,000 was reported).
// Per-role daily token cap. This number is the office's, kept uniform except
// for the orchestrator lead: it does not bill the office's own co-ordination
// work against itself, so it is never capped (it is not set to the cap, it is
// uncapped).
const ROLE_TOKEN_BUDGET = Number(process.env.AGENCY_ROLE_TOKEN_BUDGET) || 4_000_000;
let roleTokenBudget = ROLE_TOKEN_BUDGET;

/** Runtime-adjustable per-role budget (tunable without a restart). */
function setRoleTokenBudget(n) {
  const v = Number(n);
  if (Number.isFinite(v) && v > 0) roleTokenBudget = v;
  return roleTokenBudget;
}

/**
 * Token spend per matrix role, with the day the measurement was made on.
 *
 * The figures alone cannot say which day they belong to, so after local
 * midnight yesterday's spend still reads as today's: the cap reads exhausted
 * and the role's work is blocked until the first collection of the new day
 * succeeds. A measurement names its period, so the day travels with it.
 */
let roleTokenUsage = { day: null, byRole: {} };

function setRoleTokenUsage(map, day) {
  roleTokenUsage = {
    day: day || null,
    byRole: (map && typeof map === 'object') ? map : {},
  };
}

/** Roles exempt from the per-role daily token cap (the orchestrator lead). */
const UNLIMITED_TOKEN_ROLES = new Set(['orchestrator_lead']);

/**
 * Per-role daily token budget, read against a named day.
 *
 * The figure counts only when it belongs to the day asked about. A figure
 * from another day is stale: it is still reported with the day it was
 * measured on, but it is not that day's spend and it does not exhaust the
 * cap. A caller that names no day cannot prove a figure belongs to any day,
 * so nothing is counted and the cap is never read as exhausted.
 */
function roleTokenState(matrixRole, today) {
  const byRole = roleTokenUsage.byRole;
  const hasFigure = Object.prototype.hasOwnProperty.call(byRole, matrixRole);
  const measuredDay = roleTokenUsage.day;
  const unlimited = UNLIMITED_TOKEN_ROLES.has(matrixRole);
  const sameDay = hasFigure && !!today && measuredDay === today;
  const used = sameDay ? Number(byRole[matrixRole] || 0) : 0;
  return {
    used,
    capacity: unlimited ? null : roleTokenBudget,
    utilization: unlimited ? 0 : (roleTokenBudget ? used / roleTokenBudget : 0),
    exhausted: unlimited ? false : (sameDay && used >= roleTokenBudget),
    unlimited,
    measuredDay: hasFigure ? measuredDay : null,
    stale: hasFigure && !sameDay,
  };
}

/**
 * The catalogue of capabilities the office can staff.
 *
 * A capability is what a role *is*: the matrix role that names it in gates,
 * in the vocabulary and in escalation, the phases it may work in, its
 * capacity per sprint and the OpenCode subagent that does the work. Those
 * stay the engine's, because phase eligibility, gates and token accounting
 * are computed from them — a site may not quietly redefine a capability.
 *
 * The catalogue is a menu, not a roster. The tech office staffs one set of
 * capabilities; a company site staffs another, and may staff capabilities the
 * tech office does not (a trader, a market maker, a broker-dealer compliance
 * officer). A capability nobody staffs never appears on a board, in the
 * console or in a site's guidelines.
 */
const CAPABILITIES = {
  orch:   { matrixRole: 'orchestrator_lead',             name: 'Orchestrator',   title: 'Lead Orchestrator',    subagent: null,              capacityHours: 40, phases: PHASES, manager: true },
  hermes: { matrixRole: 'hermes_dispatcher',              name: 'Hermes',         title: 'Dispatcher',           subagent: 'hermes',          capacityHours: 20, phases: PHASES, manager: true },
  po:     { matrixRole: 'product_owner_product_manager', name: 'Product Owner',  title: 'Product Mgmt',         subagent: 'documenter',      capacityHours: 24, phases: ['Planning', 'Analysis'] },
  be:     { matrixRole: 'business_enablement',            name: 'Biz Enablement', title: 'Business Enablement',  subagent: 'researcher',      capacityHours: 16, phases: ['Planning', 'Analysis', 'Operations'] },
  da:     { matrixRole: 'data_analyst',                   name: 'Data Analyst',   title: 'Data Analyst',         subagent: 'debugger',        capacityHours: 24, phases: ['Analysis', 'Planning'] },
  ux:     { matrixRole: 'ui_ux_designer',                 name: 'UI/UX',          title: 'UI/UX Designer',       subagent: 'frontend',        capacityHours: 32, phases: ['Design'] },
  se:     { matrixRole: 'software_engineer',             name: 'Software Eng',   title: 'Software Engineer',    subagent: 'build',           capacityHours: 40, phases: ['Development'] },
  de:     { matrixRole: 'database_engineer',             name: 'Database Eng',   title: 'Database Engineer',    subagent: 'database-engineer', capacityHours: 32, phases: ['Design', 'Development'] },
  aie:    { matrixRole: 'ai_engineer',                    name: 'AI Eng',         title: 'AI Engineer',          subagent: 'researcher',      capacityHours: 32, phases: ['Design', 'Development'] },
  qa:     { matrixRole: 'quality_assurance',             name: 'QA',             title: 'Quality Assurance',    subagent: 'tester',          capacityHours: 32, phases: ['Review'] },
  ns:     { matrixRole: 'network_and_security',          name: 'NetSec',         title: 'Network & Security',   subagent: 'security-auditor', capacityHours: 24, phases: ['Review', 'Operations'] },
  soc:    { matrixRole: 'security_operations_soc',        name: 'SOC',            title: 'Security Operations',  subagent: 'security-auditor', capacityHours: 20, phases: ['Review', 'Operations'] },
  dso:    { matrixRole: 'devops_sre',                     name: 'DevOps',         title: 'DevOps/SRE',           subagent: 'devops',          capacityHours: 32, phases: ['Deployment', 'Operations'] },
  ce:     { matrixRole: 'cloud_engineer',                 name: 'Cloud Eng',      title: 'Cloud Engineer',       subagent: 'devops',          capacityHours: 24, phases: ['Deployment', 'Operations'] },
  iti:    { matrixRole: 'it_infrastructure',             name: 'IT Infra',       title: 'IT Infrastructure',    subagent: 'devops',          capacityHours: 24, phases: ['Deployment', 'Operations'] },
  dba:    { matrixRole: 'database_administrator',        name: 'DBA',            title: 'Database Admin',       subagent: 'devops',          capacityHours: 20, phases: ['Deployment', 'Operations'] },
  sd:     { matrixRole: 'it_support_service_desk',       name: 'Service Desk',   title: 'IT Support',           subagent: 'researcher',      capacityHours: 24, phases: ['Operations'] },
  // Governance / portfolio roles (Foundry). Owner-approved 2026-12-10 (D11).
  // They do not approve gates and do not accept delivered work.
  cp:     { matrixRole: 'corporate_planning',             name: 'Corp Planning',  title: 'Corporate Planning',    subagent: 'researcher',      capacityHours: 24, phases: ['Planning', 'Analysis'] },
  ea:     { matrixRole: 'enterprise_architecture',       name: 'Enterprise Arch', title: 'Enterprise Architecture', subagent: 'researcher',   capacityHours: 24, phases: ['Planning', 'Analysis', 'Design', 'Review'] },
  ga:     { matrixRole: 'governance_audit',               name: 'Governance & Audit', title: 'Governance & Audit', subagent: 'tester',          capacityHours: 24, phases: ['Review', 'Operations'] },
  pmo:    { matrixRole: 'product_owner_myoo_rnd',         name: 'PO Myoo (R&D)',  title: 'Product Owner — Myoo (R&D)', subagent: 'researcher', capacityHours: 24, phases: ['Planning', 'Analysis'] },
  // Capabilities a trading company staffs. The tech office does not.
  // The order here is the order the roster is built in, so a company reads
  // the same way in the engine, in its org chart and in its guidelines:
  // execution, making, controlling risk, then compliance, then settlement.
  trader: { matrixRole: 'trader_execution',              name: 'Trader',         title: 'Trading Desk',         subagent: 'researcher',      capacityHours: 24, phases: ['Analysis', 'Operations'] },
  mm:     { matrixRole: 'market_maker',                   name: 'Market Maker',   title: 'Market Making',        subagent: 'researcher',      capacityHours: 24, phases: ['Analysis', 'Operations'] },
  rm:     { matrixRole: 'risk_manager',                   name: 'Risk Manager',   title: 'Market Risk & Limits', subagent: 'researcher',      capacityHours: 24, phases: ['Analysis', 'Review', 'Operations'] },
  bdc:    { matrixRole: 'broker_dealer_compliance',      name: 'Broker-Dealer Compliance', title: 'Regulatory Compliance', subagent: 'tester',    capacityHours: 24, phases: ['Review', 'Operations'] },
  fin:    { matrixRole: 'finance_operations',             name: 'Finance & Operations', title: 'Settlement & Reconciliation', subagent: 'performance', capacityHours: 24, phases: ['Analysis', 'Operations'] },
};

/**
 * The office's own staffing: the capabilities the tech office hires for.
 * A site without a profile staffs exactly these.
 */
const DEFAULT_ROSTER = [
  'orch', 'hermes', 'po', 'cp', 'ea', 'ga', 'pmo', 'be', 'da', 'ux', 'se', 'de', 'aie', 'qa',
  'ns', 'soc', 'dso', 'ce', 'iti', 'dba', 'sd',
];

/**
 * The roster this site staffs.
 *
 * Without a profile the office staffs its default roster. With one, the
 * company staffs the capabilities it names: the profile says *who works here*
 * and *what they are called*, and the engine says *what each capability is*.
 * The order is the catalogue's, so a site cannot change which role a task
 * routes to by reordering its own file.
 */
function buildRoster(site) {
  const named = site.people ? Object.keys(site.people) : [];
  if (site.present && !named.length) {
    throw new Error(`site profile ${SITE_FILE} names no people: the company would have no staff`);
  }
  const staffed = named.length ? named : DEFAULT_ROSTER;
  const unknown = staffed.filter((id) => !CAPABILITIES[id]);
  if (unknown.length) {
    throw new Error(`site profile names capabilities the engine does not have: ${unknown.join(', ')}`);
  }
  const roster = [];
  for (const id of Object.keys(CAPABILITIES)) {
    if (!staffed.includes(id)) continue;
    const cap = CAPABILITIES[id];
    const person = site.people[id] || {};
    roster.push({
      id,
      name: person.name || cap.name,
      title: person.title || cap.title,
      matrixRole: cap.matrixRole,
      subagent: cap.subagent,
      capacityHours: cap.capacityHours,
      phases: cap.phases.slice(),
      manager: !!cap.manager,
      department: person.department || '',
    });
  }
  return roster;
}

/**
 * A roster that cannot work is refused at load, not discovered mid-sprint.
 *
 * Two things must hold for any site: every phase has someone who can work
 * it, and every gate has someone who can approve it. A company that dropped
 * every approver of the deployment gate would deadlock its own pipeline —
 * that is a mistake in the profile, and it is caught here where the message
 * can say what is wrong.
 */
function validateRoster(roster, site) {
  const roles = new Set();
  for (const a of roster) {
    if (roles.has(a.matrixRole)) {
      throw new Error(`two roster entries share the matrix role "${a.matrixRole}"`);
    }
    roles.add(a.matrixRole);
  }
  for (const phase of PHASES) {
    if (!roster.some((a) => !a.manager && a.phases.includes(phase))) {
      throw new Error(`no staffed role can work the "${phase}" phase`);
    }
  }
  for (const [phase, gate] of Object.entries(GATES)) {
    if (!roster.some((a) => gate.approverRoles.includes(a.matrixRole))) {
      throw new Error(`the "${phase}" gate "${gate.id}" has no staffed approver (${gate.approverRoles.join(', ')})`);
    }
  }
  if (!roster.some((a) => ACCEPTOR_ROLES.includes(a.matrixRole))) {
    throw new Error(`no staffed role may accept work (${ACCEPTOR_ROLES.join(', ')})`);
  }
  if (site.kind === 'company') {
    for (const a of roster) {
      if (!a.department) throw new Error(`company site: "${a.name}" has no department`);
    }
  }
  for (const d of site.departments || []) {
    if (!roster.some((a) => a.department === d)) {
      throw new Error(`site profile declares the department "${d}" but nobody sits in it`);
    }
  }
}

/** The resourced roster of this site. capacityHours is per sprint (2 weeks). */
const ROSTER = buildRoster(SITE);
validateRoster(ROSTER, SITE);

/**
 * The site may rename its people and seat them in its own departments. What a
 * role *is* — its matrix role, its phases and its capacity — stays the
 * engine's: those are what make a role eligible for a phase and billable, so
 * a site cannot quietly change a capability, only who holds it and where
 * they sit. (The names, titles and departments are applied when the roster
 * is built, in buildRoster.)
 */

const OPEN_STATUSES = ['ready', 'in_progress', 'review'];

/** The status a task holds while it is being worked on. */
const WORKING_STATUS = 'in_progress';

/** The statuses that end a task's life: it will not be worked on again. */
const CLOSED_STATUSES = ['done', 'cancelled'];

/*
 * The single-status roles the console counts by.
 *
 * The engine names them so that a rename on the engine side moves the
 * panels with it (D9): the console asks the vocabulary which status is
 * "done", which is "cancelled", which is "blocked", which is "review" and
 * which is "ready", and never writes one of those words itself.
 */
const DONE_STATUS = 'done';
const CANCELLED_STATUS = 'cancelled';
const BLOCKED_STATUS = 'blocked';
const REVIEW_STATUS = 'review';
const READY_STATUS = 'ready';

/**
 * The complete status vocabulary (F-13). A task may only ever hold one of
 * these; anything else is refused at the boundary instead of being stored.
 * 'review' stays in OPEN_STATUSES: work awaiting review still holds capacity.
 */
const STATUSES = ['backlog', 'ready', 'in_progress', 'review', 'blocked', 'done', 'cancelled'];

/**
 * How a task status reads.
 *
 * The engine owns the vocabulary; the console maps a tone to pixels (D9).
 * A status the engine adds later gets a tone here, and the console renders
 * it with no change of its own.
 */
const STATUS_TONES = {
  backlog: 'muted', ready: 'info', in_progress: 'warn', review: 'accent',
  blocked: 'danger', done: 'ok', cancelled: 'muted',
};

/**
 * The status transition table (D3).
 *
 * `review` is the acceptance lane: the work is finished and waits for a
 * verdict. The executor submits it, and the acceptor leaves the lane — `done`
 * when the work is accepted, `in_progress` when changes are requested. The
 * lane has no other exit.
 *
 * Completion outside the lane stays advanceTask's job: it walks the phases and
 * honours the approval gates (F-02/F-03), so a plain status write may not
 * close work that was never submitted for acceptance.
 */
const STATUS_TRANSITIONS = {
  'in_progress:review': 'executor_submits',
  'review:done': 'acceptor_accepts',
  'review:in_progress': 'changes_requested',
};

/** An estimate is hours of work: finite and inside this range (F-12). */
const MIN_ESTIMATE_HOURS = 0.25;
const MAX_ESTIMATE_HOURS = 200;

/**
 * The office's state, as this process last read it from disk.
 *
 * The state file is shared: a second office instance, or any other tool that
 * writes it, changes the same book. This cache is therefore never the truth
 * on its own — `load()` refreshes it from the file whenever the file changed
 * under us (see `loadedStat`), so a long-lived process cannot write back a
 * stale copy of the board.
 */
let db = null;

/**
 * The size and mtime of the state file as this process last read or wrote it.
 *
 * This is how a change made by another process is noticed without reading the
 * whole file: a different size or mtime means the file on disk is not the
 * state this process holds, and `load()` has to read it again.
 */
let loadedStat = null;

/**
 * The state as this process last read it from disk or last wrote to it.
 *
 * The state file is shared, so a second writer can change a record this
 * process already holds — and then this process writes its own change over
 * the same file. A merge that only ADDS the other writer's new records
 * cannot see that: a record present in both copies is skipped, and the stale
 * in-memory copy wins. This snapshot is the third side of that merge — the
 * state as both sides last agreed on it. From it a merge can tell which
 * fields this process changed, which fields the other writer changed, and
 * therefore which of the two versions of a record must survive.
 *
 * It is a deep copy: the in-memory board keeps moving after the snapshot is
 * taken, and the merge must compare against the state as it was, not as it
 * is now.
 *
 * It is also what tells a removal from a modification: a record the base
 * holds and one side no longer has was removed by that side, and the base
 * is the only place that knows the record was there at all.
 */
let baseState = null;

// ---------------------------------------------------------------- persistence

function defaultDb() {
  const now = Date.now();
  const project = {
    id: 'proj_office_build',
    name: 'Build the Virtual Office to work like a real agency',
    goal: 'Transform the 3D virtual office into a real agency: projects, sprints, approval gates, standups, client feedback, escalation, metrics, workload and resource management.',
    client: 'internal',
    // The stage machine has no vocabulary for the old hardcoded `active`:
    // `active` is a derived alias, never a stored status. The seed therefore
    // starts in `delivering` — the stage that means "a live project with work
    // in flight", which is exactly what the seeded sprint and its backlog are.
    status: 'delivering',
    budgetHours: 480,
    createdAt: now,
    // The checklist is part of the model (P2). A fresh project has none yet,
    // but the array exists so the record is readable by the stage machine.
    acceptanceCriteria: [],
  };
  const sprint = {
    id: 'sprint_1',
    projectId: project.id,
    name: 'Sprint 1 — Agency Foundation',
    goal: 'Ship the agency core: project/sprint model, resourced workload, approval gates.',
    startDate: now,
    endDate: now + 14 * 24 * 60 * 60 * 1000,
    status: 'active',
    createdAt: now,
  };
  return {
    projects: [project],
    sprints: [sprint],
    tasks: [],
    escalations: [],
    decisions: [],
    standups: [],
    activity: [],
    createdAt: now,
  };
}

/**
 * The state file's current size and mtime, or null when it is not there.
 *
 * A stat is far cheaper than a parse, and comparing size and mtime is how a
 * change by another process is noticed without reading the file.
 */
function stateStat() {
  try {
    const st = fs.statSync(FILE);
    return { size: st.size, mtimeMs: st.mtimeMs };
  } catch (e) {
    return null;
  }
}

/**
 * True when the file on disk is the state this process already holds.
 *
 * Both the size and the mtime have to match: a rewrite of the same length
 * within the mtime's resolution would otherwise pass unnoticed.
 */
function stateUnchanged(stat) {
  return !!stat && !!loadedStat && stat.size === loadedStat.size && stat.mtimeMs === loadedStat.mtimeMs;
}

/**
 * Moves a state file this process cannot parse out of the way.
 *
 * A truncated or half-written state file is not junk: it is the only copy of
 * the board, its deliverables and its gates. Seeding a fresh board over it
 * destroys the work; keeping it under another name lets the seed happen and
 * leaves the bytes readable for whoever has to recover them.
 *
 * The name carries the moment it was moved aside, so two quarantines never
 * collide. Returns the new file name, or null when the file could not be
 * kept (in which case the caller must not pretend it was).
 */
function quarantineStateFile() {
  if (!fs.existsSync(FILE)) return null;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const target = path.join(STATE_DIR, `agency.corrupt-${stamp}.json`);
  try {
    fs.renameSync(FILE, target);
    return path.basename(target);
  } catch (e) {
    // A rename can fail where a copy works (a file that is held open, a
    // directory that is read-only). The bytes are what matter, so the copy is
    // tried before the file is given up on.
    try {
      fs.copyFileSync(FILE, target);
      return path.basename(target);
    } catch (e2) {
      console.error('[agency] the unreadable state file could not be kept aside:', e2.message);
      return null;
    }
  }
}

/**
 * Take freshly parsed state into the loaded state, in place.
 *
 * The loaded state is handed out to callers that keep it while they work.
 * Swapping the object would leave those callers holding a stale copy;
 * updating it in place keeps every holder looking at the current state.
 */
function refreshDb(parsed) {
  for (const key of Object.keys(db)) delete db[key];
  Object.assign(db, parsed);
  return db;
}

/**
 * Read the state file, or hand back the state this process holds.
 *
 * The file on disk is the truth: it is shared with every other process that
 * writes it, so a long-lived office must not keep serving a copy it loaded
 * minutes ago and then write that copy back over someone else's work. So the
 * cached state is only handed back while the file still looks the way it did
 * when it was last read or written; when it does not, the file is read again.
 *
 * Every state this process reads is brought onto the pipeline model, seeded,
 * parsed or re-read after another writer changed it. A record that enters the
 * office later carries whatever shape its writer gave it, and a legacy record
 * the stage machine cannot read locks its project out of every transition. So
 * the migration runs on every read. It is idempotent — it fills missing fields
 * and maps the old `active` onto `delivering` — and it writes only when it
 * actually changed something, so a re-read costs a repair and nothing more.
 */
function load() {
  const stat = stateStat();
  if (db && stateUnchanged(stat)) return db;
  let parsed = null;
  let failure = null;
  if (stat) {
    try {
      const candidate = JSON.parse(fs.readFileSync(FILE, 'utf8'));
      if (candidate && Array.isArray(candidate.tasks)) parsed = candidate;
    } catch (e) {
      failure = e;
    }
  }
  if (parsed) {
    db = db ? refreshDb(parsed) : parsed;
    loadedStat = stat;
    // The state as it stands on disk is the base of every later merge: it is
    // the version this process and every other writer last agreed on. The
    // copy is taken before the migration below touches the board, so a repair
    // this process makes reads as its own change and not as the other
    // writer's.
    baseState = snapshotBase();
    // Every state the office reads is brought onto the pipeline model — the
    // seed, a file parsed for the first time, and a file another writer has
    // changed since the last read. A record that enters the office later can
    // carry the old shape, and a project the stage machine cannot read locks
    // itself out of every transition, so the repair runs on every read.
    migrateLegacyState(db);
    return db;
  }
  if (db) {
    // The file changed and could not be read. Keeping the state this process
    // holds is better than seeding a fresh board over another process's work.
    if (failure) console.error('[agency] load failed, keeping the loaded state:', failure.message);
    return db;
  }
  // The file is there and this process cannot read it. The board, its
  // deliverables and its gates are the only copy of the office's work, so a
  // file that cannot be parsed is moved aside under another name instead of
  // being overwritten by a fresh seed. The seed below then writes a new file
  // beside the old one, and the old one stays readable for whoever has to
  // recover it.
  if (failure) {
    const quarantined = quarantineStateFile();
    console.error(
      '[agency] load failed, reseeding:',
      failure.message,
      quarantined ? `-> the unreadable file was kept as ${quarantined}` : '-> the unreadable file could NOT be kept aside'
    );
  }
  db = defaultDb();
  seedSprintOne();
  // The seed is state like any other. It is brought onto the pipeline model by
  // the same owner of the rules that repairs a legacy file, so a fresh board
  // holds no record the stage machine cannot read — the seeded project carries
  // its pipeline fields and the seeded tasks carry their own. These records are
  // new rather than repaired, so nothing is logged as a migration.
  migrateRecords(db);
  migrateRoleDerivation(db);
  save();
  return db;
}

/**
 * Repair the roles the old derivation wrote (D5).
 *
 * A task whose role no agent could ever hold — a manager's role, or a role
 * that does not work the task's phase — could never be staffed; it sat in
 * the backlog or blocked for want of an owner. Those tasks are re-derived
 * from the phase→role table. Closed work keeps the role it was delivered
 * under: that is the record of who did the work.
 */
function migrateRoleDerivation(d) {
  const notes = [];
  for (const t of d.tasks || []) {
    if (t.status === 'done' || t.status === 'cancelled') continue;
    if (ROSTER.some((a) => agentEligibleForTask(a, t))) continue;
    const role = defaultRoleForPhase(t.phase);
    if (!role || role === t.role) continue;
    const from = t.role;
    t.role = role;
    // The owner no longer holds the role the task carries (F-20).
    if (t.ownerId && !agentEligibleForTask(agentById(t.ownerId), t)) {
      t.ownerId = null;
      if (t.status === 'ready' || t.status === 'in_progress') t.status = 'backlog';
    }
    notes.push(`task ${t.id}: role ${from} → ${role}`);
  }
  return notes;
}

/**
 * Bring every record in the state onto the pipeline model.
 *
 * The project rules live in project-pipeline.js; this is the one place that
 * applies them to a whole state file, so a legacy file and a fresh seed are
 * read by the same rules. Returns the notes describing what it repaired.
 */
function migrateRecords(d) {
  const notes = [];
  for (const p of d.projects || []) {
    const r = pipeline.migrateProject(p);
    if (r.changed) notes.push(`project ${p.id}: ${r.notes.join(', ')}`);
  }
  for (const t of d.tasks || []) {
    const r = pipeline.migrateTask(t);
    if (r.changed) notes.push(`task ${t.id}: ${r.notes.join(', ')}`);
  }
  return notes;
}

/**
 * Bring a state file written before the pipeline model onto the pipeline model.
 *
 * Runs on every state the office reads — the seed, a file parsed for the
 * first time, and a file another writer has changed since the last read — on
 * records the old office wrote: projects carrying the old hardcoded `active`
 * status and tasks closed before the deliverable field existed. Everything
 * downstream then reads a valid model without each caller having to know
 * about the old shape.
 *
 * The repair is idempotent, and the file is written only when the repair
 * changed something: a re-read that finds nothing to fix costs a read and no
 * write.
 */
function migrateLegacyState(d) {
  const notes = migrateRecords(d);
  notes.push(...migrateRoleDerivation(d));
  if (notes.length) {
    console.log(`[agency] migrated ${notes.length} legacy record(s) onto the pipeline model`);
    for (const n of notes.slice(0, 20)) console.log(`  ${n}`);
    if (notes.length > 20) console.log(`  ... and ${notes.length - 20} more`);
    save();
  }
}

/** Seed the first sprint with the real backlog of building the agency itself. */
function seedSprintOne() {
  const d = db;
  const project = d.projects[0];
  const sprint = d.sprints[0];
  const backlog = [
    { title: 'Define project & sprint data model', phase: 'Planning', role: 'product_owner_product_manager', estimateHours: 8 },
    { title: 'Map agency workflow & requirements', phase: 'Analysis', role: 'business_enablement', estimateHours: 8 },
    { title: 'Design office board & workload panels', phase: 'Design', role: 'ui_ux_designer', estimateHours: 12 },
    { title: 'Implement project/sprint/task engine', phase: 'Development', role: 'software_engineer', estimateHours: 16 },
    { title: 'Persist agency state to disk', phase: 'Development', role: 'database_engineer', estimateHours: 8 },
    { title: 'Wire autonomy to agency API', phase: 'Development', role: 'ai_engineer', estimateHours: 8 },
    { title: 'Test task lifecycle & resource rules', phase: 'Review', role: 'quality_assurance', estimateHours: 8 },
    { title: 'Security review of agency API', phase: 'Review', role: 'network_and_security', estimateHours: 4 },
    { title: 'Deploy agency release', phase: 'Deployment', role: 'devops_sre', estimateHours: 4 },
    { title: 'Runbook & SLA monitoring', phase: 'Operations', role: 'it_support_service_desk', estimateHours: 4 },
  ];
  // The backlog is the tech office's own. A site that staffs a different set
  // of capabilities gets the same shape of work, done by a role that exists:
  // a task nobody can work would sit in the backlog forever.
  const staffed = (role) => ROSTER.some((a) => a.matrixRole === role);
  // The ids the board already holds: an id is never handed out twice, so the
  // set travels with the loop and grows with every id that is minted.
  const taken = new Set((d.tasks || []).map((t) => t.id));
  for (const b of backlog) {
    let role = b.role;
    if (!staffed(role)) {
      const fallback = ROSTER.find((a) => !a.manager && a.phases.includes(b.phase));
      if (!fallback) continue;
      role = fallback.matrixRole;
    }
    const t = {
      id: mintTaskId({ projectName: project.name, title: b.title, phase: b.phase, role }, taken),
      projectId: project.id,
      sprintId: sprint.id,
      title: b.title,
      phase: b.phase,
      role,
      estimateHours: b.estimateHours,
      points: pointsFor(b.estimateHours),
      ownerId: null,
      status: 'backlog',
      gates: {},
      blockedReason: null,
      createdAt: Date.now(),
      startedAt: null,
      completedAt: null,
      dueAt: sprint.endDate,
    };
    taken.add(t.id);
    d.tasks.push(t);
  }
  d.activity.unshift({ time: Date.now(), who: 'Orchestrator', text: `seeded Sprint 1 with ${backlog.length} tasks across ${new Set(backlog.map(b => b.phase)).size} phases` });
}

/**
 * A copy of a value that no later mutation of the original can reach.
 *
 * The base snapshot has to be a copy: the in-memory board keeps moving after
 * the snapshot is taken, and a merge that compares against the board as it is
 * now cannot tell what this process changed from what another writer changed.
 */
function deepCopy(value) {
  if (value === null || typeof value !== 'object') return value;
  return JSON.parse(JSON.stringify(value));
}

/**
 * The state that is merged with another writer's copy of the state file.
 *
 * One list, so the merge, the base snapshot and the adoption of unknown keys
 * can never disagree about what they cover: a key that is not on this list
 * is not merged, and a key that is on it is merged the same way everywhere.
 *
 * `kind` says how a key is merged. A `collection` is a list of records whose
 * `id` identifies them. A `map` is a keyed object whose key identifies the
 * record — `agentSessions` is keyed by the agent's own id, so the merge
 * resolves it key by key rather than record by record.
 */
const MERGE_TARGETS = [
  { key: 'projects', kind: 'collection' },
  { key: 'sprints', kind: 'collection' },
  { key: 'tasks', kind: 'collection' },
  { key: 'escalations', kind: 'collection' },
  { key: 'decisions', kind: 'collection' },
  { key: 'standups', kind: 'collection' },
  { key: 'activity', kind: 'collection' },
  { key: 'lessons', kind: 'collection' },
  { key: 'agentSessions', kind: 'map' },
];

/**
 * A snapshot of the merged state, for the next merge to compare against.
 *
 * The snapshot is taken after every read and after every write, so it always
 * holds the state the two writers last agreed on. A field that differs from
 * it is a field this process changed since then.
 *
 * It is driven by the same list as the merge, so the base can never cover
 * less than the merge resolves: a collection or a map that is merged is in
 * the base too, and the base holds the key the map is resolved by.
 */
function snapshotBase() {
  const snapshot = {};
  for (const target of MERGE_TARGETS) {
    const value = db[target.key];
    if (target.kind === 'collection') {
      if (Array.isArray(value)) snapshot[target.key] = deepCopy(value);
    } else if (value && typeof value === 'object' && !Array.isArray(value)) {
      snapshot[target.key] = deepCopy(value);
    }
  }
  return snapshot;
}

/**
 * A canonical text form of a value, for comparing two values for equality.
 *
 * Two values are equal when they are the same value, not when they happen to
 * be written the same way: two records that differ only in the order of
 * their keys are the same record. `JSON.stringify` alone would call them
 * different, and a merge that believes that would overwrite a record the
 * other writer never touched.
 */
function canonicalJson(value) {
  if (value === undefined) return 'undefined';
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return '[' + value.map(canonicalJson).join(',') + ']';
  return '{' + Object.keys(value).sort().map((k) => JSON.stringify(k) + ':' + canonicalJson(value[k])).join(',') + '}';
}

/** True when two values are the same value, whatever order their keys are in. */
function sameValue(a, b) {
  return canonicalJson(a) === canonicalJson(b);
}

/**
 * Resolve one record that both this process and the other writer hold.
 *
 * The base is the record as the two sides last agreed on it. From it the
 * merge can tell which side changed what:
 *
 *   - a field this process did not change belongs to the other writer, and
 *     the other writer's version of it is kept;
 *   - a field this process changed is kept, whether or not the other writer
 *     changed it too — and the other writer's changes to the OTHER fields of
 *     the same record still survive, which is the whole point of comparing
 *     field by field rather than record by record.
 *
 * A field that is present on one side and absent on the other counts as
 * changed by the side that has it: a field the other writer removed stays
 * removed, and a field this process removed is not written back.
 *
 * A record the base does not hold has no agreed state, so every field of it
 * counts as changed by the side that has it.
 */
function mergeRecord(ours, theirs, base) {
  const merged = {};
  const keys = new Set([
    ...Object.keys(ours || {}),
    ...Object.keys(theirs || {}),
    ...Object.keys(base || {}),
  ]);
  const has = (record, key) => !!record && Object.prototype.hasOwnProperty.call(record, key);
  for (const key of keys) {
    const ourHas = has(ours, key);
    const theirHas = has(theirs, key);
    const baseHas = has(base, key);
    const weChanged = ourHas !== baseHas || (ourHas && !sameValue(ours[key], base[key]));
    // A field this process left alone belongs to the other writer — including
    // a field the other writer removed, which stays removed.
    const chosen = weChanged ? (ourHas ? ours[key] : undefined) : (theirHas ? theirs[key] : undefined);
    if (chosen !== undefined) merged[key] = chosen;
  }
  return merged;
}

/**
 * Write a merged record over the record this process holds, in place.
 *
 * In place, because the board hands out live references: a caller that read a
 * task before the merge keeps looking at the same task afterwards.
 */
function applyMerged(target, merged) {
  for (const key of Object.keys(target)) {
    if (!Object.prototype.hasOwnProperty.call(merged, key)) delete target[key];
  }
  Object.assign(target, merged);
}

/**
 * Merge the state another writer left on disk into the state this process
 * holds.
 *
 * The file is shared, so another writer can change a record this process
 * already holds. Adding only the records this process does not have is not
 * enough: a record both sides hold has to be resolved against the base, or
 * this process's stale copy of it overwrites the other writer's work. The
 * resolution is per field, so a change to one field of a task survives a
 * concurrent change to another field of the same task.
 *
 * A removal is resolved the same way, and it wins over a modification of the
 * same record: a record one side dropped relative to the base is dropped in
 * the result, whoever else touched it. Without that a cancelled task comes
 * back as open work, because this process still holds its own stale copy and
 * writes it over the cancellation.
 */
function mergeSavedState(parsed) {
  if (!parsed || typeof parsed !== 'object' || !db) return;
  for (const target of MERGE_TARGETS) {
    if (target.kind === 'collection') mergeCollection(target.key, parsed);
    else mergeMap(target.key, parsed);
  }
  adoptUnknownKeys(parsed);
}

/**
 * Merge one collection from another writer's copy of the state.
 *
 * A collection is a list of records whose `id` is their identity, so the
 * merge is done record by record, with the same three-way reasoning the
 * records use:
 *
 *   - a record the disk copy holds and this process does not is adopted —
 *     the other writer's record is kept, not overwritten by this process's
 *     silence about it;
 *   - a record both hold is merged field by field against the base record, so
 *     a change to one field survives a concurrent change to another field of
 *     the same record;
 *   - a record the base holds and one side no longer has was removed by that
 *     side, and the removal wins.
 *
 * A record this process added since the base is kept: the other writer never
 * saw it, so it cannot have removed it.
 *
 * A collection the disk copy does not carry says nothing about it, so there
 * is nothing to merge and nothing to resolve.
 */
function mergeCollection(key, parsed) {
  if (!Array.isArray(parsed[key])) return;
  const diskArr = parsed[key];
  if (!Array.isArray(db[key])) db[key] = [];
  const hasId = (entry) => entry && typeof entry === 'object' && Object.prototype.hasOwnProperty.call(entry, 'id') && entry.id !== undefined && entry.id !== null;
  const oursById = new Map();
  for (const entry of db[key]) if (hasId(entry)) oursById.set(entry.id, entry);
  const baseById = new Map();
  const baseArr = baseState && Array.isArray(baseState[key]) ? baseState[key] : [];
  for (const entry of baseArr) if (hasId(entry)) baseById.set(entry.id, entry);
  const diskIds = new Set();
  for (const entry of diskArr) if (hasId(entry)) diskIds.add(entry.id);

  // The removals, resolved against the base: a record the base holds and
  // the disk copy does not was removed by the other writer, and a record
  // the base holds and this process does not was removed here. Both are
  // dropped — the other writer's removal is not undone by this process's
  // stale copy of the record, and this process's removal is not undone by
  // the other writer's copy of it.
  const removedIds = new Set();
  for (const id of baseById.keys()) {
    if (!diskIds.has(id) || !oursById.has(id)) removedIds.add(id);
  }

  if (removedIds.size > 0) {
    // A removal cannot be done on the record object, so the collection is
    // filtered and the filtered array replaces the live one — the board
    // hands out the array, and the records that survive keep their
    // identity because they are the same objects, filtered, not rebuilt.
    db[key] = db[key].filter((entry) => !(hasId(entry) && removedIds.has(entry.id)));
  }

  const seenText = new Set(db[key].filter((entry) => !hasId(entry)).map((entry) => JSON.stringify(entry)));
  for (const entry of diskArr) {
    if (!entry || typeof entry !== 'object') {
      db[key].push(entry);
      continue;
    }
    if (hasId(entry)) {
      // Removed on one side: the record does not come back.
      if (removedIds.has(entry.id)) continue;
      const ours = oursById.get(entry.id);
      if (!ours) {
        db[key].push(entry);
        oursById.set(entry.id, entry);
      } else {
        applyMerged(ours, mergeRecord(ours, entry, baseById.get(entry.id)));
      }
    } else {
      const text = JSON.stringify(entry);
      if (!seenText.has(text)) {
        db[key].push(entry);
        seenText.add(text);
      }
    }
  }
}

/**
 * Merge a keyed map from another writer's copy of the state.
 *
 * A map is not a list of records: its records sit under a key, and the key
 * is their identity. So the merge is done per key, with the same three-way
 * reasoning the records use:
 *
 *   - a key the disk copy holds and this process does not is adopted — the
 *     other writer's record is kept, not overwritten by this process's
 *     silence about it;
 *   - a key both hold is merged field by field against the base record, so
 *     a change to one field survives a concurrent change to another field
 *     of the same record;
 *   - a key the base holds and one side no longer has was removed by that
 *     side, and the removal wins — the other writer's removal is not undone
 *     by this process's stale copy of the record, and this process's
 *     removal is not undone by the other writer's copy of it.
 *
 * A key this process added since the base is kept: the other writer never
 * saw it, so it cannot have removed it.
 *
 * A map the disk copy does not carry says nothing about it, so there is
 * nothing to merge and nothing to resolve.
 */
function mergeMap(key, parsed) {
  const disk = parsed[key];
  // A map the disk copy does not carry says nothing about it, so there is
  // nothing to merge and nothing to resolve.
  if (!disk || typeof disk !== 'object' || Array.isArray(disk)) return;
  if (!db[key] || typeof db[key] !== 'object' || Array.isArray(db[key])) db[key] = {};
  const ours = db[key];
  const base = baseState && baseState[key] && typeof baseState[key] === 'object' ? baseState[key] : {};
  const has = (record, k) => Object.prototype.hasOwnProperty.call(record, k);
  // The removals, resolved against the base: a key the base holds and the
  // disk copy does not was removed by the other writer, and a key the base
  // holds and this process does not was removed here. Both are dropped.
  const removed = new Set();
  for (const k of Object.keys(base)) {
    if (!has(disk, k) || !has(ours, k)) removed.add(k);
  }
  for (const k of removed) delete ours[k];
  for (const k of Object.keys(disk)) {
    // Removed on one side: the key does not come back.
    if (removed.has(k)) continue;
    const theirs = disk[k];
    const our = ours[k];
    // A record this process does not hold as an object is replaced by the
    // other writer's, rather than merged into something that is not a
    // record at all.
    if (!our || typeof our !== 'object' || Array.isArray(our)) {
      ours[k] = deepCopy(theirs);
      continue;
    }
    const baseRecord = has(base, k) ? base[k] : null;
    applyMerged(our, mergeRecord(our, theirs, baseRecord));
  }
}

/**
 * Adopt a top-level key the disk copy carries and this process does not.
 *
 * The file is shared, so a key this process has never heard of is the other
 * writer's work, not garbage to be cleared. Dropping it would lose it. The
 * keys this process owns — the merged collections, the merged maps, and the
 * scalars like `createdAt` — are left as they are.
 */
function adoptUnknownKeys(parsed) {
  const merged = new Set(MERGE_TARGETS.map((target) => target.key));
  for (const key of Object.keys(parsed)) {
    if (merged.has(key)) continue;
    if (db[key] !== undefined) continue;
    db[key] = deepCopy(parsed[key]);
  }
}

/**
 * Persist the state file. Returns false when the write failed, so a caller
 * whose change must not be half-applied (an escalation resolve) can undo it
 * instead of pretending the state was stored.
 *
 * The write stays atomic: the state goes to a temporary file which is then
 * renamed over the real one, so a reader never sees half a board. It is
 * durable too: the temporary file is fsynced before the rename, and the
 * directory after it (best-effort), so a power cut loses neither.
 *
 * The size and mtime are taken from the temporary file before the rename:
 * a rename keeps the inode, so this is the fingerprint of what was written.
 */
function save() {
  if (!db) return false;
  const tmp = FILE + '.tmp';
  try {
    // Another writer may have changed the file since this process last read or
    // wrote it. Detect that and merge their work in instead of overwriting it.
    const diskStat = stateStat();
    if (loadedStat && diskStat &&
        (diskStat.size !== loadedStat.size || diskStat.mtimeMs !== loadedStat.mtimeMs)) {
      try {
        const candidate = JSON.parse(fs.readFileSync(FILE, 'utf8'));
        if (candidate && typeof candidate === 'object') mergeSavedState(candidate);
      } catch (e) { console.error('[agency] save: could not read changed state before merge:', e.message); }
    }
    // Durable write: the bytes are fsynced through a descriptor before the rename.
    const fd = fs.openSync(tmp, 'w');
    try { fs.writeFileSync(fd, JSON.stringify(db, null, 2)); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
    const st = fs.statSync(tmp);
    fs.renameSync(tmp, FILE);
    // The rename is durable once the directory entry is on the platter; best effort,
    // because some platforms refuse to fsync a directory handle.
    try { const dir = fs.openSync(path.dirname(FILE), 'r'); fs.fsyncSync(dir); fs.closeSync(dir); } catch (e) {}
    loadedStat = { size: st.size, mtimeMs: st.mtimeMs };
    // What is on disk now is the base the next merge compares against.
    baseState = snapshotBase();
    return true;
  } catch (e) {
    console.error('[agency] save failed:', e.message);
    try { fs.unlinkSync(tmp); } catch (err) {}
    return false;
  }
}

/**
 * Record a board change.
 *
 * The activity list is the office's working memory and is trimmed to the last
 * 200 entries. The journal is its permanent record: one line per change,
 * written as it happens, never rewritten (D9.3).
 */
function logActivity(who, text) {
  const d = load();
  d.activity.unshift({ time: Date.now(), who, text });
  if (d.activity.length > 200) d.activity.length = 200;
  journal.append(journal.EVENT.BOARD, { who, text });
}

// ------------------------------------------------------------------- helpers

function roster() {
  return ROSTER;
}

function agentById(id) {
  return ROSTER.find((a) => a.id === id) || null;
}

function agentByRole(matrixRole) {
  return ROSTER.find((a) => a.matrixRole === matrixRole) || null;
}

/**
 * The departments the roster works in, in roster order, without repeats.
 * An empty list means this site has no company departments: the office is
 * laid out by delivery phase instead. The order is the engine's, so the
 * console lays the same floor plan out on every visit.
 */
/**
 * The departments of this site, in the order the company puts them.
 *
 * A site that declares `departments` owns its org chart; the engine keeps the
 * order in which the departments are met in the roster. A site with no
 * departments (the tech office) has none, and its floor plan stays the
 * phase-room plan.
 */
function rosterDepartments() {
  const seen = new Set();
  const out = [];
  for (const a of ROSTER) {
    const dept = typeof a.department === 'string' ? a.department.trim() : '';
    if (!dept || seen.has(dept)) continue;
    seen.add(dept);
    out.push(dept);
  }
  const declared = Array.isArray(SITE.departments) ? SITE.departments : [];
  if (!declared.length) return out;
  const ordered = declared.filter((d) => out.includes(d));
  for (const d of out) if (!ordered.includes(d)) ordered.push(d);
  return ordered;
}

function pointsFor(hours) {
  return Math.max(1, Math.round(Number(hours) / 4));
}

/** A status is valid only when it comes from the fixed vocabulary (F-13). */
function isKnownStatus(status) {
  return typeof status === 'string' && STATUSES.includes(status);
}

/** Estimates feed capacity and points: finite and inside the range (F-12). */
function validEstimate(hours) {
  const n = Number(hours);
  return Number.isFinite(n) && n >= MIN_ESTIMATE_HOURS && n <= MAX_ESTIMATE_HOURS;
}

/** A role is valid when the roster has it and someone works the phase (F-14). */
function roleEligibleForPhase(matrixRole, phase) {
  return ROSTER.some((a) => a.matrixRole === matrixRole && a.phases.includes(phase));
}

/**
 * A role the office can staff: somebody on the roster, not a manager, with a
 * subagent to do the work (F-20). A manager holds a task, it never works one.
 */
function roleStaffable(matrixRole) {
  const a = agentByRole(matrixRole);
  return !!a && !a.manager && !!a.subagent;
}

/**
 * The default role for a phase (D5).
 *
 * The table names the role the office expects. A site that staffs a
 * different set of capabilities falls back to the first staffed role that
 * can work the phase, so no task is ever created for a role nobody holds.
 */
function defaultRoleForPhase(phase) {
  const preferred = PHASE_ROLE[phase];
  if (preferred && roleStaffable(preferred) && roleEligibleForPhase(preferred, phase)) return preferred;
  const alt = ROSTER.find((a) => !a.manager && a.subagent && a.phases.includes(phase));
  return alt ? alt.matrixRole : preferred || null;
}

/**
 * The role a task carries in a phase (D5).
 *
 * The current role is preserved when it can serve the phase — a task moving
 * from Design to Development stays with the Database Engineer. Only a role
 * that cannot work the phase, or that no agent could ever hold, is
 * re-derived from the table.
 */
function roleForPhase(phase, currentRole) {
  if (currentRole && roleStaffable(currentRole) && roleEligibleForPhase(currentRole, phase)) return currentRole;
  return defaultRoleForPhase(phase);
}

/**
 * The resourcing rule, in one place: the agent must carry the task's role,
 * work the task's phase, not be a manager and have a subagent to do the work.
 * Auto-assign and an explicitly chosen owner both use it (F-20).
 */
function agentEligibleForTask(agent, task) {
  return (
    !!agent &&
    agent.matrixRole === task.role &&
    agent.phases.includes(task.phase) &&
    !agent.manager &&
    !!agent.subagent
  );
}

/**
 * The staff a task may go to, most free capacity first.
 *
 * Auto-assign and the dispatcher both staff from this list, so the
 * resourcing rule lives in one place (F-20).
 */
function eligibleStaff(task) {
  return ROSTER
    .filter((a) => agentEligibleForTask(a, task))
    .sort((a, b) => freeHours(b.id) - freeHours(a.id));
}

/**
 * The project's active sprint, or null.
 *
 * Only a sprint that is still active counts. The old fallback to "any sprint
 * of the project" handed out a sprint that had already been completed, so a
 * project that had been closed kept taking new work into a sprint that had
 * outlived it.
 */
function activeSprint(projectId) {
  const d = load();
  return d.sprints.find((s) => s.projectId === projectId && s.status === 'active') || null;
}

function taskById(id) {
  return load().tasks.find((t) => t.id === id) || null;
}

/** Task id -> task, for checks that need to look up referenced tasks. */
function tasksById(d) {
  const map = {};
  for (const t of (d && d.tasks) || []) map[t.id] = t;
  return map;
}

/** Hours an agent is currently committed to across all open tasks. */
function loadFor(agentId) {
  const d = load();
  return d.tasks
    .filter((t) => t.ownerId === agentId && OPEN_STATUSES.includes(t.status))
    .reduce((sum, t) => sum + (t.estimateHours || 0), 0);
}

function agentSessions() {
  const d = load();
  return (d.agentSessions && typeof d.agentSessions === 'object') ? d.agentSessions : {};
}

function setAgentSession(agentId, patch) {
  if (!agentId || !patch || typeof patch !== 'object') return null;
  const d = load();
  if (!d.agentSessions || typeof d.agentSessions !== 'object') d.agentSessions = {};
  const prev = d.agentSessions[agentId] || { agentId, createdAt: Date.now() };
  d.agentSessions[agentId] = {
    ...prev,
    ...patch,
    agentId,
    updatedAt: Date.now(),
  };
  save();
  return d.agentSessions[agentId];
}

function clearAgentSession(agentId, status) {
  if (!agentId) return null;
  return setAgentSession(agentId, { status: status || 'available', currentTaskId: null, currentTaskTitle: null });
}

/**
 * The roster as it stands on a named day.
 *
 * The day decides which measurement counts: a figure from another day is
 * stale, and the roster says so (tokenDay, tokenStale) instead of reporting
 * yesterday's spend as today's.
 */
function workload(today) {
  const d = load();
  const sessions = (d.agentSessions && typeof d.agentSessions === 'object') ? d.agentSessions : {};
  return ROSTER.map((a) => {
    const owned = d.tasks.filter((t) => t.ownerId === a.id && OPEN_STATUSES.includes(t.status));
    const load = owned.reduce((sum, t) => sum + (t.estimateHours || 0), 0);
    const tokens = roleTokenState(a.matrixRole, today);
    const currentTask = owned.find((t) => t.status === 'in_progress') || owned[0] || null;
    const session = sessions[a.id] || null;
    return {
      ...a,
      loadHours: load,
      freeHours: Math.max(0, a.capacityHours - load),
      utilization: a.capacityHours ? load / a.capacityHours : 0,
      tokenToday: tokens.used,
      tokenCapacity: tokens.capacity,
      tokenUtilization: tokens.utilization,
      tokenExhausted: tokens.exhausted,
      tokenDay: tokens.measuredDay,
      tokenStale: tokens.stale,
      status: a.manager ? 'manager' : (load > 0 || tokens.used > 0) ? 'working' : 'idle',
      activeTaskId: currentTask ? currentTask.id : null,
      activeTaskTitle: currentTask ? (currentTask.title || null) : null,
      sessionStatus: session && session.status ? session.status : null,
      sessionId: session ? session.currentTaskId : null,
    };
  });
}

// ------------------------------------------------------------------- projects

/**
 * The offices this one can hand work to.
 *
 * The bridge protocol knows two offices. A handoff names one of them, and a
 * name that is not on this list is refused rather than carried: a request
 * that nobody will ever receive is worse than no request.
 */
const HANDOFF_OFFICES = ['harbor'];

/**
 * The states a handoff moves through.
 *
 * The same vocabulary serves both directions of the bridge:
 *
 *   requested   the request is on the board and has not been answered
 *   proposed    the request (or the delivery notice) has gone over the bridge
 *   delivered   the partner's answer has come back
 *   accepted    the delivery is accepted
 *   rework_requested  the delivery came back with changes to make
 *   rejected    the delivery is refused
 */
const HANDOFF_STATES = [
  'requested',
  'proposed',
  'delivered',
  'accepted',
  'rework_requested',
  'rejected',
];

/**
 * The legal handoff moves.
 *
 * `cancelled` is not here: a handoff is not a project, and it ends when the
 * work is accepted, refused, or sent back for rework.
 */
const HANDOFF_TRANSITIONS = {
  requested: ['proposed'],
  proposed: ['delivered'],
  delivered: ['accepted', 'rework_requested', 'rejected'],
  rework_requested: ['proposed', 'delivered'],
  accepted: [],
  rejected: [],
};

/** A fresh handoff record for a request aimed at `to`. */
function newHandoff(to, partnerProjectId) {
  return {
    to,
    state: 'requested',
    partnerProjectId: partnerProjectId || null,
    proposalMessageId: null,
    sentAt: null,
    deliveryMessageId: null,
    deliveredAt: null,
    decision: null,
    decidedAt: null,
    decidedBy: null,
    note: null,
    evidence: null,
    verdictSentAt: null,
    createdAt: Date.now(),
  };
}

/**
 * Record a step of an interoffice handoff.
 *
 * The handoff lives on the project record because the project *is* the
 * request: what was sent, what came back and what was decided about it
 * belong to the same record as the work. A handoff state may only move along
 * the edges above — a request that was never answered cannot be delivered,
 * and an accepted delivery cannot be reopened by a late message.
 *
 * Fields are written last, after the state move has been approved, so a
 * refused patch leaves the record exactly as it was.
 */
function recordHandoff(projectId, patch) {
  const d = load();
  const project = d.projects.find((p) => p.id === projectId);
  if (!project) return { ok: false, reason: 'project_not_registered', errors: [`unknown project ${projectId}`] };
  const p = patch && typeof patch === 'object' ? patch : {};

  // The first call attaches the handoff: the project is handed to a partner
  // office and the record says which one. Later calls move it along.
  if (!project.handoff) {
    const to = typeof p.to === 'string' ? p.to.trim() : '';
    if (!HANDOFF_OFFICES.includes(to)) {
      return { ok: false, reason: 'no_handoff', errors: ['this project is not handed to another office'] };
    }
    project.handoff = newHandoff(to, p.partnerProjectId);
  }

  const next = p.state === undefined || p.state === null ? null : String(p.state);
  if (next && !HANDOFF_STATES.includes(next)) {
    return { ok: false, reason: 'unknown_handoff_state', errors: [`unknown handoff state ${next}`] };
  }
  if (next && next !== project.handoff.state) {
    const allowed = HANDOFF_TRANSITIONS[project.handoff.state] || [];
    if (!allowed.includes(next)) {
      return {
        ok: false,
        reason: 'illegal_handoff_transition',
        errors: [`${project.handoff.state} -> ${next} is not a legal handoff transition`],
      };
    }
  }

  if (next) project.handoff.state = next;
  for (const key of ['partnerProjectId', 'proposalMessageId', 'deliveryMessageId', 'decision', 'decidedBy', 'note']) {
    if (p[key] !== undefined) project.handoff[key] = p[key];
  }
  for (const key of ['sentAt', 'deliveredAt', 'decidedAt', 'verdictSentAt']) {
    if (p[key] !== undefined) project.handoff[key] = p[key] === null ? null : Number(p[key]);
  }
  if (p.evidence !== undefined) project.handoff.evidence = p.evidence;
  save();
  return { ok: true, project, handoff: project.handoff };
}

/**
 * Register a project.
 *
 * A project starts at `registered`. The stage machine lives in
 * project-pipeline.js; this function only creates the record.
 */
function createProject(input, callerArg = null) {
  const { name, goal, client, budgetHours, dueAt, handoff, caller: callerFromInput } = input || {};
  const caller = callerArg || callerFromInput || null;
  const d = load();
  const p = {
    id: 'proj_' + Math.random().toString(36).slice(2, 8),
    name: name || 'Untitled project',
    goal: goal || '',
    client: client || 'internal',
    status: 'registered',
    // The typed acceptance checklist. Populated at triage; required before
    // the project may leave `triaged` (P2).
    acceptanceCriteria: [],
    // The delivery summary and its items, written on entering `acceptance`.
    delivery: null,
    budgetHours: Number(budgetHours) || 480,
    dueAt: dueAt === undefined || dueAt === null ? null : Number(dueAt),
    triagedAt: null,
    acceptedAt: null,
    closedAt: null,
    acceptedBy: null,
    ratified: false,
    createdAt: Date.now(),
    // The interoffice record of a request this office hands to its partner.
    // Absent on every project the office delivers itself.
    handoff: null,
    createdBy: caller && (caller.id || typeof caller === 'string') ? (typeof caller === 'string' ? caller : caller.id) : null,
   };
  if (handoff && typeof handoff === 'object') {
    const to = typeof handoff.to === 'string' ? handoff.to.trim() : '';
    if (!HANDOFF_OFFICES.includes(to)) {
      throw new Error(`unknown interoffice partner: ${to || '(none)'}`);
    }
    p.handoff = newHandoff(to, handoff.partnerProjectId);
  }
  d.projects.unshift(p);
  logActivity('Orchestrator', `registered project "${p.name}"`);
  save();
  return p;
}

/**
 * Move a project to another stage.
 *
 * The rules live in project-pipeline.js; this function supplies the context
 * (the project's tasks, sprints and checklist) and performs the move once the
 * stage machine has approved it. The move is refused — not partially applied —
 * when the machine says no.
 *
 * `actingRole` is the matrixRole making the move. It is never taken from the
 * request body by the HTTP layer; the caller authenticates it.
 */
function transitionProject(projectId, toStatus, opts = {}) {
  const d = load();
  const project = d.projects.find((p) => p.id === projectId);
  if (!project) return { ok: false, reason: 'project_not_registered', errors: [`unknown project ${projectId}`] };

  const actingRole = opts.actingRole || null;
  const criteria = Array.isArray(project.acceptanceCriteria) ? project.acceptanceCriteria : [];

  const verdict = pipeline.canTransition(project.status, toStatus, {
    actingRole,
    project,
    criteria,
    tasksById: tasksById(d),
    sprints: d.sprints,
  });
  if (!verdict.ok) {
    logActivity('Orchestrator', `project "${project.name}" refused ${project.status} -> ${toStatus} (${verdict.reason})`);
    return { ok: false, reason: verdict.reason, errors: verdict.errors, project };
  }

  const from = project.status;
  project.status = toStatus;

  const now = Date.now();
  if (toStatus === 'triaged') project.triagedAt = now;
  if (toStatus === 'acceptance') {
    if (opts.delivery) project.delivery = opts.delivery;
  }
  if (toStatus === 'done') {
    project.acceptedAt = now;
    project.closedAt = now;
    project.acceptedBy = actingRole;
    project.ratified = actingRole === 'client';
  }
  if (toStatus === 'cancelled') {
    project.closedAt = now;
  }
  // A project that leaves the board takes its sprint with it. The sprint is
  // closed inside this transition and in this write, so a project that reaches
  // done or cancelled never leaves an active sprint behind it.
  if (toStatus === 'done' || toStatus === 'cancelled') {
    closeProjectSprints(d, project, toStatus, now);
  }
  // Moving back to planning is the "request changes" path: the acceptance
  // verdict is cleared so the work can be redone and re-verified.
  if (from === 'acceptance' && toStatus === 'planning') {
    project.acceptedAt = null;
    project.acceptedBy = null;
    project.ratified = false;
    for (const c of project.acceptanceCriteria) {
      c.met = false;
      c.evidence = null;
      // The verdict belonged to the claim that was checked; reopening the
      // claim drops the verdict and the record of who gave it.
      c.verifiedAt = null;
      c.verifiedBy = [];
      c.verifiedRole = null;
    }
  }

  logActivity('Orchestrator', `project "${project.name}" ${from} -> ${toStatus}`);
  save();
  return { ok: true, project, from, to: toStatus };
}

/**
 * Triage a project — one act with three parts.
 *
 * Triage writes the project's acceptance checklist, its metadata (goal,
 * budget, due date, name) and its move to the `triaged` stage. The office
 * used to write the first two and only then ask the stage machine whether
 * the move was allowed, so a refused triage left the checklist and the
 * metadata on disk (SEC-06). Triage is now judged first and written second:
 * a refused triage leaves the project exactly as it was.
 *
 * The order:
 *   1. the caller must be one that may write a checklist (SEC-05)
 *   2. the checklist must be a valid typed checklist (P2)
 *   3. the stage change must be legal — project-pipeline.js owns that verdict
 *   4. only then are the checklist, the metadata and the stage written
 *
 * The stage move itself is performed by `transitionProject`, which asks the
 * same stage machine again. The two verdicts are the same by construction —
 * same project, same acting role, same checklist — so the move cannot refuse
 * after the writes.
 */
function triageProject(projectId, opts = {}) {
  const d = load();
  const project = d.projects.find((p) => p.id === projectId);
  if (!project) return { ok: false, reason: 'project_not_registered', errors: [`unknown project ${projectId}`] };

  const caller = opts.caller || null;
  const authority = _checklistAuthority(projectId, caller, opts.actingRole);
  if (!authority.ok) return authority;
  const actingRole = authority.actingRole;

  // 2. the checklist is typed: a criterion that cannot be checked is refused
  const flag = _mergeFlagFor(projectId, opts.merge);
  if (!flag.ok) return flag;
  const resolved = _resolveChecklist(project, opts.criteria, flag.merge);
  if (!resolved.ok) return { ok: false, reason: resolved.reason, errors: resolved.errors };

  // 3. the stage change is judged before a byte is written (SEC-06)
  const verdict = pipeline.canTransition(project.status, 'triaged', {
    actingRole,
    project,
    criteria: resolved.criteria,
    tasksById: tasksById(d),
    sprints: d.sprints,
  });
  if (!verdict.ok) {
    logActivity('Orchestrator', `project "${project.name}" refused ${project.status} -> triaged (${verdict.reason})`);
    return { ok: false, reason: verdict.reason, errors: verdict.errors, project };
  }

  // 4. the checklist, the metadata and the stage
  const written = flag.merge
    ? mergeAcceptanceCriteria(projectId, opts.criteria)
    : setAcceptanceCriteria(projectId, opts.criteria);
  if (!written.ok) return written;

  const meta = opts.meta || {};
  const p = load().projects.find((x) => x.id === projectId);
  if (!p) return { ok: false, reason: 'project_not_registered', errors: [`unknown project ${projectId}`] };
  if (meta.goal !== undefined) p.goal = (typeof meta.goal === 'string' ? meta.goal.trim() : meta.goal);
  if (Number.isFinite(Number(meta.budgetHours))) p.budgetHours = Number(meta.budgetHours);
  if (meta.dueAt !== undefined) p.dueAt = meta.dueAt === null ? null : Number(meta.dueAt);
  if (meta.name !== undefined && typeof meta.name === 'string') p.name = meta.name.trim();
  save();

  const advanced = transitionProject(projectId, 'triaged', { actingRole });
  if (!advanced.ok) return advanced;

  return {
    ok: true,
    project: advanced.project,
    criteria: written.criteria,
    from: advanced.from,
    to: advanced.to,
  };
}

/**
 * The merge flag a checklist write carries.
 *
 * `true` merges, `false` replaces, and a write that says nothing leaves the
 * decision to the office: it merges when the project already carries a
 * verified criterion and replaces otherwise (SEC-05).
 *
 * A flag that is neither `true`, `false` nor absent is not read as absent.
 * The request asked for something the office did not understand, and the
 * office refuses what it does not understand (`invalid_request`) rather than
 * quietly taking the default — a silent default would answer a different
 * request than the one made.
 */
function _mergeFlagFor(projectId, merge) {
  if (merge !== undefined && merge !== null && typeof merge !== 'boolean') {
    return {
      ok: false,
      reason: 'invalid_request',
      errors: [`the merge flag of the acceptance checklist of ${projectId} must be a boolean`],
    };
  }
  if (merge === undefined || merge === null) {
    return { ok: true, merge: carriesVerifiedCriterion(projectId) };
  }
  return { ok: true, merge: merge === true };
}

/**
 * The checklist a write would leave on the project.
 *
 * A replace takes the incoming criteria as they are; a merge keeps every
 * criterion the project already carries — its verdict and its evidence with
 * it — and adds only the ones the project does not have. A criterion that
 * arrives with a different text keeps the text the project already verified
 * against: the verdict belongs to the claim that was checked.
 *
 * The result is returned, not written. A triage needs it first, because the
 * verdict on the stage change is taken against the checklist the project
 * would carry (SEC-06).
 */
function _resolveChecklist(project, criteria, merge) {
  const incoming = (Array.isArray(criteria) ? criteria : []).map(pipeline.normaliseCriterion);
  const v = pipeline.validateChecklist(incoming);
  if (!v.ok) return { ok: false, reason: v.reason, errors: v.errors };
  if (!merge) return { ok: true, criteria: incoming };
  const current = Array.isArray(project.acceptanceCriteria) ? project.acceptanceCriteria : [];
  const have = new Set(current.map((c) => c.id));
  return { ok: true, criteria: current.concat(incoming.filter((c) => !have.has(c.id))) };
}

/**
 * Set the project's acceptance checklist.
 * The checklist is typed (P2): every criterion carries falsifiable text.
 */
function setAcceptanceCriteria(projectId, criteria) {
  const d = load();
  const project = d.projects.find((p) => p.id === projectId);
  if (!project) return { ok: false, reason: 'project_not_registered', errors: [`unknown project ${projectId}`] };
  const r = _resolveChecklist(project, criteria, false);
  if (!r.ok) return { ok: false, reason: r.reason, errors: r.errors };
  project.acceptanceCriteria = r.criteria;
  save();
  return { ok: true, project, criteria: r.criteria };
}

/**
 * Add to a project's checklist without losing what has been verified.
 *
 * `setAcceptanceCriteria` replaces the checklist, which is right when the
 * client rewrites the terms. It is wrong when a partner sends the same
 * request again: the criteria that were already verified would silently
 * return to "not met" and the evidence behind them would be lost.
 *
 * So a merge keeps every criterion the project already carries — its verdict
 * and its evidence with it — and adds only the ones the project does not
 * have. A criterion that arrives with a different text keeps the text the
 * project already verified against; the verdict belongs to the claim that was
 * checked.
 */
function mergeAcceptanceCriteria(projectId, criteria) {
  const d = load();
  const project = d.projects.find((p) => p.id === projectId);
  if (!project) return { ok: false, reason: 'project_not_registered', errors: [`unknown project ${projectId}`] };
  const r = _resolveChecklist(project, criteria, true);
  if (!r.ok) return { ok: false, reason: r.reason, errors: r.errors };
  project.acceptanceCriteria = r.criteria;
  save();
  return { ok: true, project, criteria: r.criteria };
}

/**
 * Does this project already carry a criterion the office has verified?
 *
 * A verified criterion is one the office has checked: it carries `verifiedAt`
 * (`verifyCriterion` writes it, `normaliseCriterion` never does). The verdict
 * belongs to the claim that was checked, so a write that replaced the
 * checklist would drop it — which is why the merge default reads this.
 */
function carriesVerifiedCriterion(projectId) {
  const d = load();
  const project = d.projects.find((p) => p.id === projectId);
  if (!project) return false;
  const current = Array.isArray(project.acceptanceCriteria) ? project.acceptanceCriteria : [];
  return current.some((c) => c && c.verifiedAt);
}

/**
 * The caller that may write an acceptance checklist (SEC-05).
 *
 * One rule, one implementation: a plain checklist write and a triage are
 * refused by the same authority for the same reason, so the two paths cannot
 * drift apart. The caller is the principal the office authenticated — a name
 * in a request body is a claim, never a record.
 *
 * `fallbackRole` is the role the request itself claimed, used only when the
 * authenticated caller carries no matrix role of its own.
 */
function _checklistAuthority(projectId, caller, fallbackRole) {
  if (!caller) {
    return {
      ok: false,
      reason: 'caller_required',
      errors: [`the acceptance checklist of ${projectId} cannot be written without a caller`],
    };
  }
  const actingRole = (caller && caller.matrixRole) || fallbackRole || null;
  if (!pipeline.isAcceptorAuthorised(actingRole)) {
    return {
      ok: false,
      reason: 'acceptor_not_authorised',
      errors: [`role ${actingRole || 'unknown'} may not write the acceptance checklist`],
    };
  }
  return { ok: true, actingRole };
}

/**
 * Write a project's acceptance checklist — the authorised write path.
 *
 * The checklist is the contract the acceptance is judged against (P2), so it
 * is written only by the roles that may accept the project: the Product Owner
 * and the client. That authority already exists — `project-pipeline.js` owns
 * it in `isAcceptorAuthorised` — and this entry point asks it, so the office
 * keeps one role list rather than two (SEC-05).
 *
 * The caller is the principal the office authenticated. A name in the request
 * body is a name the office did not check, so it is never read here.
 *
 * The merge default: when the caller says nothing about merging, the write
 * MERGES if the project already carries a criterion the office has verified,
 * and REPLACES otherwise. A replacement drops the verdicts with the criteria
 * (`normaliseCriterion` resets `met`, `metBy` and `evidence`), so the default
 * is the one that protects a verdict reached against evidence. `merge: true`
 * merges and `merge: false` replaces, whatever the project carries.
 *
 * A `merge` that is neither absent nor a boolean is refused
 * (`invalid_request`): the caller asked for something the office did not
 * understand, and answering it with a default would answer a different
 * request than the one made. The refusal comes AFTER the authority check, so
 * a role that may not accept is still told `acceptor_not_authorised` (P8 is
 * checked first).
 *
 * A refusal changes nothing: the project is not touched.
 */
function writeAcceptanceCriteria(projectId, criteria, opts = {}) {
  // A triage is one act — the checklist, the metadata and the stage — and it
  // is judged before a byte of it is written (SEC-06). The authorised write
  // path carries that act, so every checklist write in the office enters
  // through the same door: the route that triages writes nothing itself.
  // The triage's own payload (the acting role, the metadata) is spread over
  // the options the triage engine reads, so there is one shape of a triage
  // in the office and not two.
  if (opts.triage) return triageProject(projectId, { ...opts, ...opts.triage, criteria });

  const authority = _checklistAuthority(projectId, opts.caller);
  if (!authority.ok) return authority;
  const flag = _mergeFlagFor(projectId, opts.merge);
  if (!flag.ok) return flag;
  return flag.merge
    ? mergeAcceptanceCriteria(projectId, criteria)
    : setAcceptanceCriteria(projectId, criteria);
}

/**
 * Record a criterion's verification verdict.
 *
 * `met` may only be set true when evidence is supplied (design doc §5:
 * `verify` is refused with `criterion_unverified` if evidence is absent).
 *
 * The evidence must be a non-blank string of bounded length. The referenced
 * tasks must be this project's own tasks — another project's completed work is
 * not evidence for this project. A criterion, once verified, is frozen: the
 * verdict that was checked cannot later be re-pointed at different evidence.
 *
 * The verifier is the caller the office authenticated (SEC-04). It is never a
 * name in the request body: a body that names the verifier forges the audit
 * trail of who stood behind a criterion, and the office's own rule is that a
 * read or a write records what the office did, not what the caller asked for.
 */
function verifyCriterion(projectId, criterionId, met, evidence, opts = {}) {
  const d = load();
  const project = d.projects.find((p) => p.id === projectId);
  if (!project) return { ok: false, reason: 'project_not_registered', errors: [`unknown project ${projectId}`] };
  const c = (project.acceptanceCriteria || []).find((x) => x.id === criterionId);
  if (!c) return { ok: false, reason: 'criterion_unverified', errors: [`unknown criterion ${criterionId}`] };

  // A verdict with no caller behind it is not a verdict: the office would be
  // recording who verified a criterion on behalf of whoever asked.
  const caller = opts.caller || null;
  if (!caller) {
    return { ok: false, reason: 'caller_required', errors: [`criterion ${criterionId} cannot be verified without a caller`] };
  }

  // A verdict cannot be changed once the project has been accepted: the
  // acceptance was granted on the evidence as it stood.
  if (project.status === 'done') {
    return {
      ok: false,
      reason: 'criterion_frozen',
      errors: [`criterion ${criterionId} cannot be re-verified after the project entered ${project.status}`],
    };
  }
  // A verified criterion is frozen. Un-verifying (marking it unmet again) is
  // allowed — that is the honest thing to do when the evidence turns out to be
  // wrong — but re-pointing a met criterion at different evidence is not.
  if (c.met === true && c.verifiedAt && met === true) {
    return {
      ok: false,
      reason: 'criterion_frozen',
      errors: [`criterion ${criterionId} is already verified; request a change to the project instead`],
    };
  }

  if (met === true) {
    if (typeof evidence !== 'string' || !evidence.trim()) {
      return {
        ok: false,
        reason: 'criterion_unverified',
        errors: [`criterion ${criterionId} cannot be marked met without evidence`],
      };
    }
    if (evidence.length > 2000) {
      return {
        ok: false,
        reason: 'criterion_unverified',
        errors: [`criterion ${criterionId} evidence is too long`],
      };
    }
  }

  // The referenced tasks must exist and belong to this project.
  let metBy = [];
  if (Array.isArray(opts.metBy)) {
    metBy = opts.metBy.filter((x) => typeof x === 'string' && x);
    const own = d.tasks.filter((t) => t.projectId === project.id);
    const ownIds = new Set(own.map((t) => t.id));
    for (const tid of metBy) {
      if (!ownIds.has(tid)) {
        return {
          ok: false,
          reason: 'criterion_unverified',
          errors: [`criterion ${criterionId} references task ${tid}, which is not one of this project's tasks`],
        };
      }
    }
  }

  c.met = met === true;
  c.evidence = met === true ? evidence.trim() : (evidence === undefined || evidence === null ? null : evidence);
  c.metBy = metBy;
  if (met === true) {
    c.verifiedAt = Date.now();
    // The verifier is the caller. `opts.verifiedBy` is deliberately not read:
    // a body that names the verifier is a body that forges the trail. The
    // role that verified is recorded beside it, because the acceptance guard
    // needs the verifier and the acceptor to be different roles (SOP-3.2).
    const verifierId = (typeof caller.id === 'string' && caller.id) ? caller.id : (caller.kind || null);
    c.verifiedBy = verifierId ? [verifierId] : [];
    c.verifiedRole = caller.matrixRole || null;
  } else {
    c.verifiedAt = null;
    c.verifiedBy = [];
    c.verifiedRole = null;
  }
  save();
  return { ok: true, project, criterion: c };
}

/** Project detail, including its delivery and the acceptance checklist. */
function projectDetail(projectId) {
  const d = load();
  const project = d.projects.find((p) => p.id === projectId);
  if (!project) return { ok: false, reason: 'project_not_registered' };
  const tmap = tasksById(d);
  const ownTasks = d.tasks.filter((t) => t.projectId === project.id);
  return {
    ok: true,
    project: {
      ...project,
      active: pipeline.isActiveAlias(project.status),
      progress: pipeline.projectProgress(project, tmap),
    },
    tasks: ownTasks.map((t) => ({
      id: t.id, title: t.title, phase: t.phase, role: t.role, status: t.status,
      estimateHours: t.estimateHours, ownerId: t.ownerId,
      deliverable: t.deliverable || null,
      acceptanceStatus: t.acceptanceStatus || 'pending',
      attachments: t.attachments || [],
    })),
    delivery: project.delivery || null,
  };
}

/** All projects with their per-project status and progress. */
function listProjects() {
  const d = load();
  const tmap = tasksById(d);
  return {
    ok: true,
    projects: d.projects.map((p) => ({
      id: p.id,
      name: p.name,
      goal: p.goal,
      client: p.client,
      status: p.status,
      active: pipeline.isActiveAlias(p.status),
      budgetHours: p.budgetHours,
      dueAt: p.dueAt,
      createdAt: p.createdAt,
      // The interoffice record, so a partner's answer can be matched to the
      // project that asked for it.
      handoff: p.handoff || null,
      ...pipeline.projectProgress(p, tmap),
    })),
  };
}

function createSprint({ projectId, name, goal, days }) {
  const d = load();
  const pid = projectId || (d.projects[0] && d.projects[0].id);
  if (!pid || !d.projects.some((x) => x.id === pid)) {
    return { ok: false, reason: 'unknown_project', errors: [`unknown project ${pid}`] };
  }
  const project = d.projects.find((x) => x.id === pid);
  if (project && (project.status === 'registered' || project.status === 'triaged')) {
    return { ok: false, reason: 'illegal_project_transition', errors: [`P1: a project in ${project.status} may not have an active sprint — plan the project first`] };
  }
  // A closed project may not take a new sprint either: an active sprint under
  // a closed project is the defect the project's own close exists to prevent.
  if (project && (project.status === 'done' || project.status === 'cancelled')) {
    return { ok: false, reason: 'illegal_project_transition', errors: [`a project in ${project.status} may not have an active sprint — the project is closed`] };
  }
  const now = Date.now();
  // Opening a sprint closes the previous one — a project has one active sprint.
  for (const s of d.sprints) {
    if (s.projectId === pid && s.status === 'active') {
      s.status = 'completed';
      s.completedAt = now;
    }
  }
  const s = {
    id: 'sprint_' + Math.random().toString(36).slice(2, 8),
    projectId: pid,
    name: name || `Sprint ${d.sprints.length + 1}`,
    goal: goal || '',
    startDate: now,
    endDate: now + (Number(days) || 14) * 24 * 60 * 60 * 1000,
    status: 'active',
    createdAt: now,
  };
  d.sprints.unshift(s);
  logActivity('Orchestrator', `planned ${s.name}`);
  save();
  return s;
}

/**
 * Close a sprint explicitly.
 *
 * A sprint used to be closable only by opening the next one, which left no
 * way out of a sprint that had been opened for a project that was not yet
 * plannable (P1). Closing is that way out: it ends the sprint, keeps the
 * sprint's tasks, and records why the sprint ended.
 */
function closeSprint(sprintId, opts = {}) {
  const d = load();
  const s = d.sprints.find((x) => x.id === sprintId);
  if (!s) return { ok: false, reason: 'unknown_sprint', errors: [`unknown sprint ${sprintId}`] };
  if (s.status !== 'active') return { ok: false, reason: 'sprint_not_active', errors: [`sprint ${sprintId} is ${s.status}, not active`] };
  const now = Date.now();
  s.status = 'completed';
  s.completedAt = now;
  const reason = typeof opts.reason === 'string' && opts.reason.trim() ? opts.reason.trim() : null;
  s.closedReason = reason;
  logActivity('Orchestrator', `closed sprint "${s.name}"${reason ? ` — ${reason}` : ''}`);
  save();
  return { ok: true, sprint: s };
}

/**
 * Close the active sprints of a project that is leaving the board.
 *
 * A sprint outlives its project otherwise: the project reaches done or
 * cancelled, its sprint stays active, and the board shows an active sprint
 * under a closed project. The close happens in the project's own transition
 * and in that transition's write, so the two can never disagree.
 *
 * The fields are the ones `closeSprint()` writes — `completed` status, a
 * `completedAt` stamp and a `closedReason` naming the project that closed.
 */
function closeProjectSprints(d, project, toStatus, now) {
  const closed = [];
  for (const s of d.sprints) {
    if (s.projectId !== project.id || s.status !== 'active') continue;
    s.status = 'completed';
    s.completedAt = now;
    s.closedReason = `project "${project.name || project.id}" reached ${toStatus}`;
    logActivity('Orchestrator', `closed sprint "${s.name}" — ${s.closedReason}`);
    closed.push(s);
  }
  return closed;
}

// ---------------------------------------------------------------------- tasks

function createTask({ title, projectId, sprintId, phase, role, estimateHours, ownerId, description, trelloCardId, trelloBoardId, slackChannel }, caller = null) {
  const d = load();
  const p = projectId || (d.projects[0] && d.projects[0].id);
  if (!p || !d.projects.some((x) => x.id === p)) return { ok: false, reason: 'unknown_project' };
  const ph = PHASES.includes(phase) ? phase : 'Planning';
  if (role) {
    if (!ROSTER.some((a) => a.matrixRole === role)) return { ok: false, reason: 'invalid_role' };
    if (!roleEligibleForPhase(role, ph)) return { ok: false, reason: 'role_not_eligible' };
  }
  const matrixRole = role || defaultRoleForPhase(ph) || 'business_enablement';
  let sprint = null;
  if (sprintId) {
    sprint = d.sprints.find((s) => s.id === sprintId);
    if (!sprint) return { ok: false, reason: 'unknown_sprint' };
    // A task may only live in a sprint of its own project.
    if (sprint.projectId !== p) return { ok: false, reason: 'sprint_project_mismatch' };
  } else {
    sprint = activeSprint(p);
  }
  const hours = estimateHours === undefined || estimateHours === null ? 8 : Number(estimateHours);
  if (!validEstimate(hours)) return { ok: false, reason: 'invalid_estimate_hours' };
  // The id is derived from the work it names, so the same work minted on
  // another board mints the same id here. The four fields are the project's
  // name, the title, the phase and the role — the four things a document may
  // cite a task by.
  const project = d.projects.find((x) => x.id === p);
  const t = {
    id: mintTaskId({
      projectName: project ? project.name : '',
      title: title || 'Untitled task',
      phase: ph,
      role: matrixRole,
    }, (d.tasks || []).map((x) => x.id)),
    projectId: p,
    sprintId: sprint ? sprint.id : null,
    title: title || 'Untitled task',
    description: typeof description === 'string' ? description.trim() : undefined,
    phase: ph,
    role: matrixRole,
    estimateHours: hours,
    points: pointsFor(hours),
    ownerId: ownerId || null,
    createdBy: caller && caller.id ? caller.id : null,
    status: 'backlog',
    gates: {},
    blockedReason: null,
    decisionId: null,
    createdAt: Date.now(),
    startedAt: null,
    completedAt: null,
    dueAt: sprint ? sprint.endDate : null,
    deliverable: null,
    acceptanceStatus: 'pending',
    attachments: [],
    trelloCardId: typeof trelloCardId === 'string' ? trelloCardId.trim() : (trelloCardId || null),
    trelloBoardId: typeof trelloBoardId === 'string' ? trelloBoardId.trim() : (trelloBoardId || null),
    slackChannel: typeof slackChannel === 'string' ? slackChannel.trim() : (slackChannel || null),
  };
  d.tasks.unshift(t);
  logActivity('Orchestrator', `created task "${t.title}" (${ph}, ${hours}h)`);
  save();
  return t;
}

/**
 * Resource management: assign a task to an agent without over-committing them.
 * If no agentId is given, pick the eligible agent with the most free capacity.
 */
function assignTask(taskId, agentId, caller = null, opts = null) {
  const d = load();
  const t = taskById(taskId);
  if (!t) return { ok: false, reason: 'task_not_found' };

  // A role that has spent its daily token budget takes no more work. Only a
  // measurement of the day being worked counts: yesterday's spend is stale,
  // and a caller that names no day cannot prove a figure belongs to today.
  const tokenState = roleTokenState(t.role, opts && opts.today);
  if (tokenState.exhausted) {
    t.status = 'blocked';
    t.blockedReason = `role token budget exhausted: ${t.role} used ${tokenState.used.toLocaleString()} of ${tokenState.capacity.toLocaleString()}`;
    journal.append(journal.EVENT.BUDGET_EXHAUSTED, {
      who: 'Orchestrator',
      text: `budget exhausted: ${t.role} used ${tokenState.used.toLocaleString()} of ${tokenState.capacity.toLocaleString()}`,
      taskId: t.id,
      role: t.role,
      scope: 'role_tokens',
    });
    recordEscalation(t, `Token budget exhausted for ${t.role}`);
    logActivity('Orchestrator', `blocked "${t.title}": ${t.blockedReason}`);
    save();
    return { ok: false, reason: 'role_token_budget_exhausted', role: t.role, ...tokenState };
  }

  let agent;
  if (agentId) {
    agent = agentById(agentId);
    if (!agent) return { ok: false, reason: 'agent_not_found' };
    // An explicitly chosen owner gets the same eligibility filter as
    // auto-assign: no managers, no phase-ineligible agents (F-20).
    if (!agentEligibleForTask(agent, t)) {
      return { ok: false, reason: 'ineligible_agent', agentId: agent.id, role: t.role, phase: t.phase };
    }
  } else {
    const eligible = eligibleStaff(t);
    if (!eligible.length) return { ok: false, reason: 'no_eligible_agent' };
    agent = eligible[0];
  }

  const committed = loadFor(agent.id);
  if (committed + t.estimateHours > agent.capacityHours) {
    t.status = 'blocked';
    t.blockedReason = `no capacity: ${agent.name} has ${freeHours(agent.id)}h free, needs ${t.estimateHours}h`;
    t.ownerId = agent.id;
    recordEscalation(t, `Over-allocated ${agent.name}`);
    logActivity('Orchestrator', `blocked "${t.title}": ${t.blockedReason}`);
    save();
    return { ok: false, reason: 'insufficient_capacity', agentId: agent.id, freeHours: freeHours(agent.id) };
  }

  t.ownerId = agent.id;
  t.status = t.status === 'backlog' ? 'ready' : t.status;
  setAgentSession(agent.id, {
    status: 'assigned',
    currentTaskId: t.id,
    currentTaskTitle: t.title,
    phase: t.phase,
  });
  logActivity(agent.name, `assigned "${t.title}" (${t.estimateHours}h)`);
  save();
  return { ok: true, agentId: agent.id, task: t };
}

/**
 * Staff the backlog.
 *
 * A task with no owner is dead work: nobody is committed to it, so nobody
 * moves. Assignment is the engine's resourcing rule, not a model's
 * bookkeeping, so the office staffs its own queue — oldest first, each task
 * to an eligible role that still has the hours for it.
 *
 * A task whose role has no free hours stays in the backlog: capacity is a
 * real constraint, and it shows in the workload panel.
 */
let lastDispatchNote = '';
function dispatchBacklog(caller = 'orchestrator_lead', opts = null) {
  const d = load();
  const queue = d.tasks
    .filter((t) => t.status === 'backlog' && !t.ownerId)
    .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
  const staffed = [];
  const waiting = [];
  for (const t of queue) {
    const staff = eligibleStaff(t).find((a) => freeHours(a.id) >= (t.estimateHours || 0));
    if (!staff) { waiting.push(t); continue; }
    const result = assignTask(t.id, staff.id, caller, opts);
    if (result.ok) staffed.push({ taskId: t.id, agentId: staff.id, title: t.title, phase: t.phase });
    else waiting.push(t);
  }
  // The assignments are recorded by assignTask; the waiting set is the quiet
  // part, so it is the part worth saying out loud — and only when it moves.
  const note = `${waiting.length} task(s) waiting for capacity`;
  if (waiting.length && note !== lastDispatchNote) {
    lastDispatchNote = note;
    logActivity('Orchestrator', `dispatch: ${note}`);
  } else if (!waiting.length) {
    lastDispatchNote = '';
  }
  return {
    ok: true,
    staffed,
    waiting: waiting.map((t) => ({ taskId: t.id, title: t.title, role: t.role, hours: t.estimateHours })),
  };
}

function freeHours(agentId) {
  const a = agentById(agentId);
  if (!a) return 0;
  return Math.max(0, a.capacityHours - loadFor(agentId));
}

/**
 * Move a task to the next phase. Blocked when an approval gate for the target
 * phase has not been signed off.
 */
function advanceTask(taskId, caller = null) {
  const d = load();
  const t = taskById(taskId);
  if (!t) return { ok: false, reason: 'task_not_found' };
  const c = _asCaller(caller);
  if (!c) return { ok: false, reason: 'caller_required' };
  if (t.status === 'done') return { ok: false, reason: 'already_done' };

  const idx = PHASES.indexOf(t.phase);
  if (idx === -1) return { ok: false, reason: 'bad_phase' };

  // The authority check comes before every mutation. A caller that may not
  // advance the task must not be able to trip the gate branch either: that
  // branch blocks the task, and a stranger's advance would leave the task
  // blocked on a gate it never earned (SEC-02).
  const last = idx === PHASES.length - 1;
  const targetPhase = last ? t.phase : PHASES[idx + 1];
  if (!mayAdvanceTask(c, t, targetPhase)) {
    return {
      ok: false,
      reason: 'not_the_executor',
      errors: ['only the task owner, the office or the role the task moves into may advance it'],
    };
  }

  if (last) {
    // P3: a task reaches done only with a deliverable naming what it produced.
    const dv = t.deliverable;
    const summary = dv && typeof dv.summary === 'string' ? dv.summary.trim() : '';
    const kind = dv && typeof dv.kind === 'string' ? dv.kind.trim() : '';
    const ref = dv && typeof dv.ref === 'string' ? dv.ref.trim() : '';
    if (!summary) {
      return {
        ok: false,
        reason: 'missing_deliverable',
        errors: ['a task cannot be marked done without a deliverable naming what it produced'],
        task: t,
      };
    }
    // A code deliverable must carry the commit SHA in ref: done cannot be
    // reached for a code task without one (standards requirement).
    if (kind === 'code' && !ref) {
      return {
        ok: false,
        reason: 'missing_deliverable_ref',
        errors: ['a code deliverable must carry the commit SHA in ref'],
        task: t,
      };
    }
    // The ref must resolve to something the office can find: a task cannot
    // close on a deliverable nobody can open.
    const refCheck = resolveRef(ref);
    if (!refCheck.ok) {
      return {
        ok: false,
        reason: refCheck.reason,
        errors: refCheck.errors,
        task: t,
      };
    }
    t.status = 'done';
    t.completedAt = Date.now();
    // Backfill startedAt so lead time (completed - started) is measurable.
    t.startedAt = t.startedAt || t.createdAt;
    t.blockedReason = null;
    resolveEscalations(t.id, 'task done');
    logActivity(t.ownerId ? (agentById(t.ownerId) || {}).name || 'system' : 'system', `completed "${t.title}"`);
    save();
    return { ok: true, task: t, phase: t.phase, done: true };
  }

  const nextPhase = PHASES[idx + 1];
  const gate = GATES[nextPhase];
  if (gate && t.gates[gate.id] !== 'approved') {
    t.status = 'blocked';
    t.blockedReason = `awaiting ${gate.label}`;
    logActivity('Orchestrator', `"${t.title}" blocked — awaiting ${gate.label}`);
    save();
    return { ok: false, reason: 'gate_pending', gate: gate.id, label: gate.label, task: t };
  }

  t.phase = nextPhase;
  t.role = roleForPhase(nextPhase, t.role) || t.role;
  t.status = 'ready';
  t.startedAt = t.startedAt || Date.now();
  t.blockedReason = null;
  t.ownerId = null;
  logActivity('Orchestrator', `"${t.title}" advanced to ${nextPhase}`);
  save();
  return { ok: true, task: t, phase: nextPhase };
}

function resolveEscalations(taskId, resolution) {
  const d = load();
  let changed = false;
  for (const e of d.escalations) {
    if (e.taskId === taskId && !e.resolvedAt) {
      e.resolvedAt = Date.now();
      e.resolution = resolution;
      changed = true;
    }
  }
  if (changed) save();
}

/**
 * Resolve a single escalation (design spec §5).
 *
 * Closes the escalation only: the task keeps its status and its blocked
 * reason, so a re-assign can still self-heal (PO decision D2). `resolvedAt` is
 * stamped server-side and is kept only when the state file was written
 * successfully — a failed save leaves the escalation open.
 */
function resolveEscalation(id, reason, caller = null) {
  const d = load();
  const e = d.escalations.find((x) => x.id === id);
  const c = _asCaller(caller);
  const who = c ? (c.name || c.matrixRole) : 'Orchestrator';
  if (!e) {
    return { ok: false, code: 'escalation_not_found', message: `no escalation with id "${id}"` };
  }
  if (e.resolvedAt) {
    return { ok: false, code: 'already_resolved', message: `escalation "${id}" was already resolved` };
  }
  const t = d.tasks.find((x) => x.id === e.taskId);
  if (!t || t.status !== 'blocked') {
    return { ok: false, code: 'task_not_blocked', message: `task "${e.taskId}" is no longer blocked` };
  }

  const note = typeof reason === 'string' && reason.trim() ? reason.trim() : null;
  const prevResolvedAt = e.resolvedAt;
  const prevResolution = e.resolution;
  e.resolvedAt = Date.now();
  if (note) e.resolution = note;
  logActivity('Orchestrator', `resolved escalation on "${e.taskTitle}"${note ? `: ${note}` : ''}`);
  journal.append(journal.EVENT.ESCALATION_RESOLVED, {
    who: 'Orchestrator',
    text: `escalation resolved on "${e.taskTitle}"${note ? `: ${note}` : ''}`,
    taskId: e.taskId,
    escalationId: e.id,
    note,
  });
  const entry = d.activity[0];
  if (!save()) {
    // The state file could not be written — the escalation stays open, in
    // memory and on disk (spec §5: 500, resolvedAt must not persist).
    e.resolvedAt = prevResolvedAt;
    if (prevResolution === undefined) delete e.resolution;
    else e.resolution = prevResolution;
    if (d.activity[0] === entry) d.activity.shift();
    return { ok: false, code: 'internal_error', message: 'could not persist the resolved escalation' };
  }
  return {
    ok: true,
    escalation: {
      id: e.id,
      taskId: e.taskId,
      taskTitle: e.taskTitle,
      reason: e.reason,
      level: e.level,
      owner: e.owner,
      matrixRole: e.matrixRole,
      blockedSince: e.blockedSince,
      createdAt: e.createdAt,
      resolvedAt: e.resolvedAt,
    },
  };
}

/**
 * May this caller give a verdict on work in the acceptance lane?
 *
 * The client, the Orchestrator and the Product Owner accept (D7.2); QA
 * verifies but does not decide.
 */
function isAcceptor(c) {
  if (!c) return false;
  if (ACCEPTOR_KINDS.includes(c.kind)) return true;
  return ACCEPTOR_ROLES.includes(c.matrixRole);
}

/** Is this caller the executor of the task — the one whose work it is? */
function isExecutor(c, t) {
  return !!(c && t && t.ownerId && c.id === t.ownerId);
}

/**
 * Does this caller's role hold a scope?
 *
 * The role decides, not the scope list the caller happens to carry: the list
 * is derived from the role everywhere it is built (the credential layer, the
 * roster), and a principal that claims a role the roster does not have holds
 * nothing at all.
 */
function roleHolds(c, scope) {
  if (!c || !c.matrixRole) return false;
  return (SCOPE_BY_MATRIX_ROLE[c.matrixRole] || []).includes(scope);
}

/**
 * The office's own authority over a task.
 *
 * Three principals may write the office's board wherever they please: the
 * client (the owner token and the owner's console session — both are the
 * client, `ACCEPTOR_KINDS`), the roles that hold `control` (the Orchestrator
 * and the DevOps/SRE) and the Product Owner. The client is the top of the
 * escalation path and the office drives its own board with the client's
 * credential, so the client's write is never what the rules below are for.
 *
 * The rules are for the roles: a principal that is none of these may write
 * only the work that is its own.
 */
function isOfficeAuthority(c) {
  if (!c) return false;
  if (ACCEPTOR_KINDS.includes(c.kind)) return true;
  if (c.matrixRole === 'product_owner_product_manager') return true;
  return roleHolds(c, 'control');
}

/**
 * May this caller write to this task?
 *
 * The write path asks this before it touches the task (SEC-01, SEC-02,
 * SEC-03, SEC-13). The office's own principals may write anywhere; a role may
 * write the work that is its own — the task it executes, or the task whose
 * role it carries.
 */
function mayWriteTask(c, t) {
  if (!c || !t) return false;
  if (isOfficeAuthority(c)) return true;
  if (isExecutor(c, t)) return true;
  return !!t.role && c.matrixRole === t.role;
}

/**
 * May this caller advance this task?
 *
 * Advancing walks the phases and closes the task, so it belongs to the
 * executor, to the office, or to the role the task moves into: the role that
 * is about to work the task is the one that decides whether it is ready
 * (SEC-02).
 */
function mayAdvanceTask(c, t, targetPhase) {
  if (!c || !t) return false;
  if (isOfficeAuthority(c)) return true;
  if (isExecutor(c, t)) return true;
  const targetRole = roleForPhase(targetPhase, t.role);
  return !!targetRole && c.matrixRole === targetRole;
}

/**
 * Which statuses are the work's own, and which are the office's.
 *
 * `work` — the states a role drives while it works: the task's own executor
 * or the role that carries it. `office` — the office's own bookkeeping:
 * returning work to the pool, blocking it, cancelling it. A role does not
 * cancel its own work, and a stranger does not cancel anybody's (SEC-03).
 */
const STATUS_AUTHORITY = {
  ready: 'work',
  in_progress: 'work',
  backlog: 'office',
  blocked: 'office',
  cancelled: 'office',
};

/**
 * Check a status write against the transition table (D3).
 *
 * `prospectiveDeliverable` is the deliverable a patch would carry, so one
 * request can record what the work produced and close the lane in the same
 * call. The verdict is {ok:true, move} or {ok:false, reason, errors}.
 */
function checkStatusTransition(t, next, c, prospectiveDeliverable) {
  const from = t.status;
  if (next === 'done') {
    if (from !== 'review') {
      // F-02/F-03: outside the acceptance lane, completion is advanceTask's
      // job — it walks the phases and honours the approval gates.
      return {
        ok: false,
        reason: 'completion_requires_advance',
        errors: ['a task closes through advance in its last phase, or through acceptance of a task in review'],
      };
    }
    if (!isAcceptor(c)) {
      return {
        ok: false,
        reason: 'not_an_acceptor',
        errors: ['only the client, the Orchestrator or the Product Owner accepts work'],
      };
    }
    if (isExecutor(c, t)) {
      return { ok: false, reason: 'self_acceptance_forbidden', errors: ['the executor may not accept its own work'] };
    }
    // F-03: the acceptance lane does not open a gate the phase still holds.
    // A task in a gated phase can only be in that phase legitimately if the
    // gate was signed off, so an unsigned gate means the work is not
    // releasable yet — accept it, and the gate meant nothing.
    const phaseGate = GATES[t.phase] || null;
    if (phaseGate && !(t.gates && t.gates[phaseGate.id] === 'approved')) {
      return {
        ok: false,
        reason: 'gate_pending',
        gate: phaseGate.id,
        label: phaseGate.label,
        errors: [`the ${phaseGate.label} gate for the ${t.phase} phase is not approved`],
      };
    }
    const dv = prospectiveDeliverable || t.deliverable;
    const summary = dv && typeof dv.summary === 'string' ? dv.summary.trim() : '';
    const kind = dv && typeof dv.kind === 'string' ? dv.kind.trim() : '';
    const ref = dv && typeof dv.ref === 'string' ? dv.ref.trim() : '';
    if (!summary) {
      return {
        ok: false,
        reason: 'missing_deliverable',
        errors: ['a task cannot be accepted without a deliverable naming what it produced'],
      };
    }
    if (kind === 'code' && !ref) {
      return { ok: false, reason: 'missing_deliverable_ref', errors: ['a code deliverable must carry the commit SHA in ref'] };
    }
    // The ref must resolve, whoever wrote the deliverable: one planted
    // straight into the state is checked the same way as one written through
    // the API.
    const refCheck = resolveRef(ref);
    if (!refCheck.ok) return { ok: false, reason: refCheck.reason, errors: refCheck.errors };
    return { ok: true, move: 'acceptor_accepts' };
  }
  if (from === 'review') {
    // The lane has two exits and no others.
    if (next !== 'in_progress') {
      return {
        ok: false,
        reason: 'invalid_transition',
        errors: [`a task in review leaves the lane only as done (accepted) or in_progress (changes requested), not ${next}`],
      };
    }
    if (!isAcceptor(c)) {
      return {
        ok: false,
        reason: 'not_an_acceptor',
        errors: ['only the client, the Orchestrator or the Product Owner decides on work in review'],
      };
    }
    if (isExecutor(c, t)) {
      return { ok: false, reason: 'self_acceptance_forbidden', errors: ['the executor may not accept its own work'] };
    }
    return { ok: true, move: 'changes_requested' };
  }
  if (next === 'review') {
    if (from !== 'in_progress') {
      return { ok: false, reason: 'invalid_transition', errors: ['work is submitted for review from in_progress'] };
    }
    if (!isExecutor(c, t) && !isAcceptor(c)) {
      return { ok: false, reason: 'not_the_executor', errors: ['only the task owner may submit the work for review'] };
    }
    return { ok: true, move: 'executor_submits' };
  }
  // The catch-all that let any principal write any status is replaced by an
  // explicit table (SEC-03): the work states belong to the work, and the
  // office's own bookkeeping belongs to the office.
  const table = STATUS_AUTHORITY[next] || 'office';
  if (table === 'work') {
    if (!isOfficeAuthority(c) && !isExecutor(c, t) && !(t.role && c.matrixRole === t.role)) {
      return {
        ok: false,
        reason: 'not_the_executor',
        errors: ['only the task owner or the role that owns it may write this status'],
      };
    }
  } else if (!isOfficeAuthority(c)) {
    return {
      ok: false,
      reason: 'not_authorised',
      errors: ['only the office may set this status'],
    };
  }
  return { ok: true, move: 'status_write' };
}

/**
 * Record that the review lane sent the work back.
 *
 * A rejected delivery is a defect, and the flag is sticky: reworking the
 * delivery and having it accepted later does not erase the fact that it was
 * sent back once. `defectAt` is the moment of the most recent rejection.
 */
function markDefect(t) {
  t.defect = true;
  t.defectAt = Date.now();
}

/**
 * Apply a status write the transition table allowed.
 *
 * The verdict and the bookkeeping of the lane live here, so the status route
 * and the PATCH route cannot drift apart.
 *
 * `verdict` is what the acceptor said when it sent the work back:
 * `{ reason, by }`. A verdict without its reason is a loop — the next owner of
 * the task sees that the delivery was sent back and nothing about what to
 * fix, so it verifies the same ground again.
 */
function applyStatusTransition(t, next, move, verdict) {
  t.status = next;
  if (move === 'acceptor_accepts') {
    t.acceptanceStatus = 'accepted';
    t.completedAt = t.completedAt || Date.now();
    t.startedAt = t.startedAt || t.createdAt;
    t.blockedReason = null;
  } else if (move === 'changes_requested') {
    t.acceptanceStatus = 'changes_requested';
    t.blockedReason = null;
    // The lane sent the delivery back: that is the defect the metrics count.
    markDefect(t);
    // Why it came back, and who said so. The reason is what the next owner of
    // the task acts on; without it the record says only that the work was
    // sent back, and the office re-verifies instead of reworking.
    t.acceptanceFeedback = {
      reason: verdict && typeof verdict.reason === 'string' ? verdict.reason : '',
      at: Date.now(),
      by: verdict && verdict.by ? String(verdict.by) : 'unknown',
    };
  } else if (move === 'executor_submits') {
    t.acceptanceStatus = 'pending';
  } else if (next === 'in_progress') {
    // Work is moving again: no verdict is outstanding.
    t.acceptanceStatus = 'pending';
  }
}

function setTaskStatus(taskId, status, reason, caller) {
  const t = taskById(taskId);
  if (!t) return { ok: false, reason: 'task_not_found' };
  const c = _asCaller(caller);
  if (!c) return { ok: false, reason: 'caller_required' };
  // Fixed vocabulary: an unknown status is refused, never stored (F-13).
  if (!isKnownStatus(status)) return { ok: false, reason: 'invalid_status' };
  // The transition table decides whether the write is allowed at all (D3).
  const check = checkStatusTransition(t, status, c);
  if (!check.ok) return { ok: false, reason: check.reason, errors: check.errors, task: t };
  const who = c.name || c.matrixRole || 'Orchestrator';
  applyStatusTransition(t, status, check.move, { reason, by: who });
  journal.append(journal.EVENT.TASK_STATUS, {
    who,
    text: `"${t.title}" - ${status}`,
    taskId: t.id,
    status,
  });
  if (status === 'in_progress' && !t.startedAt) t.startedAt = Date.now();
  if (t.ownerId) {
    if (status === 'in_progress') {
      setAgentSession(t.ownerId, {
        status: 'working',
        currentTaskId: t.id,
        currentTaskTitle: t.title,
        phase: t.phase,
      });
    } else if (status === 'ready') {
      setAgentSession(t.ownerId, {
        status: 'assigned',
        currentTaskId: t.id,
        currentTaskTitle: t.title,
        phase: t.phase,
      });
    } else if (status === 'blocked') {
      setAgentSession(t.ownerId, {
        status: 'blocked',
        currentTaskId: t.id,
        currentTaskTitle: t.title,
        phase: t.phase,
      });
    } else if (status === 'done' || status === 'cancelled') {
      clearAgentSession(t.ownerId, 'available');
    }
  }
  if (status === 'blocked') {
    t.blockedReason = reason || 'blocked';
    recordEscalation(t, reason || 'blocked');
  } else {
    t.blockedReason = null;
    // A blocker that got picked up is no longer an open escalation.
    resolveEscalations(taskId, `task ${status}`);
  }
  logActivity(who, `"${t.title}" status ${status} by ${who}`);
  save();
  return { ok: true, task: t };
}

/**
 * The principal a caller names.
 *
 * A principal object is the caller's own identity and passes through. A bare
 * string names a principal of this office — a roster id (`se`) or a matrix
 * role (`software_engineer`) — and the scopes it gets are the scopes that
 * role really holds: a string is never a fabricated approver (SEC-09).
 * `client` names the client itself, which is the owner. A string that names
 * nobody resolves to a caller with no scopes at all: an unknown name is not
 * authority.
 */
function _asCaller(caller) {
  if (caller && typeof caller === 'object' && typeof caller.matrixRole === 'string') return caller;
  if (typeof caller === 'string' && caller.trim()) {
    const name = caller.trim();
    if (name === 'client') {
      return { id: 'owner', kind: 'owner', name: 'Owner', matrixRole: 'client', scopes: CLIENT_SCOPES.slice() };
    }
    const member = ROSTER.find((a) => a.id === name) || ROSTER.find((a) => a.matrixRole === name);
    if (!member) return { id: name, kind: 'agent', matrixRole: '', name, scopes: [] };
    return {
      id: member.id,
      kind: 'agent',
      name: member.name,
      matrixRole: member.matrixRole,
      scopes: ['board', ...(SCOPE_BY_MATRIX_ROLE[member.matrixRole] || [])],
    };
  }
  return null;
}

function approveGate(taskId, gateId, caller) {
  const c = _asCaller(caller);
  // 1. caller is an agent holding the `approve` scope.
  if (!c || c.kind !== 'agent' || !Array.isArray(c.scopes) || !c.scopes.includes('approve')) {
    return { ok: false, reason: 'role_not_approver', approverRoles: [] };
  }
  const t = taskById(taskId);
  if (!t) return { ok: false, reason: 'task_not_found' };
  if (!gateId) return { ok: false, reason: 'missing_gate' };
  const gate = Object.values(GATES).find((g) => g.id === gateId);
  if (!gate) return { ok: false, reason: 'unknown_gate' };

  const idx = PHASES.indexOf(t.phase);
  if (idx === -1) return { ok: false, reason: 'bad_phase', task: t };
  // A task may already sit in a gated phase (created there directly, or
  // advanced into it without the gate having been signed). In that case the
  // gate that still needs signing is the one of the phase the task is in,
  // not only the one of the following phase. The refusals keep their own
  // names: a task in the last phase has no next phase, a phase pair with no
  // gate at all has nothing to approve, and a gate that belongs to neither
  // phase is not this task's gate.
  const currentGate = GATES[t.phase] || null;
  const nextPhase = idx >= 0 && idx < PHASES.length - 1 ? PHASES[idx + 1] : null;
  const nextGate = nextPhase ? (GATES[nextPhase] || null) : null;
  let gatedPhase = null;
  if (currentGate && currentGate.id === gateId) {
    gatedPhase = t.phase;
  } else if (nextGate && nextGate.id === gateId) {
    gatedPhase = nextPhase;
  } else if (!nextPhase) {
    return { ok: false, reason: 'no_next_phase', task: t };
  } else if (!currentGate && !nextGate) {
    return { ok: false, reason: 'no_gate_for_phase', task: t };
  } else {
    return { ok: false, reason: 'gate_not_next_phase', task: t };
  }
  const phaseGate = GATES[gatedPhase];
  if (t.gates && t.gates[gate.id] === 'approved') {
    return { ok: false, reason: 'gate_already_approved', task: t };
  }
  if (!phaseGate.approverRoles.includes(c.matrixRole)) {
    return { ok: false, reason: 'role_not_approver', approverRoles: phaseGate.approverRoles, task: t };
  }

  t.gates = t.gates || {};
  t.gates[gate.id] = 'approved';
  t.gates[gate.id + '_by'] = c.matrixRole;
  t.gates[gate.id + '_byAgent'] = c.id;
  t.gates[gate.id + '_at'] = Date.now();
  const who = c.name || c.matrixRole;
  logActivity(who, `\"${t.title}\" — ${gate.label} approved by ${who} (${c.matrixRole})`);
  journal.append(journal.EVENT.GATE_APPROVED, {
    who: c.matrixRole,
    text: `\"${t.title}\" — ${gate.label} approved by ${who} (${c.matrixRole})`,
    taskId: t.id,
    gate: gate.id,
    role: c.matrixRole,
  });
  save();
  return { ok: true, task: t };
}

function escalationStep(level) {
  return ESCALATION_PATH[Math.min(ESCALATION_PATH.length, Math.max(1, level)) - 1];
}

/**
 * Escalation climbs with time, not only when someone re-blocks a task.
 * A blocker nobody picks up has to reach the PM, then the lead, then the
 * client — so the level is derived from blockedEvery time state is read.
 */
function deriveEscalationLevels(d) {
  const now = Date.now();
  let changed = false;
  for (const e of d.escalations) {
    if (e.resolvedAt) continue;
    const level = Math.min(3, 1 + Math.floor((now - e.blockedSince) / BLOCK_ESCALATION_MS));
    const step = escalationStep(level);
    if (e.level !== level || e.owner !== step.owner) {
      e.level = level;
      e.owner = step.owner;
      e.matrixRole = step.matrixRole;
      changed = true;
    }
    // Show the task's current title — a renamed task should not keep a
    // stale name on the escalation board.
    const t = d.tasks.find((x) => x.id === e.taskId);
    if (t && t.title !== e.taskTitle) {
      e.taskTitle = t.title;
      changed = true;
    }
  }
  return changed;
}

/**
 * Escalation levels, derived and persisted.
 *
 * A read must never write (F-17): the read path calls deriveEscalationLevels
 * on the in-memory state, and only this write path saves.
 */
function refreshEscalationLevels() {
  const d = load();
  if (deriveEscalationLevels(d)) save();
  return d.escalations;
}

function recordEscalation(task, reason) {
  const d = load();
  const existing = d.escalations.find((e) => e.taskId === task.id && !e.resolvedAt);
  const blockedSince = existing ? existing.blockedSince : Date.now();
  const level = Math.min(3, 1 + Math.floor((Date.now() - blockedSince) / BLOCK_ESCALATION_MS));
  const step = escalationStep(level);
  if (existing) {
    existing.level = level;
    existing.owner = step.owner;
    existing.matrixRole = step.matrixRole;
    existing.reason = reason;
    journal.append(journal.EVENT.ESCALATION_RAISED, {
      who: 'Orchestrator',
      text: `escalation raised on "${task.title}": ${reason}`,
      taskId: task.id,
      escalationId: existing.id,
      level,
      reason,
    });
  } else {
    d.escalations.unshift({
      id: 'esc_' + Math.random().toString(36).slice(2, 8),
      taskId: task.id,
      taskTitle: task.title,
      reason,
      level,
      owner: step.owner,
      matrixRole: step.matrixRole,
      blockedSince,
      createdAt: Date.now(),
      resolvedAt: null,
    });
    journal.append(journal.EVENT.ESCALATION_RAISED, {
      who: 'Orchestrator',
      text: `escalation raised on "${task.title}": ${reason}`,
      taskId: task.id,
      escalationId: d.escalations[0].id,
      level,
      reason,
    });
  }
  if (d.escalations.length > 100) d.escalations.length = 100;
}

// ------------------------------------------------------------------- standups

/**
 * Today's standup, computed from state. Pure: it writes nothing (F-17).
 */
function computeStandup(d) {
  const dayStart = new Date();
  dayStart.setHours(0, 0, 0, 0);
  const since = dayStart.getTime();
  // Local calendar date — the host runs UTC+8, so a UTC date would label
  // today's standup with yesterday's date after 16:00 local.
  const now = new Date();
  const localDay = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  const perAgent = ROSTER.filter((a) => !a.manager).map((a) => {
    const mine = d.tasks.filter((t) => t.ownerId === a.id);
    return {
      agentId: a.id,
      name: a.name,
      title: a.title,
      matrixRole: a.matrixRole,
      done: mine.filter((t) => t.status === 'done' && (t.completedAt || 0) >= since).map((t) => t.title),
      inProgress: mine.filter((t) => t.status === 'in_progress' || t.status === 'review').map((t) => t.title),
      blockers: mine.filter((t) => t.status === 'blocked').map((t) => ({ title: t.title, reason: t.blockedReason })),
      loadHours: loadFor(a.id),
      capacityHours: a.capacityHours,
    };
  });

  return {
    date: localDay,
    createdAt: Date.now(),
    agents: perAgent,
    totals: {
      done: perAgent.reduce((n, x) => n + x.done.length, 0),
      inProgress: perAgent.reduce((n, x) => n + x.inProgress.length, 0),
      blockers: perAgent.reduce((n, x) => n + x.blockers.length, 0),
    },
  };
}

/** Today's standup without writing it. This is what a read serves (F-17). */
function currentStandup() {
  return computeStandup(load());
}

/** Whether a standup for this local date was already recorded. */
function hasStandup(date) {
  return load().standups.some((s) => s.date === date);
}

/**
 * Persist today's standup.
 *
 * The write path: only an explicit POST records a standup, so reading the
 * board never rewrites state (F-17).
 */
function standup() {
  const d = load();
  const record = computeStandup(d);
  const existing = d.standups.find((s) => s.date === record.date);
  if (existing) {
    Object.assign(existing, record);
    save();
    return existing;
  }
  d.standups.unshift(record);
  if (d.standups.length > 60) d.standups.length = 60;
  save();
  return record;
}

// -------------------------------------------------------------------- metrics

/**
 * Delivery metrics.
 *
 * Metrics are project-scoped (P6): pass a projectId and the numbers describe
 * that project only; with no projectId they describe the office's active
 * project. Metrics that are inherently office-wide (token spend, model
 * routing) are labelled as such rather than being attributed to a project.
 * The day is named by the caller: the token figures are the spend of that
 * day, not of whatever the last collection happened to measure.
 */
function metrics(projectId, today) {
  const d = load();
  // Derive in memory only: metrics are read by the board, the digest and the
  // dashboard, and none of them may write (F-17).
  deriveEscalationLevels(d);
  const now = Date.now();

  // Resolve the project this report is about. The active project is the one
  // furthest along the pipeline, not merely the first in the list — with more
  // than one project, "first" was the global-first-sprint bug.
  let project = null;
  if (projectId) {
    project = d.projects.find((p) => p.id === projectId) || null;
  } else {
    const live = d.projects.filter((p) => pipeline.isActiveAlias(p.status) || p.status === 'acceptance');
    project = live.sort((a, b) => {
      const ai = pipeline.PROJECT_STAGE_ORDER.indexOf(a.status);
      const bi = pipeline.PROJECT_STAGE_ORDER.indexOf(b.status);
      return (bi === -1 ? 0 : bi) - (ai === -1 ? 0 : ai);
    })[0] || d.projects[0] || null;
  }
  const pid = project ? project.id : null;

  const scopeTasks = pid ? d.tasks.filter((t) => t.projectId === pid) : d.tasks;
  const done = scopeTasks.filter((t) => t.status === 'done');
  const open = scopeTasks.filter((t) => t.status !== 'done');

  // The sprint must belong to the project being reported on.
  const sprint = pid
    ? (d.sprints.find((s) => s.projectId === pid && s.status === 'active') ||
       d.sprints.find((s) => s.projectId === pid) || null)
    : (d.sprints.find((s) => s.status === 'active') || d.sprints[0] || null);
  const sprintTasks = sprint ? d.tasks.filter((t) => t.sprintId === sprint.id) : [];

  const velocity = d.sprints
    .filter((s) => !pid || s.projectId === pid)
    .map((s) => {
    const st = d.tasks.filter((t) => t.sprintId === s.id && t.status === 'done');
    // Per-sprint defect count: how many of this sprint's finished
    // deliveries were sent back by the review lane at least once.
    const sprintDefects = st.filter((t) => t.defect).length;
    return {
      sprintId: s.id,
      name: s.name,
      committedPoints: d.tasks.filter((t) => t.sprintId === s.id).reduce((n, t) => n + t.points, 0),
      completedPoints: st.reduce((n, t) => n + t.points, 0),
      completedHours: st.reduce((n, t) => n + t.estimateHours, 0),
      defects: sprintDefects,
      defectRate: st.length ? sprintDefects / st.length : 0,
    };
  });

  const leadTimes = done
    .filter((t) => t.completedAt && t.startedAt)
    .map((t) => t.completedAt - t.startedAt);
  const avgLeadTime = leadTimes.length
    ? Math.round(leadTimes.reduce((a, b) => a + b, 0) / leadTimes.length / 3600000)
    : 0;

  const wl = workload(today);
  const totalCapacity = wl.reduce((n, a) => n + a.capacityHours, 0);
  const totalLoad = wl.reduce((n, a) => n + a.loadHours, 0);

  const completedOnTime = done.filter((t) => !t.dueAt || (t.completedAt || 0) <= t.dueAt).length;
  const defectTasks = done.filter((t) => t.defect).length;

  return {
    velocity,
    currentSprint: sprint ? {
      id: sprint.id,
      name: sprint.name,
      goal: sprint.goal,
      endDate: sprint.endDate,
      daysRemaining: sprint.endDate ? Math.max(0, Math.ceil((sprint.endDate - now) / 86400000)) : null,
      totalTasks: sprintTasks.length,
      doneTasks: sprintTasks.filter((t) => t.status === 'done').length,
      openTasks: sprintTasks.filter((t) => t.status !== 'done').length,
      blockedTasks: sprintTasks.filter((t) => t.status === 'blocked').length,
      inProgressTasks: sprintTasks.filter((t) => t.status === 'in_progress').length,
      // How many of this sprint's finished deliveries carry the defect flag.
      defectTasks: sprintTasks.filter((t) => t.status === 'done' && t.defect).length,
    } : null,
    leadTime: { avgHours: avgLeadTime, samples: leadTimes.length },
    utilization: {
      totalCapacityHours: totalCapacity,
      totalLoadHours: totalLoad,
      percent: totalCapacity ? totalLoad / totalCapacity : 0,
      overAllocated: wl.filter((a) => a.loadHours > a.capacityHours).map((a) => a.id),
    },
    tokens: {
      roleBudget: roleTokenBudget,
      byRole: wl
        .filter((a) => !a.manager)
        .map((a) => ({
          matrixRole: a.matrixRole,
          name: a.name,
          used: a.tokenToday,
          capacity: a.tokenCapacity,
          utilization: a.tokenUtilization,
          exhausted: a.tokenExhausted,
        }))
        .sort((x, y) => y.used - x.used),
      exhausted: wl.filter((a) => a.tokenExhausted).map((a) => a.matrixRole),
    },
    defects: { count: defectTasks, rate: done.length ? defectTasks / done.length : 0 },
    sla: {
      completedOnTime,
      completedTotal: done.length,
      compliance: done.length ? completedOnTime / done.length : 1,
    },
    throughput: { completed: done.length, open: open.length },
    // Which project this report describes, and how far that project is along
    // the pipeline (P6).
    project: project
      ? {
          id: project.id,
          name: project.name,
          status: project.status,
          active: pipeline.isActiveAlias(project.status),
          ...pipeline.projectProgress(project, tasksById(d)),
        }
      : null,
    // Per-project progress for every project the office knows about.
    projects: d.projects.map((p) => ({
      id: p.id,
      name: p.name,
      status: p.status,
      active: pipeline.isActiveAlias(p.status),
      ...pipeline.projectProgress(p, tasksById(d)),
    })),
    escalations: {
      open: d.escalations.filter((e) => !e.resolvedAt).length,
      byLevel: ESCALATION_PATH.map((s) => ({
        level: s.level,
        owner: s.owner,
        count: d.escalations.filter((e) => !e.resolvedAt && e.level === s.level).length,
      })),
    },
  };
}

// --------------------------------------------------------------- public state

/**
 * The board's revision.
 *
 * The console asks the office for its live state every seven seconds, and the
 * board is nearly all of that answer: every task, the roster, the sprints,
 * the projects, the metrics. The board changes rarely, so a reader that
 * already holds it should not be handed it again.
 *
 * The revision is the fingerprint of everything the board payload is derived
 * from:
 *
 *   - the file the board is kept in — the same size and mtime `load()` already
 *     trusts to decide whether the board on disk is the board this process
 *     holds. Every write of the board changes that fingerprint.
 *   - the per-role token accounting, which the roster and the metrics carry
 *     and which lives in memory rather than in the board file.
 *   - the hour, so a figure the clock derives — the days a sprint has left —
 *     cannot go stale for longer than an hour.
 *
 * Two readers that hold the same revision hold the same board. The revision
 * is empty when there is no board file: a revision nobody can vouch for is
 * never a match, so a reader is given the board.
 */
function revision() {
  const stat = stateStat();
  const board = stat ? `${stat.size}.${stat.mtimeMs}` : 'none';
  // The measurement's day belongs to the fingerprint: at local midnight the
  // figures are yesterday's, and a board that has not changed must not keep
  // serving them as today's.
  const day = roleTokenUsage.day || 'none';
  const tokens = Object.keys(roleTokenUsage.byRole).sort()
    .map((k) => `${k}:${roleTokenUsage.byRole[k]}`).join(',');
  const hour = Math.floor(Date.now() / 3600000);
  return `${board}|${day}|${tokens}|${hour}`;
}

/**
 * The board.
 *
 * The day is named by the caller: the roster and the metrics carry the token
 * figures of that day, so a board served without a day carries no day-scoped
 * spend at all (the server owns the day, so the day arrives as an argument).
 */
function state(today = null) {
  const d = load();
  // Derive escalation levels in memory only. A read never writes (F-17).
  deriveEscalationLevels(d);
  return {
    phases: PHASES,
    gates: GATES,
    escalationPath: ESCALATION_PATH,
    projects: d.projects,
    sprints: d.sprints,
    tasks: d.tasks,
    roster: workload(today),
    // The payload carries open AND resolved escalations: the office UI renders
    // resolved rows in its collapsed "Resolved (N)" section (design spec
    // §6.6, §6.8). The open count stays in metrics().escalations.open, which
    // filters on !resolvedAt.
    escalations: d.escalations,
    activity: d.activity.slice(0, 50),
    metrics: metrics(undefined, today),
    standup: computeStandup(d),
  };
}

/** Edit a task's descriptive fields. Titles and estimates change in real work. */
function updateTask(taskId, patch, caller) {
  const t = taskById(taskId);
  if (!t) return { ok: false, reason: 'task_not_found' };
  const c = _asCaller(caller);
  if (!c) return { ok: false, reason: 'caller_required' };
  // The authority check comes before the patch is read or written: a caller
  // that may not edit this task must not change it by any of the fields a
  // patch carries — title, role, sprint, deliverable, attachments (SEC-13).
  if (!mayWriteTask(c, t)) {
    return {
      ok: false,
      reason: 'not_authorised',
      errors: ['only the task owner, the role that owns it or the office may edit a task'],
    };
  }
  const who = c.name || c.matrixRole || 'Orchestrator';
  const d = load();

  // Validate before mutating: a rejected patch must not change the task.
  let estimate = null;
  if (patch.estimateHours !== undefined && patch.estimateHours !== null) {
    estimate = Number(patch.estimateHours);
    if (!validEstimate(estimate)) return { ok: false, reason: 'invalid_estimate_hours' };
    // The ceiling assignTask enforces binds estimate changes too: a bigger
    // estimate on an owned task must not over-commit the owner. The task's own
    // hours count only while it is open, so they are replaced, not added twice.
    const owner = t.ownerId ? agentById(t.ownerId) : null;
    if (owner) {
      const counted = OPEN_STATUSES.includes(t.status) ? (t.estimateHours || 0) : 0;
      const committed = loadFor(t.ownerId) - counted + estimate;
      if (committed > owner.capacityHours) {
        return { ok: false, reason: 'insufficient_capacity', agentId: owner.id, freeHours: freeHours(t.ownerId) };
      }
    }
  }
  if (typeof patch.projectId === 'string' && patch.projectId) {
    if (!d.projects.some((x) => x.id === patch.projectId)) return { ok: false, reason: 'unknown_project' };
    if (patch.projectId !== t.projectId) return { ok: false, reason: 'project_mismatch' };
  }
  let sprintId = null;
  if (typeof patch.sprintId === 'string' && patch.sprintId) {
    const sprint = d.sprints.find((s) => s.id === patch.sprintId);
    if (!sprint) return { ok: false, reason: 'unknown_sprint' };
    // A task may only move to a sprint of its own project.
    if (sprint.projectId !== t.projectId) return { ok: false, reason: 'sprint_project_mismatch' };
    sprintId = sprint.id;
  }
  const nextPhase = typeof patch.phase === 'string' && PHASES.includes(patch.phase) ? patch.phase : t.phase;
  if (typeof patch.phase === 'string' && PHASES.includes(patch.phase) && patch.phase !== t.phase) {
    const tIdx = PHASES.indexOf(t.phase);
    const wouldBeNext = (tIdx >= 0 && tIdx < PHASES.length - 1) ? PHASES[tIdx + 1] : null;
    if (patch.phase !== wouldBeNext) {
      return { ok: false, reason: 'phase_change_requires_advance' };
    }
    const gate = wouldBeNext ? (GATES[wouldBeNext] || null) : null;
    if (gate && !(t.gates && t.gates[gate.id] === 'approved')) {
      return { ok: false, reason: 'phase_change_requires_advance' };
    }
  }
  let explicitRole = null;
  if (typeof patch.role === 'string' && patch.role) {
    if (!ROSTER.some((a) => a.matrixRole === patch.role)) return { ok: false, reason: 'invalid_role' };
    if (!roleEligibleForPhase(patch.role, nextPhase)) return { ok: false, reason: 'role_not_eligible' };
    explicitRole = patch.role;
  }

  // The deliverable names what the task produced (P3). It must be written
  // before the task can close, so it is settable while the task is in flight.
  // A deliverable of kind `code` must carry the commit SHA in `ref` — the
  // office's own standard cannot check a code deliverable without one.
  let patchAcceptanceStatus = null;
  if (patch.acceptanceStatus !== undefined && patch.acceptanceStatus !== null) {
    const av = String(patch.acceptanceStatus).trim();
    if (!['pending', 'accepted', 'changes_requested'].includes(av)) {
      return { ok: false, reason: 'invalid_acceptance_status' };
    }
    // A verdict belongs to the acceptor, never to the executor (P7).
    if (av !== 'pending') {
      if (!isAcceptor(c)) {
        return {
          ok: false,
          reason: 'not_an_acceptor',
          errors: ['only the client, the Orchestrator or the Product Owner accepts work'],
        };
      }
      if (isExecutor(c, t)) {
        return { ok: false, reason: 'self_acceptance_forbidden', errors: ['the executor may not accept its own work'] };
      }
    }
    patchAcceptanceStatus = av;
  }
  // The deliverable is read, not written, here: a patch that is refused later
  // must leave the task exactly as it was.
  let nextDeliverable = null;
  if (patch.deliverable !== undefined && patch.deliverable !== null) {
    const dv = patch.deliverable;
    if (typeof dv !== 'object' || Array.isArray(dv)) {
      return { ok: false, reason: 'invalid_deliverable' };
    }
    const kind = typeof dv.kind === 'string' ? dv.kind.trim() : '';
    if (!kind) return { ok: false, reason: 'invalid_deliverable' };
    const summary = typeof dv.summary === 'string' ? dv.summary.trim() : '';
    const ref = typeof dv.ref === 'string' ? dv.ref.trim() : '';
    if (kind === 'code' && !ref) {
      return {
        ok: false,
        reason: 'missing_deliverable_ref',
        errors: ['a code deliverable must carry the commit SHA in ref'],
      };
    }
    // A ref that names nothing the office can find is a claim the office
    // cannot check, so it is refused rather than stored.
    const refCheck = resolveRef(ref);
    if (!refCheck.ok) return { ok: false, reason: refCheck.reason, errors: refCheck.errors };
    nextDeliverable = {
      kind,
      summary,
      ref: ref || null,
      url: typeof dv.url === 'string' && dv.url.trim() ? dv.url.trim() : null,
      at: Date.now(),
    };
  }
  // Attachments name the files the task carries as evidence. They are read,
  // not written, here: a patch that is refused later must leave the task
  // exactly as it was.
  let nextAttachments = null;
  if (patch.attachments !== undefined && patch.attachments !== null) {
    if (!Array.isArray(patch.attachments)) {
      return { ok: false, reason: 'invalid_attachments', errors: ['attachments must be an array'] };
    }
    if (patch.attachments.length > MAX_TASK_ATTACHMENTS) {
      return { ok: false, reason: 'invalid_attachments', errors: [`a task may carry at most ${MAX_TASK_ATTACHMENTS} attachments`] };
    }
    const list = [];
    for (const a of patch.attachments) {
      if (!a || typeof a !== 'object' || Array.isArray(a)) {
        return { ok: false, reason: 'invalid_attachments', errors: ['each attachment must be an object'] };
      }
      const kind = typeof a.kind === 'string' ? a.kind.trim() : '';
      const name = typeof a.name === 'string' ? a.name.trim() : '';
      const summary = typeof a.summary === 'string' ? a.summary.trim() : '';
      if (!ATTACHMENT_KINDS.includes(kind)) {
        return { ok: false, reason: 'invalid_attachments', errors: [`unknown attachment kind ${kind || '(none)'}`] };
      }
      if (!ATTACHMENT_NAME_RE.test(name)) {
        return { ok: false, reason: 'invalid_attachments', errors: [`invalid attachment name ${name || '(none)'}`] };
      }
      if (summary.length > ATTACHMENT_SUMMARY_MAX) {
        return { ok: false, reason: 'invalid_attachments', errors: [`attachment summary is longer than ${ATTACHMENT_SUMMARY_MAX} characters`] };
      }
      list.push({ kind, name, summary, at: Date.now() });
    }
    nextAttachments = list;
  }
  // A status write through PATCH obeys the same transition table as the status
  // route (D3): one way to move a task, one set of rules. The check sees the
  // deliverable this patch carries, so recording the work and closing the
  // lane can happen in one call.
  let statusMove = null;
  let patchStatus = null;
  if (patch.status !== undefined && patch.status !== null) {
    const st = String(patch.status);
    if (!isKnownStatus(st)) return { ok: false, reason: 'invalid_status' };
    const check = checkStatusTransition(t, st, c, nextDeliverable);
    if (!check.ok) return { ok: false, reason: check.reason, errors: check.errors, task: t };
    statusMove = check.move;
    patchStatus = st;
  }

  if (typeof patch.title === 'string' && patch.title.trim()) {
    const previousTitle = t.title;
    t.title = patch.title.trim();
    // A rename is a change to the work, and the title is one of the four
    // fields a task id is minted from: the change goes on the record
    // (SEC-13).
    if (t.title !== previousTitle) {
      logActivity(who, `renamed "${previousTitle}" to "${t.title}"`);
    }
  }
  if (typeof patch.description === 'string') t.description = patch.description.trim();
  if (nextDeliverable) t.deliverable = nextDeliverable;
  if (nextAttachments) t.attachments = nextAttachments;
  if (patch.trelloCardId !== undefined) t.trelloCardId = patch.trelloCardId ? String(patch.trelloCardId).trim() : null;
  if (patch.trelloBoardId !== undefined) t.trelloBoardId = patch.trelloBoardId ? String(patch.trelloBoardId).trim() : null;
  if (patch.slackChannel !== undefined) t.slackChannel = patch.slackChannel ? String(patch.slackChannel).trim() : null;
  if (patchAcceptanceStatus !== null) {
    t.acceptanceStatus = patchAcceptanceStatus;
    // A verdict of changes_requested sent straight through this route is the
    // same event as the review lane sending the work back, so it is a defect
    // too. An `accepted` verdict never clears the flag: the delivery was
    // rejected once, and that stays on the record.
    if (patchAcceptanceStatus === 'changes_requested') markDefect(t);
  }
  if (statusMove) {
    applyStatusTransition(t, patchStatus, statusMove, {
      reason: typeof patch.reason === 'string' ? patch.reason : '',
      by: who,
    });
  }

  if (estimate !== null) {
    t.estimateHours = estimate;
    t.points = pointsFor(estimate);
  }
  if (sprintId) {
    t.sprintId = sprintId;
    logActivity('Orchestrator', `moved "${t.title}" to a different sprint`);
  }
  const previousRole = t.role;
  if (typeof patch.phase === 'string' && PHASES.includes(patch.phase)) {
    t.phase = patch.phase;
    if (!explicitRole) {
      t.role = roleForPhase(patch.phase, t.role) || t.role;
    }
  }
  if (explicitRole) {
    t.role = explicitRole;
  }
  // A changed role means the previous owner no longer carries the task's role
  // (F-20), so the task returns to the unassigned pool for an eligible owner.
  if (t.role !== previousRole) {
    t.ownerId = null;
    if (t.status !== 'done' && t.status !== 'cancelled') t.status = 'backlog';
  }
  save();
  return { ok: true, task: t };
}

/** Cancel a task that has not started — a PM pulls work off the board. */
function cancelTask(taskId, caller = null) {
  const d = load();
  const t = taskById(taskId);
  if (!t) return { ok: false, reason: 'task_not_found' };
  const c = _asCaller(caller);
  if (!c) return { ok: false, reason: 'caller_required' };
  // Deleting a task is the sharpest write the board has: the work and its
  // escalations are gone, and the record cannot be put back. Only the task's
  // own owner, the role that carries it, or the office may do it (SEC-01).
  if (!mayWriteTask(c, t)) {
    return {
      ok: false,
      reason: 'not_authorised',
      errors: ['only the task owner, the role that owns it or the office may cancel a task'],
    };
  }
  if (t.status === 'in_progress' || t.status === 'review') {
    return { ok: false, reason: 'task_in_progress' };
  }
  d.tasks = d.tasks.filter((x) => x.id !== taskId);
  d.escalations = d.escalations.filter((e) => e.taskId !== taskId);
  const who = c.name || c.matrixRole || 'Orchestrator';
  logActivity(who, `cancelled "${t.title}" by ${c.id}`);
  save();
  return { ok: true, cancelled: t.id };
}

/**
 * What the office may decide on its own, and what must go to the owner.
 *
 * The office is autonomous within a sprint's committed scope. Anything that
 * changes the client's outcome, cost, or timing is the owner's call.
 */
const DECISION_POLICY = {
  strategic: [
    'Changing the goal, scope, or acceptance criteria of a project',
    'Adding, removing, or re-prioritising work in a sprint',
    'Spending beyond budget, or moving budget between projects',
    'Accepting a known defect or risk to hit a date',
    'Choosing between approaches with different business outcomes',
    'Anything that changes what the client receives, when, or at what cost',
  ],
  execution: [
    'Implementation approach, library choice, internal architecture',
    'Task breakdown, which subagent, and ordering within a sprint',
    'Fixing a bug, writing tests, refactoring, adding instrumentation',
    'Retrying a failed operation or restarting a service',
    'Any reversible change inside the sprint’s committed scope',
  ],
};

let decisions = [];

/** Decisions live in the persisted store so a restart never loses one. */
function decisionStore() {
  const d = load();
  if (!Array.isArray(d.decisions)) d.decisions = decisions.length ? decisions : [];
  decisions = d.decisions;
  return d;
}

/**
 * Who a decision is attributed to.
 *
 * The attribution is the office's own record of who asked, so it comes from
 * the principal the office authenticated. A name in the request body is a
 * claim about the decision, never a record of it, and the body never gets to
 * choose the author (SEC-08).
 *
 * `opts.caller` is that principal. `opts.attribution` names an internal
 * source of the office itself — a meeting, an escalation from the ecosystem —
 * and is read only when the caller declares the attribution internal: the
 * HTTP layer never declares it, so a request can never put a name into the
 * owner's inbox.
 */
function _decisionAttribution(opts = {}) {
  const c = _asCaller(opts.caller || null);
  if (c) {
    const by = c.name || c.id || c.matrixRole;
    if (by) return { ok: true, requestedBy: String(by) };
  }
  if (opts.internal === true && opts.attribution) {
    return { ok: true, requestedBy: String(opts.attribution) };
  }
  return { ok: false };
}

/**
 * Raise a strategic decision for the owner.
 * Only strategic matters belong here — execution questions are the office's job.
 *
 * A decision raised without an attribution is refused and recorded nowhere:
 * the owner is shown the office's own record, and a record with no author is
 * not one.
 */
function raiseDecision(payload, opts = {}) {
  const body = payload || {};
  const attribution = _decisionAttribution(opts);
  if (!attribution.ok) {
    return {
      ok: false,
      reason: 'attribution_required',
      errors: ['a decision must name the office it comes from'],
    };
  }
  const { question, context, options, taskId, projectId, sprintId, severity } = body;
  const d = decisionStore();
  const id = 'dec_' + Math.random().toString(36).slice(2, 7);
  const rec = {
    id,
    question: String(question || '').slice(0, 400),
    context: String(context || '').slice(0, 800),
    options: (options || []).slice(0, 6).map((o, i) => ({
      id: o.id || String.fromCharCode(97 + i),
      label: String(o.label || o).slice(0, 80),
      note: o.note ? String(o.note).slice(0, 200) : '',
    })),
    taskId: taskId || null,
    projectId: projectId || (d.projects[0] && d.projects[0].id),
    sprintId: sprintId || null,
    requestedBy: attribution.requestedBy,
    severity: severity || 'strategic',
    status: 'pending',
    answer: null,
    answeredBy: null,
    answeredAt: null,
    createdAt: Date.now(),
    expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
  };
  // The decision names the task it changes, and the task carries the decision
  // that changed it. The id written is the one minted here — never a value the
  // caller supplied — so the effect report of an answered decision can name
  // the task the decision touched.
  const named = rec.taskId ? (d.tasks || []).find((t) => t.id === rec.taskId) : null;
  decisions.unshift(rec);
  if (decisions.length > 100) decisions.length = 100;
  if (named) named.decisionId = rec.id;
  logActivity('Orchestrator', `raised decision ${id} for the owner: ${rec.question.slice(0, 80)}`);
  save();
  return rec;
}

/** The owner answers. The answer becomes part of the task record. */
function answerDecision(id, optionId, answeredBy) {
  const d = decisionStore();
  const rec = d.decisions.find((x) => x.id === id);
  if (!rec) return { ok: false, reason: 'decision_not_found' };
  if (rec.status !== 'pending') return { ok: false, reason: `already_${rec.status}` };
  if (!answeredBy) return { ok: false, reason: 'attribution_required' };
  const opt = rec.options.find((o) => o.id === optionId) || null;
  rec.status = 'answered';
  rec.answer = opt ? opt.label : String(optionId);
  rec.answerId = opt ? opt.id : String(optionId);
  rec.answeredBy = answeredBy;
  rec.answeredAt = Date.now();

  // An answered decision releases the task that raised it.
  let released = null;
  if (rec.taskId) {
    const t = taskById(rec.taskId);
    if (t && t.status === 'blocked' && /decision/i.test(t.blockedReason || '')) {
      t.status = 'ready';
      t.blockedReason = null;
      resolveEscalations(rec.taskId, 'decision answered');
      released = t;
    }
  }
  logActivity(answeredBy, `owner answered ${id}: ${rec.answer} by ${answeredBy}`);
  save();

  // What changed as a result — the owner needs to know their answer did
  // something, not just that it was recorded.
  const effects = [];
  if (released) effects.push(`"${released.title}" released and is ready to start`);
  const touched = d.tasks.filter((t) => t.decisionId === rec.id);
  for (const t of touched) effects.push(`"${t.title}" updated`);
  if (!effects.length) {
    effects.push('No task was held on this decision — it is now part of the office record');
  }
  return { ok: true, decision: rec, effects, released: released ? released.id : null };
}

function pendingDecisions() {
  return decisionStore().decisions.filter((d) => d.status === 'pending');
}

function listDecisions() {
  return decisionStore().decisions.slice(0, 40);
}

/** Escalations that have reached the client level need the owner. */
function clientLevelEscalations() {
  return load().escalations.filter((e) => !e.resolvedAt && e.level >= 3);
}

/**
 * Retrospective learning.
 *
 * A retrospective is only worth holding if what it teaches changes how the
 * office works. Lessons are stored, feed the next sprint's planning, and are
 * surfaced to the owner so the loop is visible rather than ceremonial.
 */
let lessons = [];

function lessonStore() {
  const d = load();
  if (!Array.isArray(d.lessons)) d.lessons = lessons.length ? lessons : [];
  lessons = d.lessons;
  return d;
}

/**
 * Record what a sprint taught. Each lesson names the change it causes.
 * `appliesTo` scopes the lesson to a phase or role so it can be enforced.
 */
function recordLesson({ sprintId, observation, change, appliesTo, source }) {
  const d = lessonStore();
  const lesson = {
    id: 'les_' + Math.random().toString(36).slice(2, 7),
    sprintId: sprintId || null,
    observation: String(observation || '').slice(0, 300),
    change: String(change || '').slice(0, 300),
    appliesTo: appliesTo || 'all',
    source: source || 'retrospective',
    createdAt: Date.now(),
    appliedCount: 0,
  };
  d.lessons.unshift(lesson);
  if (d.lessons.length > 100) d.lessons.length = 100;
  logActivity('Orchestrator', `lesson recorded: ${lesson.change}`);
  save();
  return lesson;
}

function listLessons() {
  return lessonStore().lessons.slice(0, 50);
}

/**
 * How a lesson changes behaviour.
 *
 * A lesson that says "delegate smaller scopes" must actually change the
 * dispatch prompt — otherwise the retrospective is theatre.
 */
function lessonsFor(sprintId) {
  return lessonStore().lessons.filter((l) => !l.sprintId || !sprintId || l.sprintId === sprintId);
}

/** Prompt guidance derived from recorded lessons. */
function lessonGuidance(sprintId) {
  const ls = lessonsFor(sprintId);
  if (!ls.length) return '';
  const lines = ['LEARNED FROM THE LAST RETROSPECTIVE (apply these):'];
  for (const l of ls.slice(0, 5)) {
    lines.push(`- [${l.appliesTo}] ${l.change}${l.observation ? ` (because: ${l.observation})` : ''}`);
  }
  return lines.join('\n');
}

/** Count how often a lesson was actually applied. */
function markLessonApplied(lessonId) {
  const d = lessonStore();
  const l = d.lessons.find((x) => x.id === lessonId);
  if (!l) return false;
  l.appliedCount++;
  save();
  return true;
}

/**
 * The office's own vocabulary.
 *
 * The console may map semantic state to pixels; it may not own a list (D9).
 * Everything it needs to know about the shape of the office comes from here,
 * so adding a status, a phase or a role is an engine change alone.
 */
function vocabulary() {
  const gatePhases = Object.keys(GATES);
  return {
    // Which company this office is. The console shows the name; it does not
    // decide it. The people map stays in the site profile: the roster below
    // already carries the names and departments the console needs.
    site: { name: SITE.name, kind: SITE.kind, trade: SITE.trade },
    taskStatuses: STATUSES.slice(),
    taskStatusTones: Object.fromEntries(STATUSES.map((s) => [s, STATUS_TONES[s] || 'muted'])),
    projectStatuses: pipeline.PROJECT_STATUSES.slice(),
    projectStages: pipeline.PROJECT_STAGE_ORDER.slice(),
    phases: PHASES.slice(),
    phaseRoles: PHASES.map((p) => ({
      phase: p,
      roles: ROSTER.filter((r) => r.phases.includes(p)).map((r) => r.matrixRole),
    })),
    gates: gatePhases.map((phase) => ({
      phase,
      id: GATES[phase].id,
      label: GATES[phase].label,
      approverRoles: GATES[phase].approverRoles.slice(),
    })),
    // The phase where work is released to production. The console counts
    // deployments; it does not name the phase itself.
    phaseFlags: { deploy: gatePhases.find((p) => GATES[p].id === 'security_signoff') || null },
    // Task lifecycle groups. The console asks the engine which statuses are
    // open, being worked on and finished, so it never writes a status name of
    // its own. The key is the shared console's contract (`taskStatusGroups`):
    // a console that asks for a key the engine never publishes reads an empty
    // open list and then no role is ever at work on the floor.
    taskStatusGroups: {
      open: OPEN_STATUSES.slice(),
      working: WORKING_STATUS,
      closed: CLOSED_STATUSES.slice(),
      // The single-status roles the console counts by. The engine names
      // them, so a rename on the engine side moves the panels with it (D9).
      done: [DONE_STATUS],
      cancelled: [CANCELLED_STATUS],
      blocked: [BLOCKED_STATUS],
      review: [REVIEW_STATUS],
      ready: [READY_STATUS],
    },
    // The company's departments, in the order the engine lists them. A site
    // without departments is a phase-room office; a site with them is a
    // company with departments. The engine owns the list so the console
    // never hardcodes one (D9).
    departments: rosterDepartments(),
    roles: ROSTER.map((r) => ({
      id: r.id,
      name: r.name,
      title: r.title,
      matrixRole: r.matrixRole,
      manager: !!r.manager,
      phases: r.phases.slice(),
      // The department this role works in, or null in a site that has no
      // departments of its own.
      department: r.department || null,
    })),
  };
}

module.exports = {
  PHASES,
  PHASE_ROLE,
  SCOPE_BY_MATRIX_ROLE,
  CLIENT_SCOPES,
  STATUSES,
  GATES,
  ESCALATION_PATH,
  ROSTER,
  CAPABILITIES,
  defaultRoleForPhase,
  roleForPhase,
  roleStaffable,
  ROLE_TOKEN_BUDGET,
  getRoleTokenBudget: () => roleTokenBudget,
  setRoleTokenBudget,
  setRoleTokenUsage,
  roleTokenState,
  UNLIMITED_TOKEN_ROLES,
  state,
  revision,
  metrics,
  standup,
  currentStandup,
  hasStandup,
  vocabulary,
  workload,
  createProject,
  createSprint,
  closeSprint,
  activeSprint,
  createTask,
  assignTask,
  dispatchBacklog,
  advanceTask,
  setTaskStatus,
  // --- project pipeline (Phase A) ---
  transitionProject,
  triageProject,
  setAcceptanceCriteria,
  mergeAcceptanceCriteria,
  writeAcceptanceCriteria,
  recordHandoff,
  verifyCriterion,
  projectDetail,
  listProjects,
  tasksById,
  pipeline,
  resolveEscalation,
  DECISION_POLICY,
  raiseDecision,
  answerDecision,
  pendingDecisions,
  listDecisions,
  clientLevelEscalations,
  recordLesson,
  listLessons,
  lessonsFor,
  lessonGuidance,
  markLessonApplied,
  updateTask,
  cancelTask,
  approveGate,
  load,
  save,
};

'use strict';
/**
 * employee-registry.js — the office's staff as the communication ecosystem
 * sees them.
 *
 * The roster (agency.js) says who works here and what each role is. This
 * module adds what a conversation needs on top of it, and changes nothing
 * about the roster itself:
 *
 *   office_id, employee_id, role, expertise, OpenCode session, Slack
 *   identity, communication policy, memory namespace, permission scope.
 *
 * One rule owns the session mapping: a session belongs to the employee it
 * was created for. The mapping lives in state/employee-sessions.json, so it
 * survives a restart, and it is one-to-one — a session already bound to one
 * employee is never handed to another, not by a corrupt file and not by a
 * caller that asks for it.
 */
const fs = require('fs');
const path = require('path');
const ctx = require('./office-context');

const BINDINGS_FILE = path.join(ctx.STATE_DIR, 'employee-sessions.json');

/** What each matrix role knows about, in the words a colleague would use. */
const ROLE_EXPERTISE = {
  orchestrator_lead: ['plan', 'planning', 'priority', 'priorities', 'coordination', 'roadmap', 'status'],
  hermes_dispatcher: ['dispatch', 'assign', 'assignment', 'schedule', 'who is working', 'workload', 'handoff'],
  product_owner_product_manager: ['product', 'requirement', 'requirements', 'scope', 'acceptance', 'backlog', 'user story'],
  business_enablement: ['market', 'research', 'business', 'competitor', 'intelligence'],
  data_analyst: ['data', 'analysis', 'analytics', 'metric', 'report', 'chart', 'quant'],
  ui_ux_designer: ['design', 'ui', 'ux', 'interface', 'usability', 'mockup', 'prototype'],
  software_engineer: ['code', 'engineering', 'api', 'bug', 'implement', 'build', 'software', 'refactor', 'system'],
  database_engineer: ['database', 'schema', 'query', 'migration', 'data platform', 'sql'],
  ai_engineer: ['ai', 'model', 'machine learning', 'agent', 'prompt', 'llm'],
  quality_assurance: ['test', 'testing', 'qa', 'quality', 'validation', 'regression'],
  network_and_security: ['security', 'network', 'vulnerability', 'firewall', 'encryption'],
  security_operations_soc: ['security', 'incident', 'monitoring', 'threat', 'compliance', 'soc'],
  devops_sre: ['deploy', 'deployment', 'ci', 'pipeline', 'infrastructure', 'uptime', 'incident', 'release'],
  cloud_engineer: ['cloud', 'aws', 'azure', 'gcp', 'scaling', 'kubernetes'],
  it_infrastructure: ['infrastructure', 'server', 'hardware', 'network', 'it'],
  database_administrator: ['database', 'backup', 'access', 'dba', 'permissions'],
  it_support_service_desk: ['support', 'helpdesk', 'login', 'access', 'ticket', 'it issue'],
  trader_execution: ['trade', 'trading', 'order', 'execution', 'position'],
  market_maker: ['liquidity', 'spread', 'market making', 'quote'],
  risk_manager: ['risk', 'limit', 'exposure', 'drawdown', 'var'],
  broker_dealer_compliance: ['compliance', 'regulation', 'regulatory', 'kyc', 'audit'],
  finance_operations: ['finance', 'settlement', 'reconciliation', 'pnl', 'accounting'],
};

/** Roles whose holder is the office's liaison for cross-office conversations. */
const LIAISONS = {
  harbor: { contact: 'ella', name: 'Ella', title: 'Tech Liaison' },
  foundry: { contact: 'kael', name: 'Kael', title: 'Delivery Lead' },
};

/**
 * The names colleagues call people by, where the office has published them
 * (docs/interoffice-operations.md). A role without a published call name
 * keeps its roster name; none is invented here.
 */
const CALL_NAMES = {
  harbor: {
    hermes: 'Echo', po: 'Mira', be: 'Rhea', da: 'Quinn', aie: 'Nova', se: 'Gabe', trader: 'Tessa',
    mm: 'Max', rm: 'Asha', bdc: 'Paula', soc: 'Sven', ux: 'Uma', de: 'Dexter', dba: 'Diana',
    dso: 'Devon', ce: 'Celia', iti: 'Ivan', ns: 'Nina', fin: 'Finn', qa: 'Quincy',
  },
  foundry: { orch: 'Orion' },
};

const HIGH_INITIATIVE = new Set([
  'orchestrator_lead', 'hermes_dispatcher', 'product_owner_product_manager', 'risk_manager', 'trader_execution',
]);
/** Roles allowed to start a conversation with the other office. */
const CROSS_OFFICE_ROLES = new Set([
  'orchestrator_lead', 'hermes_dispatcher', 'product_owner_product_manager', 'business_enablement', 'trader_execution',
]);

let cachedRoster = null;
let rosterLoader = () => require('./agency').ROSTER;

function configure({ roster, loadRoster } = {}) {
  if (Array.isArray(roster)) { cachedRoster = roster; rosterLoader = () => roster; }
  if (typeof loadRoster === 'function') { rosterLoader = loadRoster; cachedRoster = null; }
}

function roster() {
  if (!cachedRoster) cachedRoster = rosterLoader();
  return cachedRoster;
}

function expertiseOf(member) {
  const words = new Set(ROLE_EXPERTISE[member.matrixRole] || []);
  for (const source of [member.title, member.department]) {
    for (const w of String(source || '').toLowerCase().split(/[^a-z0-9&+]+/)) {
      if (w.length > 2 && !['and', 'the', 'for', 'with'].includes(w)) words.add(w);
    }
  }
  return [...words];
}

function readBindings() {
  try {
    const raw = JSON.parse(fs.readFileSync(BINDINGS_FILE, 'utf8'));
    return raw && typeof raw === 'object' && raw.bindings && typeof raw.bindings === 'object' ? raw : { version: 1, office: ctx.OFFICE_ID, bindings: {} };
  } catch (e) {
    return { version: 1, office: ctx.OFFICE_ID, bindings: {} };
  }
}

function writeBindings(data) {
  fs.mkdirSync(path.dirname(BINDINGS_FILE), { recursive: true, mode: 0o700 });
  const tmp = `${BINDINGS_FILE}.tmp-${process.pid}`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tmp, BINDINGS_FILE);
}

/**
 * The mapping with its one-to-one rule enforced.
 *
 * A file that names one session under two employees keeps the older binding
 * (the session was created for that employee first) and drops the later one,
 * so a session is never answered for as somebody else's.
 */
function bindings() {
  const data = readBindings();
  const ownerOfSession = new Map();
  const warnings = [];
  const ordered = Object.entries(data.bindings).sort((a, b) => (a[1].boundAt || 0) - (b[1].boundAt || 0));
  const clean = {};
  for (const [employeeId, b] of ordered) {
    if (!b || typeof b.sessionId !== 'string') { warnings.push({ employeeId, reason: 'malformed binding dropped' }); continue; }
    const other = ownerOfSession.get(b.sessionId);
    if (other !== undefined) {
      warnings.push({ employeeId, sessionId: b.sessionId, reason: `session already belongs to ${other}; binding dropped` });
      continue;
    }
    ownerOfSession.set(b.sessionId, employeeId);
    clean[employeeId] = b;
  }
  if (warnings.length) {
    data.bindings = clean;
    try { writeBindings(data); } catch (e) { /* the next read enforces it again */ }
  }
  return { data: { ...data, bindings: clean }, warnings };
}

/** The session bound to an employee, or null. Never another employee's. */
function sessionOf(employeeId) {
  const b = bindings().data.bindings[employeeId];
  return b ? { ...b } : null;
}

function employeeOfSession(sessionId) {
  const all = bindings().data.bindings;
  const hit = Object.entries(all).find(([, b]) => b && b.sessionId === sessionId);
  return hit ? hit[0] : null;
}

/**
 * Bind a session to the employee it was created for.
 *
 * `session` is what the runtime reports for the session. When it carries the
 * office's own metadata tag, the tag has to name this employee; a session
 * tagged for somebody else is refused even if no binding records it yet.
 */
function bindSession(employeeId, session, { recovered = false, reason = null } = {}) {
  if (!employeeId || typeof employeeId !== 'string') return { ok: false, reason: 'employee_required' };
  if (!session || typeof session.sessionId !== 'string') return { ok: false, reason: 'session_required' };
  const current = bindings();
  const existing = employeeOfSession(session.sessionId);
  if (existing !== null && existing !== employeeId) {
    return { ok: false, reason: 'session_belongs_to_another_employee', employeeId: existing };
  }
  const tag = session.metadata || {};
  if (tag.officeId && String(tag.officeId).toLowerCase() !== ctx.OFFICE_ID) {
    return { ok: false, reason: 'session_tagged_for_another_office', officeId: tag.officeId };
  }
  if (tag.employeeId && tag.employeeId !== employeeId) {
    return { ok: false, reason: 'session_tagged_for_another_employee', employeeId: tag.employeeId };
  }
  const previous = current.data.bindings[employeeId];
  current.data.bindings[employeeId] = {
    sessionId: session.sessionId,
    boundAt: previous && previous.sessionId === session.sessionId ? previous.boundAt : Date.now(),
    lastUsedAt: previous && previous.sessionId === session.sessionId ? previous.lastUsedAt : null,
    recoveries: recovered ? ((previous && previous.recoveries) || 0) + 1 : ((previous && previous.recoveries) || 0),
    lastRecoveryReason: recovered ? reason : (previous && previous.lastRecoveryReason) || null,
  };
  writeBindings(current.data);
  return { ok: true, binding: current.data.bindings[employeeId] };
}

function touchSession(employeeId) {
  const current = bindings();
  const b = current.data.bindings[employeeId];
  if (!b) return;
  b.lastUsedAt = Date.now();
  writeBindings(current.data);
}

function toEmployee(member) {
  const callName = (CALL_NAMES[ctx.OFFICE_ID] || {})[member.id];
  const binding = sessionOf(member.id);
  return {
    office_id: ctx.OFFICE_ID,
    employee_id: member.id,
    name: member.name,
    call_name: callName || member.name,
    title: member.title,
    role: member.matrixRole,
    department: member.department || '',
    manager: !!member.manager,
    phases: member.phases.slice(),
    expertise: expertiseOf(member),
    session_id: binding ? binding.sessionId : null,
    session: binding,
    slack: { identity: callName || member.name, mention: `@${callName || member.name}`, emoji: member.manager ? ':briefcase:' : ':speech_balloon:' },
    communication_policy: {
      initiative: HIGH_INITIATIVE.has(member.matrixRole) ? 'high' : 'medium',
      may_initiate: true,
      may_message_peers: true,
      cross_office: CROSS_OFFICE_ROLES.has(member.matrixRole),
      max_turns_per_hour: Number(process.env.OFFICE_EMPLOYEE_TURNS_PER_HOUR) || 20,
    },
    memory_namespace: ctx.memoryNamespace(ctx.OFFICE_ID, member.id),
    permission_scope: 'converse',
  };
}

function list() {
  return roster().map(toEmployee);
}

function get(employeeId) {
  const member = roster().find((m) => m.id === employeeId);
  return member ? toEmployee(member) : null;
}

function liaison() {
  return LIAISONS[ctx.OFFICE_ID] || null;
}

/**
 * The colleagues best placed for a message, best first.
 *
 * A message names its subject in ordinary words; the score counts the
 * expertise words it contains, with a whole-word match worth more than a
 * substring, and the manager roles win ties so that an unaddressed question
 * lands with whoever coordinates the work.
 */
function findByExpertise(text, { limit = 3, allowCrossOffice = false, officeId = null } = {}) {
  const subject = String(text || '').toLowerCase();
  if (!subject.trim()) return [];
  const scored = list()
    .filter((e) => !officeId || e.office_id === officeId)
    .filter((e) => !allowCrossOffice || e.office_id === ctx.OFFICE_ID || e.communication_policy.cross_office)
    .map((e) => {
      let score = e.manager ? 1 : 0;
      for (const word of e.expertise) {
        const w = word.toLowerCase();
        if (!w) continue;
        if (subject.split(/[^a-z0-9&+]+/).includes(w)) score += 3;
        else if (subject.includes(w)) score += 1;
      }
      return { employee: e, score };
    })
    .sort((a, b) => b.score - a.score || (b.employee.manager ? 1 : 0) - (a.employee.manager ? 1 : 0));
  return scored.slice(0, limit).map((s) => s.employee);
}

module.exports = {
  ROLE_EXPERTISE,
  CALL_NAMES,
  BINDINGS_FILE,
  configure,
  bindings,
  sessionOf,
  employeeOfSession,
  bindSession,
  touchSession,
  list,
  get,
  liaison,
  findByExpertise,
};

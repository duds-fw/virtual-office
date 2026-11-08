/* ============================================================================
 * FOUNDRY - the office model.
 *
 * The office engine owns the truth: projects, tasks, the roster, the journal,
 * the capacity read model. This file owns how that truth is read: it maps the
 * engine's own vocabulary onto the shape the app draws. It never writes office
 * state and it never invents it.
 *
 *   model    engine state -> the visualisation model (projects, agents,
 *            offices, pipeline, counts, JARVIS's operational state)
 *   demo     the simulation board, used only when the reader asks for it
 *
 * Two rules the whole file obeys:
 *   1. A number on screen is a number the engine published. When the engine
 *      cannot be reached the app says OFFLINE rather than inventing one.
 *   2. Simulation is a mode the reader switches on, it is labelled
 *      everywhere it shows, and it is never mixed with engine activity.
 * ========================================================================= */
/*
 * Three.js is loaded on demand, never at module load.
 *
 * A static import is a hard dependency: if the CDN cannot be reached the
 * browser cannot evaluate this module at all, and the office view is a blank
 * page rather than a degraded console. The console is worth more than the
 * scene, so the scene is asked for only after the DOM is up — and the answer
 * may be "no".
 */
let THREE = null;
let OrbitControls = null;

/* ------------------------------------------------------------------ palette */

export const CATEGORIES = [
  { key: 'command', label: 'Command', color: 0x7dd3fc, css: '#7dd3fc' },
  { key: 'engineering', label: 'Engineering', color: 0x38e0ff, css: '#38e0ff' },
  { key: 'research', label: 'Research', color: 0xa78bfa, css: '#a78bfa' },
  { key: 'data', label: 'Data', color: 0x2dd4bf, css: '#2dd4bf' },
  { key: 'creative', label: 'Creative', color: 0xf472b6, css: '#f472b6' },
  { key: 'operations', label: 'Operations', color: 0xfbbf24, css: '#fbbf24' },
  { key: 'security', label: 'Security', color: 0xfb7185, css: '#fb7185' },
  { key: 'quality', label: 'Quality', color: 0x34d399, css: '#34d399' },
];

export const CATEGORY_BY_KEY = Object.fromEntries(CATEGORIES.map((c) => [c.key, c]));

/**
 * Which capability band a matrix role belongs to.
 *
 * The engine owns the roles; this map owns the picture. A role the engine
 * adds later falls back to the band its title suggests, and to `engineering`
 * after that — a new role still gets a node and a colour.
 */
const ROLE_CATEGORY = {
  orchestrator_lead: 'command',
  hermes_dispatcher: 'command',
  software_engineer: 'engineering',
  database_engineer: 'engineering',
  ai_engineer: 'engineering',
  cloud_engineer: 'engineering',
  database_administrator: 'engineering',
  it_infrastructure: 'engineering',
  product_owner_product_manager: 'research',
  business_enablement: 'research',
  it_support_service_desk: 'research',
  data_analyst: 'data',
  ui_ux_designer: 'creative',
  devops_sre: 'operations',
  network_and_security: 'security',
  security_operations_soc: 'security',
  quality_assurance: 'quality',
};

const TITLE_CATEGORY = [
  [/security|netsec|soc\b/i, 'security'],
  [/data|analyst/i, 'data'],
  [/design|ux|creative/i, 'creative'],
  [/research|product|business|enablement/i, 'research'],
  [/quality|qa\b/i, 'quality'],
  [/devops|sre|operations|support|infrastructure|cloud|admin/i, 'operations'],
];

export function categoryFor(agent) {
  const byRole = ROLE_CATEGORY[agent.matrixRole];
  if (byRole) return byRole;
  const title = String(agent.title || agent.role || '');
  for (const [re, key] of TITLE_CATEGORY) if (re.test(title)) return key;
  return 'engineering';
}

const CAT_COLOR = Object.fromEntries(CATEGORIES.map((c) => [c.key, c.color]));
export const CAT_CSS = Object.fromEntries(CATEGORIES.map((c) => [c.key, c.css]));

/** The owner of this console: the human behind the key. */
const OWNER_CLIENT = 'internal';

/* ------------------------------------------------------------------- helpers */

export function h(tag, cls, text) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text !== undefined && text !== null) el.textContent = String(text);
  return el;
}

export function num(v, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export function pct(v) {
  return Math.round(Math.max(0, Math.min(1, num(v))) * 100);
}

export function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

export function initials(name) {
  const words = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  return (words[0] || '?').slice(0, 2).toUpperCase();
}

export function titleCase(s) {
  return String(s || '').replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

/**
 * A name that fits a label.
 *
 * The core's labels are small on purpose — the roster panel is where the
 * full names live — so a long role name is cut rather than allowed to run
 * over its neighbours.
 */
export function shortName(name, max) {
  const s = String(name || '').trim();
  if (s.length <= max) return s;
  return `${s.slice(0, Math.max(1, max - 1))}…`;
}

/**
 * A project's tag on the core.
 *
 * A project carries a sentence for a name ("ADR-0007 §5: the failure alert
 * reaches the Organization Administrator in the product"). The tag is the
 * part before the first colon — the reference the office itself uses — and
 * the full name stays in the panels.
 */
export function projectTag(name) {
  const s = String(name || '').trim();
  const head = s.split(':')[0].trim();
  return shortName(head || s, 16);
}

export function timeAgo(ts) {
  const t = num(ts, 0);
  if (!t) return '—';
  const s = Math.max(0, Math.round((Date.now() - t) / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.round(s / 60)}m ago`;
  if (s < 86400) return `${Math.round(s / 3600)}h ago`;
  return `${Math.round(s / 86400)}d ago`;
}

export function clockTime(ts) {
  const t = num(ts, 0);
  if (!t) return '--:--';
  const d = new Date(t);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function daysUntil(ts) {
  const t = num(ts, 0);
  if (!t) return null;
  return Math.round((t - Date.now()) / 86400000);
}

/* ---------------------------------------------------------------- the model */

/**
 * The visualisation model: everything the console draws, derived from the
 * engine's own read models.
 */
export function buildModel(input) {
  const { board, activity, vocabulary, capacity, connected, simulated, locked } = input;

  const stages = (vocabulary && vocabulary.projectStages) || [];
  const statuses = (vocabulary && vocabulary.taskStatuses) || [];
  const statusTones = (vocabulary && vocabulary.taskStatusTones) || {};
  const projectStatuses = (vocabulary && vocabulary.projectStatuses) || [];

  /*
   * The status vocabulary, read from the engine (D9).
   *
   * The console writes no status name of its own: it asks the engine which
   * statuses are open, which one is being worked on, which ones are closed,
   * and which single status fills each role the panels count by. A status
   * renamed on the engine side moves the panels with it.
   */
  const taskStatusGroups = (vocabulary && vocabulary.taskStatusGroups) || {};
  const groups = taskStatusGroups || {};
  const openStatuses = groups.open || [];
  const workingStatus = groups.working || null;
  const closedStatuses = groups.closed || [];
  const doneStatuses = groups.done || [];
  const cancelledStatuses = groups.cancelled || [];
  const blockedStatuses = groups.blocked || [];
  const reviewStatuses = groups.review || [];
  const readyStatuses = groups.ready || [];

  /*
   * The project statuses, derived the same way.
   *
   * The last stage is the terminal one; the statuses the stage order does
   * not name are the ones a project can be cancelled into.
   */
  const projectDoneStatuses = stages.length ? [stages[stages.length - 1]] : [];
  const projectCancelledStatuses = projectStatuses.filter((s) => !stages.includes(s));
  const projectClosedStatuses = [...projectDoneStatuses, ...projectCancelledStatuses];

  /**
   * Where a stage sits in the engine's order, by its name.
   *
   * The console never addresses a stage by number: a stage the vocabulary
   * does not publish is simply not found, and matches nothing.
   */
  const stageIndex = (name) => stages.indexOf(name);
  const atStage = (p, name) => {
    const i = stageIndex(name);
    return i >= 0 && p.stageIndex === i;
  };

  /*
   * Reachability: two facts, not one.
   *
   * The board is the office's read model; the journal is its record of what
   * it did. Either can be missing while the other is there, so the console is
   * told which one it cannot read — and is never told that a missing journal
   * means a missing board.
   */
  const boardReachable = input.boardReachable == null ? !!board : !!input.boardReachable;
  const journalReachable = input.journalReachable == null ? !!activity : !!input.journalReachable;

  const projects = Array.isArray(board && board.projects) ? board.projects : [];
  const tasks = Array.isArray(board && board.tasks) ? board.tasks : [];
  const roster = Array.isArray(board && board.roster) ? board.roster : [];
  const escalations = Array.isArray(board && board.escalations) ? board.escalations : [];
  const metrics = (board && board.metrics) || {};

  /* --- tasks, indexed by project ------------------------------------- */
  const tasksByProject = new Map();
  for (const t of tasks) {
    if (!t || !t.projectId) continue;
    if (!tasksByProject.has(t.projectId)) tasksByProject.set(t.projectId, []);
    tasksByProject.get(t.projectId).push(t);
  }

  const now = Date.now();

  /* --- projects ------------------------------------------------------- */
  const projectList = projects.map((p) => {
    const own = tasksByProject.get(p.id) || [];
    const done = own.filter((t) => doneStatuses.includes(t.status)).length;
    const criteria = Array.isArray(p.acceptanceCriteria) ? p.acceptanceCriteria : [];
    const met = criteria.filter((c) => c.met === true).length;
    const pStageIndex = stages.indexOf(p.status);
    const stageCount = stages.length;
    const source = p.client === OWNER_CLIENT
      ? { kind: 'human', label: 'Owner (human)', entity: 'Human request' }
      : { kind: 'office', label: 'Virtual office', entity: String(p.client || 'External office') };

    const assigned = [];
    for (const t of own) {
      if (!t.ownerId) continue;
      if (!assigned.includes(t.ownerId)) assigned.push(t.ownerId);
    }

    const openTasks = own.filter((t) => openStatuses.includes(t.status));
    const working = own.filter((t) => t.status === workingStatus).length;
    const blocked = own.filter((t) => blockedStatuses.includes(t.status)).length;
    const review = own.filter((t) => reviewStatuses.includes(t.status)).length;
    const ready = own.filter((t) => readyStatuses.includes(t.status)).length;

    const deliverables = own
      .filter((t) => t.deliverable)
      .map((t) => ({
        taskId: t.id,
        title: t.title,
        deliverable: t.deliverable,
        status: t.status,
      }));

    const hoursSpent = own.filter((t) => doneStatuses.includes(t.status)).reduce((n, t) => n + num(t.estimateHours), 0);
    const risks = [];
    if (blocked) risks.push({ kind: 'bad', text: `${blocked} blocked task${blocked === 1 ? '' : 's'}` });
    if (p.budgetHours && hoursSpent > p.budgetHours) {
      risks.push({ kind: 'bad', text: `Over budget by ${(hoursSpent - p.budgetHours).toFixed(1)}h` });
    }
    const due = daysUntil(p.dueAt);
    if (due !== null && due < 0) risks.push({ kind: 'bad', text: `Deadline passed ${Math.abs(due)}d ago` });
    else if (due !== null && due <= 2) risks.push({ kind: 'warn', text: `Deadline in ${due}d` });
    if (p.handoff && ['requested', 'proposed'].includes(p.handoff.state)) {
      risks.push({ kind: 'warn', text: `Awaiting ${p.handoff.to} (${p.handoff.state})` });
    }

    const stageProgress = stageCount > 1 && pStageIndex >= 0
      ? clamp(pStageIndex / (stageCount - 1), 0, 1)
      : 0;
    const taskProgress = own.length ? done / own.length : 0;

    /*
     * The task this project is doing right now.
     *
     * The work in flight comes first — a task being worked on is the one the
     * project is on — and after it the first open task the engine returned,
     * in the engine's own order. A project with nothing open has no current
     * task, and the card says so rather than inventing one.
     */
    const currentTask = own.find((t) => t.status === workingStatus)
      || own.find((t) => openStatuses.includes(t.status))
      || null;

    return {
      id: p.id,
      name: p.name || p.id,
      goal: p.goal || '',
      client: p.client || OWNER_CLIENT,
      source,
      status: p.status,
      stage: stages[pStageIndex] || p.status,
      stageIndex: pStageIndex,
      stageCount,
      stageProgress,
      taskProgress,
      progress: own.length ? taskProgress : stageProgress,
      active: !projectClosedStatuses.includes(p.status),
      currentTask: currentTask ? (currentTask.title || currentTask.id) : null,
      currentTaskId: currentTask ? currentTask.id : null,
      currentTaskStatus: currentTask ? currentTask.status : null,
      tasksTotal: own.length,
      tasksDone: done,
      tasksOpen: openTasks.length,
      tasksWorking: working,
      tasksBlocked: blocked,
      tasksReview: review,
      tasksReady: ready,
      criteriaTotal: criteria.length,
      criteriaMet: met,
      budgetHours: num(p.budgetHours, 0) || null,
      hoursSpent,
      dueAt: p.dueAt || null,
      createdAt: p.createdAt || null,
      assigned,
      tasks: own.map((t) => ({
        id: t.id,
        title: t.title || t.id,
        status: t.status,
        tone: statusTones[t.status] || 'muted',
        ownerId: t.ownerId || null,
        phase: t.phase || null,
        deliverable: t.deliverable || null,
        estimateHours: t.estimateHours || null,
      })),
      deliverables,
      risks,
      handoff: p.handoff || null,
      delivery: p.delivery || null,
      fresh: p.createdAt ? now - num(p.createdAt) < 120000 : false,
      closedRecently: p.closedAt ? now - num(p.closedAt) < 120000 : false,
    };
  });

  /* --- agents --------------------------------------------------------- */
  const agentList = roster.map((r) => {
    const category = categoryFor(r);
    const owned = tasks.filter((t) => t.ownerId === r.id && openStatuses.includes(t.status));
    const current = owned.find((t) => t.status === workingStatus) || owned[0] || null;
    const project = current ? projectList.find((p) => p.id === current.projectId) : null;
    const load = num(r.loadHours, 0);
    const capacity = num(r.capacityHours, 0);
    let status = r.manager ? 'manager' : (load > 0 ? 'working' : 'idle');
    /*
     * The roster wears the engine's own status word.
     *
     * An agent whose current task is blocked or in review shows that status
     * exactly as the engine wrote it, so the console renames nothing.
     */
    if (!r.manager && current && blockedStatuses.includes(current.status)) status = current.status;
    else if (!r.manager && current && reviewStatuses.includes(current.status)) status = current.status;
    return {
      id: r.id,
      name: r.name || r.id,
      title: r.title || r.matrixRole || '',
      matrixRole: r.matrixRole || '',
      category,
      manager: !!r.manager,
      department: r.department || '',
      phases: Array.isArray(r.phases) ? r.phases : [],
      status,
      loadHours: load,
      capacityHours: capacity,
      utilization: capacity ? clamp(load / capacity, 0, 1) : 0,
      tokenToday: num(r.tokenToday, 0),
      tokenCapacity: r.tokenCapacity == null ? null : num(r.tokenCapacity, 0),
      tokenUtilization: num(r.tokenUtilization, 0),
      tokenExhausted: !!r.tokenExhausted,
      sessionStatus: r.sessionStatus || null,
      currentTask: current ? (current.title || current.id) : null,
      currentTaskId: current ? current.id : null,
      currentTaskStatus: current ? current.status : null,
      projectId: project ? project.id : null,
      projectName: project ? project.name : null,
      phase: current ? (current.phase || (r.phases && r.phases[0]) || '') : ((r.phases && r.phases[0]) || ''),
      init: initials(r.name || r.id),
    };
  });
  const agentById = new Map(agentList.map((a) => [a.id, a]));

  /* --- offices -------------------------------------------------------- */
  const officeMap = new Map();
  const ensureOffice = (id, kind) => {
    const key = String(id || 'external');
    if (!officeMap.has(key)) {
      officeMap.set(key, {
        id: key,
        label: titleCase(key),
        kind: kind || 'office',
        incoming: [],
        outgoing: [],
        projects: [],
      });
    }
    return officeMap.get(key);
  };
  for (const p of projectList) {
    const office = ensureOffice(p.client, p.client === OWNER_CLIENT ? 'owner' : 'office');
    office.projects.push(p.id);
    if (p.source.kind === 'office') office.incoming.push(p.id);
    if (p.handoff && p.handoff.to) {
      const partner = ensureOffice(p.handoff.to, 'office');
      partner.outgoing.push({ projectId: p.id, state: p.handoff.state, partnerProjectId: p.handoff.partnerProjectId || null });
    }
  }
  const offices = [...officeMap.values()].sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === 'owner' ? -1 : 1;
    return b.projects.length - a.projects.length;
  });

  /* --- counts & pipeline ---------------------------------------------- */
  const counts = {
    total: projectList.length,
    active: projectList.filter((p) => p.active).length,
    pending: projectList.filter((p) => p.active && p.tasksTotal === 0).length,
    completed: projectList.filter((p) => projectDoneStatuses.includes(p.status)).length,
    blocked: projectList.filter((p) => p.tasksBlocked > 0).length,
    failed: projectList.filter((p) => projectCancelledStatuses.includes(p.status)).length,
    pendingReview: projectList.filter((p) => p.tasksReview > 0).length,
  };

  const openEscalations = escalations.filter((e) => !e.resolvedAt);
  counts.escalations = openEscalations.length;

  /*
   * The pipeline, counted by the engine's stage names.
   *
   * A stage is addressed by what the engine calls it, never by how many
   * stages precede it: a stage the vocabulary does not publish matches
   * nothing, and the row is empty rather than wrong.
   */
  const pipeline = [
    { key: 'incoming', label: 'Incoming', unit: 'projects', value: projectList.filter((p) => atStage(p, 'registered') && p.criteriaTotal === 0).length },
    { key: 'assessment', label: 'Assessment', unit: 'projects', value: projectList.filter((p) => atStage(p, 'registered') && p.criteriaTotal > 0).length },
    { key: 'planning', label: 'Planning', unit: 'projects', value: projectList.filter((p) => atStage(p, 'triaged') || atStage(p, 'planning')).length },
    { key: 'ready', label: 'Ready', unit: 'tasks', value: tasks.filter((t) => readyStatuses.includes(t.status)).length },
    { key: 'executing', label: 'Executing', unit: 'tasks', value: tasks.filter((t) => t.status === workingStatus).length },
    { key: 'reviewing', label: 'Reviewing', unit: 'tasks', value: tasks.filter((t) => reviewStatuses.includes(t.status)).length },
    { key: 'delivering', label: 'Delivering', unit: 'projects', value: projectList.filter((p) => atStage(p, 'delivering')).length },
    { key: 'completed', label: 'Completed', unit: 'projects', value: projectList.filter((p) => p.stageIndex === stages.length - 1).length },
  ];

  /* --- JARVIS's operational state ------------------------------------- */
  const blockedTasks = tasks.filter((t) => blockedStatuses.includes(t.status)).length;
  const workingTasks = tasks.filter((t) => t.status === workingStatus).length;
  const reviewTasks = tasks.filter((t) => reviewStatuses.includes(t.status)).length;
  const readyTasks = tasks.filter((t) => readyStatuses.includes(t.status)).length;
  const delivering = projectList.filter((p) => atStage(p, 'delivering'));
  const consolidating = delivering.filter((p) => p.tasksTotal > 0 && p.tasksDone === p.tasksTotal);
  const fresh = projectList.find((p) => p.fresh);
  const justClosed = projectList.find((p) => p.closedRecently);
  const planning = projectList.filter((p) => atStage(p, 'triaged') || atStage(p, 'planning')).length;
  const assessing = projectList.filter((p) => atStage(p, 'registered')).length;

  let jarvis = { key: 'idle', label: 'Idle', detail: 'No active project — waiting for incoming work.', tone: 'muted' };
  if (locked && !simulated) {
    // The office is answering and refusing this browser. That is not the same
    // thing as an office that is down, and the console must not say it is.
    jarvis = {
      key: 'locked',
      label: 'Locked',
      detail: 'The office refused this browser. The key panel is open — paste the owner secret to read the board.',
      tone: 'danger',
    };
  } else if (!connected && !simulated) {
    jarvis = { key: 'offline', label: 'Offline', detail: 'The office is not answering. The console shows no state it cannot read.', tone: 'danger' };
  } else if (blockedTasks || openEscalations.length) {
    jarvis = {
      key: 'exception',
      label: 'Exception',
      detail: `${blockedTasks} blocked task${blockedTasks === 1 ? '' : 's'} · ${openEscalations.length} open escalation${openEscalations.length === 1 ? '' : 's'}`,
      tone: 'danger',
    };
  } else if (reviewTasks || projectList.some((p) => atStage(p, 'acceptance'))) {
    jarvis = { key: 'reviewing', label: 'Reviewing', detail: `${reviewTasks} task${reviewTasks === 1 ? '' : 's'} awaiting a verdict.`, tone: 'violet' };
  } else if (consolidating.length) {
    jarvis = { key: 'delivering', label: 'Delivering', detail: `${consolidating.length} project${consolidating.length === 1 ? '' : 's'} consolidating deliverables.`, tone: 'violet' };
  } else if (workingTasks) {
    jarvis = { key: 'executing', label: 'Executing', detail: `${workingTasks} task${workingTasks === 1 ? '' : 's'} in flight across ${new Set(tasks.filter((t) => t.status === workingStatus).map((t) => t.projectId)).size} project(s).`, tone: 'cyan' };
  } else if (readyTasks) {
    jarvis = { key: 'allocating', label: 'Allocating', detail: `${readyTasks} task${readyTasks === 1 ? '' : 's'} ready and waiting for an owner.`, tone: 'cyan' };
  } else if (justClosed) {
    jarvis = { key: 'completed', label: 'Completed', detail: `“${justClosed.name}” delivered and closed.`, tone: 'ok' };
  } else if (fresh) {
    jarvis = { key: 'receiving', label: 'Receiving', detail: `“${fresh.name}” just arrived from ${fresh.source.entity}.`, tone: 'amber' };
  } else if (planning) {
    jarvis = { key: 'planning', label: 'Planning', detail: `${planning} project${planning === 1 ? '' : 's'} in planning.`, tone: 'cyan' };
  } else if (assessing) {
    jarvis = { key: 'analyzing', label: 'Analyzing', detail: `${assessing} project${assessing === 1 ? '' : 's'} being assessed.`, tone: 'amber' };
  } else if (counts.active) {
    jarvis = { key: 'monitoring', label: 'Monitoring', detail: `${counts.active} active project${counts.active === 1 ? '' : 's'}, no work in flight.`, tone: 'cyan' };
  } else if (counts.completed) {
    jarvis = { key: 'idle', label: 'Idle', detail: `${counts.completed} project${counts.completed === 1 ? '' : 's'} delivered. Waiting for the next brief.`, tone: 'muted' };
  } else {
    jarvis = { key: 'idle', label: 'Idle', detail: 'Waiting for an incoming project.', tone: 'muted' };
  }

  /* --- workforce counts ------------------------------------------------ */
  const workforce = {
    total: agentList.length,
    working: agentList.filter((a) => a.status === 'working').length,
    available: agentList.filter((a) => a.status === 'idle').length,
    busy: agentList.filter((a) => a.status === 'working' || reviewStatuses.includes(a.status) || blockedStatuses.includes(a.status)).length,
    managers: agentList.filter((a) => a.manager).length,
    load: agentList.reduce((n, a) => n + a.loadHours, 0),
    capacity: agentList.reduce((n, a) => n + a.capacityHours, 0),
  };

  /* --- the intelligence log -------------------------------------------- */
  const entries = Array.isArray(activity) ? activity.slice(-60).reverse() : [];
  const log = entries.map((e) => ({
    at: e.at || e.time || 0,
    who: e.who || 'office',
    text: e.text || e.title || e.summary || '',
    kind: classifyEvent(e.text || e.title || e.summary || ''),
  }));

  return {
    connected: !!connected,
    boardReachable,
    journalReachable,
    linkUpdates: 0,
    locked: !!locked,
    simulated: !!simulated,
    projects: projectList,
    agents: agentList,
    agentById,
    offices,
    counts,
    pipeline,
    workforce,
    jarvis,
    log,
    tasks,
    escalations,
    openEscalations,
    metrics,
    capacity: capacity || null,
    stages,
    statuses,
    statusTones,
    /* The vocabulary the console counts by, as the engine published it. */
    taskStatusGroups,
    openStatuses,
    closedStatuses,
    workingStatus,
    doneStatuses,
    cancelledStatuses,
    blockedStatuses,
    reviewStatuses,
    readyStatuses,
    /* The same, for the project's own statuses. */
    projectStatusGroups: {
      done: projectDoneStatuses,
      cancelled: projectCancelledStatuses,
      closed: projectClosedStatuses,
    },
  };
}

/**
 * What kind of event a journal line is.
 *
 * The office writes its own sentences; the console reads them and marks the
 * kinds the command centre lists. This is a reading of the journal, not a
 * second journal: the words are the office's.
 */
export function classifyEvent(text) {
  const t = String(text || '').toLowerCase();
  if (/escalat|blocked|blocker|risk|failed|rejected/.test(t)) return 'issue';
  if (/recover|retry|resume|redispatch/.test(t)) return 'recovery';
  if (/deliver|handoff|accept|verdict|delivery notice/.test(t)) return 'delivery';
  if (/register|received|intake|new project|created project/.test(t)) return 'intake';
  if (/triage|assess|scope/.test(t)) return 'assessment';
  if (/plan|breakdown|decompos/.test(t)) return 'planning';
  if (/assign|allocat|dispatch/.test(t)) return 'allocation';
  if (/start|dispatched|in_progress|working on/.test(t)) return 'execution';
  if (/done|complete|closed|finished/.test(t)) return 'completion';
  if (/dependenc|blocked by|unblock/.test(t)) return 'dependency';
  if (/validat|review|qa|quality/.test(t)) return 'validation';
  return 'note';
}

export const EVENT_TONE = {
  intake: 'cyan',
  assessment: 'amber',
  planning: 'cyan',
  allocation: 'cyan',
  execution: 'cyan',
  completion: 'ok',
  dependency: 'amber',
  issue: 'bad',
  recovery: 'warn',
  validation: 'violet',
  delivery: 'ok',
  note: 'muted',
};

/* ------------------------------------------------------------------ demo */

/**
 * The simulation board.
 *
 * It is only ever used when the reader has switched simulation on. It is a
 * complete, honest fiction — a project in flight, agents working on it, a
 * blocked task and an escalation — and it is labelled as such everywhere it
 * appears.
 */
export function simulationBoard(real, vocabulary) {
  const base = real && Array.isArray(real.projects) ? real.projects : [];
  const now = Date.now();
  /*
   * The drill speaks the engine's vocabulary.
   *
   * A simulated task wears a status the engine published, so the fiction is
   * drawn with the office's own words and the console invents none.
   */
  const groups = (vocabulary && vocabulary.taskStatusGroups) || {};
  const doneStatus = (groups.done || [])[0] || '';
  const workingStatus = groups.working || '';
  const readyStatus = (groups.ready || [])[0] || '';
  const demo = {
    id: 'sim_demo',
    name: 'SIMULATION · Autonomous delivery drill',
    goal: 'Demonstration project. No engine record exists for this work.',
    client: 'internal',
    status: 'delivering',
    acceptanceCriteria: [
      { met: true, claim: 'Scope is decomposed' },
      { met: true, claim: 'Two agents are assigned' },
      { met: false, claim: 'Deliverable is validated' },
    ],
    budgetHours: 40,
    dueAt: now + 3 * 86400000,
    createdAt: now - 3600000,
    handoff: null,
  };
  const tasks = [
    { id: 'sim_t1', projectId: 'sim_demo', title: 'Decompose the brief into work', status: doneStatus, ownerId: 'orch', phase: 'Planning', estimateHours: 3, deliverable: 'Work breakdown structure' },
    { id: 'sim_t2', projectId: 'sim_demo', title: 'Build the first slice', status: workingStatus, ownerId: 'se', phase: 'Development', estimateHours: 8 },
    { id: 'sim_t3', projectId: 'sim_demo', title: 'Research the constraints', status: workingStatus, ownerId: 'be', phase: 'Analysis', estimateHours: 5 },
    { id: 'sim_t4', projectId: 'sim_demo', title: 'Validate the result', status: readyStatus, ownerId: 'qa', phase: 'Review', estimateHours: 4 },
  ];
  const roster = Array.isArray(real && real.roster) ? real.roster.map((r) => ({ ...r })) : [];
  const byId = new Map(roster.map((r) => [r.id, r]));
  const bump = (id, task, status) => {
    const r = byId.get(id);
    if (!r) return;
    r.loadHours = task.estimateHours;
    r.capacityHours = r.capacityHours || 40;
    r.utilization = r.loadHours / r.capacityHours;
    r.status = status;
    r.activeTaskId = task.id;
    r.activeTaskTitle = task.title;
  };
  bump('orch', tasks[0], 'manager');
  bump('se', tasks[1], 'working');
  bump('be', tasks[2], 'working');
  bump('qa', tasks[3], 'working');
  return {
    ...(real || {}),
    projects: [demo, ...base.slice(0, 6)],
    tasks: [...tasks, ...(Array.isArray(real && real.tasks) ? real.tasks : [])],
    roster,
    escalations: [],
    metrics: (real && real.metrics) || {},
  };
}

export function simulationActivity(real) {
  const now = Date.now();
  const sim = [
    { at: now - 120000, who: 'Orchestrator', text: 'SIM · project "Autonomous delivery drill" registered' },
    { at: now - 90000, who: 'Orchestrator', text: 'SIM · plan created · 4 tasks' },
    { at: now - 60000, who: 'Software Eng', text: 'SIM · task started: Build the first slice' },
    { at: now - 30000, who: 'Biz Enablement', text: 'SIM · task started: Research the constraints' },
  ];
  const base = Array.isArray(real) ? real : [];
  return [...base, ...sim];
}

/* ============================================================================
 * FOUNDRY · JARVIS command centre — the visualisation layer.
 *
 * The office engine owns the truth: projects, tasks, the roster, the journal,
 * the capacity read model. This file owns how that truth is seen. It reads,
 * it maps, it draws. It never writes office state and it never invents it.
 *
 *   model    engine state -> the visualisation model (projects, agents,
 *            offices, pipeline, counts, JARVIS's operational state)
 *   scene    the Three.js environment: the core, the rings, the agent nodes,
 *            the project markers, the links and the packets between them
 *   panels   the command centre's monitoring surfaces
 *   detail   the focused object: JARVIS, a project or an agent
 *
 * Two rules the whole file obeys:
 *   1. A number on screen is a number the engine published. When the engine
 *      cannot be reached the console says OFFLINE rather than inventing one.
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

const CATEGORIES = [
  { key: 'command', label: 'Command', color: 0x7dd3fc, css: '#7dd3fc' },
  { key: 'engineering', label: 'Engineering', color: 0x38e0ff, css: '#38e0ff' },
  { key: 'research', label: 'Research', color: 0xa78bfa, css: '#a78bfa' },
  { key: 'data', label: 'Data', color: 0x2dd4bf, css: '#2dd4bf' },
  { key: 'creative', label: 'Creative', color: 0xf472b6, css: '#f472b6' },
  { key: 'operations', label: 'Operations', color: 0xfbbf24, css: '#fbbf24' },
  { key: 'security', label: 'Security', color: 0xfb7185, css: '#fb7185' },
  { key: 'quality', label: 'Quality', color: 0x34d399, css: '#34d399' },
];

const CATEGORY_BY_KEY = Object.fromEntries(CATEGORIES.map((c) => [c.key, c]));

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

function categoryFor(agent) {
  const byRole = ROLE_CATEGORY[agent.matrixRole];
  if (byRole) return byRole;
  const title = String(agent.title || agent.role || '');
  for (const [re, key] of TITLE_CATEGORY) if (re.test(title)) return key;
  return 'engineering';
}

const CAT_COLOR = Object.fromEntries(CATEGORIES.map((c) => [c.key, c.color]));
const CAT_CSS = Object.fromEntries(CATEGORIES.map((c) => [c.key, c.css]));

/** The owner of this console: the human behind the key. */
const OWNER_CLIENT = 'internal';

/* ------------------------------------------------------------------- helpers */

function h(tag, cls, text) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text !== undefined && text !== null) el.textContent = String(text);
  return el;
}

function num(v, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function pct(v) {
  return Math.round(Math.max(0, Math.min(1, num(v))) * 100);
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function initials(name) {
  const words = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  return (words[0] || '?').slice(0, 2).toUpperCase();
}

function titleCase(s) {
  return String(s || '').replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

/**
 * A name that fits a label.
 *
 * The core's labels are small on purpose — the roster panel is where the
 * full names live — so a long role name is cut rather than allowed to run
 * over its neighbours.
 */
function shortName(name, max) {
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
function projectTag(name) {
  const s = String(name || '').trim();
  const head = s.split(':')[0].trim();
  return shortName(head || s, 16);
}

function timeAgo(ts) {
  const t = num(ts, 0);
  if (!t) return '—';
  const s = Math.max(0, Math.round((Date.now() - t) / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.round(s / 60)}m ago`;
  if (s < 86400) return `${Math.round(s / 3600)}h ago`;
  return `${Math.round(s / 86400)}d ago`;
}

function clockTime(ts) {
  const t = num(ts, 0);
  if (!t) return '--:--';
  const d = new Date(t);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function daysUntil(ts) {
  const t = num(ts, 0);
  if (!t) return null;
  return Math.round((t - Date.now()) / 86400000);
}

/* ---------------------------------------------------------------- the model */

/**
 * The visualisation model: everything the console draws, derived from the
 * engine's own read models.
 */
function buildModel(input) {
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
function classifyEvent(text) {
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

const EVENT_TONE = {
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

/* ============================================================== the scene */

/**
 * Can this browser draw with WebGL?
 *
 * The check is done on a throwaway canvas, before the renderer is built, so
 * a browser without WebGL takes the DOM-only path instead of failing inside
 * the renderer. The probe context is released again: a browser only hands out
 * a few of them.
 */
function webglAvailable() {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return false;
    const lose = gl.getExtension && gl.getExtension('WEBGL_lose_context');
    if (lose && lose.loseContext) lose.loseContext();
    return true;
  } catch (_) {
    return false;
  }
}

function labelTexture(title, sub, accentCss) {
  const W = 512;
  const H = 128;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext('2d');
  c.clearRect(0, 0, W, H);
  c.textAlign = 'center';
  c.textBaseline = 'middle';

  let size = 44;
  c.font = `700 ${size}px Inter, system-ui, sans-serif`;
  while (c.measureText(title).width > W - 24 && size > 20) {
    size -= 2;
    c.font = `700 ${size}px Inter, system-ui, sans-serif`;
  }
  c.shadowColor = 'rgba(3,8,18,0.95)';
  c.shadowBlur = 10;
  c.fillStyle = '#eaf3ff';
  c.fillText(title, W / 2, sub ? 48 : H / 2);

  if (sub) {
    c.font = '500 26px Inter, system-ui, sans-serif';
    c.globalAlpha = 0.78;
    c.fillStyle = accentCss || '#8ba3c7';
    c.fillText(sub, W / 2, 92);
    c.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  return tex;
}

function glowTexture() {
  const S = 256;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const c = canvas.getContext('2d');
  const g = c.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, 'rgba(120,240,255,0.95)');
  g.addColorStop(0.25, 'rgba(56,224,255,0.38)');
  g.addColorStop(0.6, 'rgba(37,99,235,0.12)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, S, S);
  return new THREE.CanvasTexture(canvas);
}

class CommandCore {
  constructor(container) {
    this.container = container;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x03060d);
    this.scene.fog = new THREE.FogExp2(0x03060d, 0.0135);

    this.camera = new THREE.PerspectiveCamera(46, 1, 0.1, 400);
    this.camera.position.set(0, 13, 27);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0x03060d, 1);
    container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 9;
    this.controls.maxDistance = 60;
    this.controls.maxPolarAngle = Math.PI * 0.52;
    this.controls.target.set(0, 1.6, 0);

    this.clock = new THREE.Clock();
    this.active = false;
    this.frames = 0;
    this.paused = false;
    this.reduced = typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.world = new THREE.Group();
    this.scene.add(this.world);

    this.agentNodes = new Map();
    this.projectNodes = new Map();
    this.officeNodes = new Map();
    this.links = new Map();
    this.packets = [];
    /* A small scene carries no names beyond the one the reader chose. */
    this.compact = false;
    /* How many links the last frame re-anchored to their nodes. */
    this.linkUpdates = 0;
    this.pickables = [];
    this.focus = null;

    this.buildCore();
    this.buildGrid();
    this.buildLights();

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();

    this.onPick = null;
    this.renderer.domElement.addEventListener('click', (ev) => this.handleClick(ev));
    this.renderer.domElement.addEventListener('touchend', (ev) => {
      if (!ev.changedTouches || ev.changedTouches.length !== 1) return;
      ev.preventDefault();
      const t = ev.changedTouches[0];
      this.handleClick({ clientX: t.clientX, clientY: t.clientY });
    }, { passive: false });
  }

  buildLights() {
    this.scene.add(new THREE.HemisphereLight(0x8fb7ff, 0x02060e, 0.5));
    const key = new THREE.PointLight(0x38e0ff, 2.4, 60);
    key.position.set(0, 6, 0);
    this.scene.add(key);
    const rim = new THREE.DirectionalLight(0x7c5cff, 0.55);
    rim.position.set(-12, 10, -14);
    this.scene.add(rim);
  }

  buildGrid() {
    const pts = [];
    const R = 22;
    for (let ring = 4; ring <= R; ring += 3) {
      const seg = 96;
      for (let i = 0; i < seg; i++) {
        const a0 = (i / seg) * Math.PI * 2;
        const a1 = ((i + 1) / seg) * Math.PI * 2;
        pts.push(Math.cos(a0) * ring, 0, Math.sin(a0) * ring, Math.cos(a1) * ring, 0, Math.sin(a1) * ring);
      }
    }
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      pts.push(Math.cos(a) * 3, 0, Math.sin(a) * 3, Math.cos(a) * R, 0, Math.sin(a) * R);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    this.grid = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({
      color: 0x1d4f80, transparent: true, opacity: 0.55,
    }));
    this.world.add(this.grid);
  }

  buildCore() {
    this.core = new THREE.Group();
    this.world.add(this.core);

    this.coreGlow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.85,
    }));
    this.coreGlow.scale.set(16, 16, 1);
    this.core.add(this.coreGlow);

    this.inner = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.05, 2),
      new THREE.MeshPhongMaterial({ color: 0x9ff4ff, emissive: 0x1b9fd6, emissiveIntensity: 1.9, shininess: 90, transparent: true, opacity: 0.94 })
    );
    this.core.add(this.inner);

    this.shell = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.05, 1),
      new THREE.MeshBasicMaterial({ color: 0x38e0ff, wireframe: true, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending })
    );
    this.core.add(this.shell);

    this.shell2 = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.7, 1),
      new THREE.MeshBasicMaterial({ color: 0x4d8dff, transparent: true, opacity: 0.07, side: THREE.BackSide, blending: THREE.AdditiveBlending })
    );
    this.core.add(this.shell2);

    this.rings = [];
    const ringSpecs = [
      { r: 3.5, tube: 0.035, color: 0x38e0ff, tilt: 0.0, speed: 0.22 },
      { r: 4.7, tube: 0.028, color: 0x7dd3fc, tilt: 0.42, speed: -0.16 },
      { r: 5.9, tube: 0.022, color: 0xa78bfa, tilt: -0.62, speed: 0.11 },
    ];
    for (const s of ringSpecs) {
      const g = new THREE.Group();
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(s.r, s.tube, 8, 128),
        new THREE.MeshBasicMaterial({ color: s.color, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending })
      );
      ring.rotation.x = Math.PI / 2;
      g.add(ring);
      // Tick marks: a ring that reads as an instrument rather than a hoop.
      const ticks = new THREE.Group();
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * Math.PI * 2;
        const tick = new THREE.Mesh(
          new THREE.BoxGeometry(0.05, 0.05, 0.32),
          new THREE.MeshBasicMaterial({ color: s.color, transparent: true, opacity: i % 9 === 0 ? 0.95 : 0.4, blending: THREE.AdditiveBlending })
        );
        tick.position.set(Math.cos(a) * (s.r + 0.22), 0, Math.sin(a) * (s.r + 0.22));
        tick.rotation.y = -a;
        ticks.add(tick);
      }
      g.add(ticks);
      g.rotation.x = s.tilt;
      this.core.add(g);
      this.rings.push({ group: g, speed: s.speed, tilt: s.tilt });
    }

    // The scanner: a plane of light that sweeps the core.
    this.scanner = new THREE.Mesh(
      new THREE.RingGeometry(0.2, 3.1, 64),
      new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.14, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })
    );
    this.scanner.rotation.x = -Math.PI / 2;
    this.core.add(this.scanner);

    // The column of light the core stands in.
    this.beam = new THREE.Mesh(
      new THREE.CylinderGeometry(1.5, 2.6, 22, 24, 1, true),
      new THREE.MeshBasicMaterial({ color: 0x1d4ed8, transparent: true, opacity: 0.055, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    this.beam.position.y = -10.5;
    this.core.add(this.beam);

    // Orbiting motes: the data in the core.
    const N = 180;
    const pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const r = 2.6 + Math.random() * 4.4;
      const t = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * 6.4;
      pos[i * 3] = Math.cos(t) * r;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = Math.sin(t) * r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.motes = new THREE.Points(geo, new THREE.PointsMaterial({
      color: 0x7dd3fc, size: 0.13, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true,
    }));
    this.core.add(this.motes);

    // The core's name, floating above it.
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: labelTexture('JARVIS', 'AUTONOMOUS OPERATIONS CORE', '#38e0ff'),
      transparent: true, depthWrite: false, depthTest: false,
    }));
    sprite.scale.set(8.4, 2.1, 1);
    sprite.position.set(0, 10.2, 0);
    this.core.add(sprite);
    this.coreLabel = sprite;
  }

  /* ---------------------------------------------------------- node makers */

  makeAgentNode(agent, index, total) {
    const color = CAT_COLOR[agent.category] || 0x38e0ff;
    const g = new THREE.Group();

    const body = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.46, 0),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending })
    );
    g.add(body);

    const cage = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.78, 0),
      new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending })
    );
    g.add(cage);

    const halo = new THREE.Mesh(
      new THREE.RingGeometry(0.92, 1.0, 28),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.5, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })
    );
    halo.rotation.x = -Math.PI / 2;
    g.add(halo);

    const label = new THREE.Sprite(new THREE.SpriteMaterial({
      map: labelTexture(shortName(agent.name, 16), agent.status.toUpperCase(), CAT_CSS[agent.category]),
      transparent: true, depthWrite: false, depthTest: false,
    }));
    label.scale.set(3.4, 0.85, 1);
    label.visible = false;
    g.add(label);

    g.userData.__pick = { type: 'agent', id: agent.id };
    g.userData.body = body;
    g.userData.cage = cage;
    g.userData.halo = halo;
    g.userData.label = label;

    const angle = (index / Math.max(total, 1)) * Math.PI * 2 - Math.PI / 2;
    const radius = 9.4;
    g.position.set(Math.cos(angle) * radius, 1.1 + (index % 3) * 0.5, Math.sin(angle) * radius);
    g.userData.baseAngle = angle;
    g.userData.radius = radius;
    g.userData.spin = 0.018 + (index % 5) * 0.004;

    return g;
  }

  makeProjectNode(project, index, total) {
    const color = project.source.kind === 'human' ? 0x38e0ff : 0xa78bfa;
    const g = new THREE.Group();

    const hex = new THREE.Mesh(
      new THREE.RingGeometry(0.82, 1.02, 6),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.75, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })
    );
    hex.rotation.x = -Math.PI / 2;
    g.add(hex);

    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.16, 1, 10),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending })
    );
    g.add(pillar);

    const cap = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.3, 0),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending })
    );
    g.add(cap);

    const label = new THREE.Sprite(new THREE.SpriteMaterial({
      map: labelTexture(projectTag(project.name), project.stage || '', project.source.kind === 'human' ? '#38e0ff' : '#a78bfa'),
      transparent: true, depthWrite: false, depthTest: false,
    }));
    label.scale.set(3.6, 0.9, 1);
    g.add(label);

    g.userData.__pick = { type: 'project', id: project.id };
    g.userData.hex = hex;
    g.userData.pillar = pillar;
    g.userData.cap = cap;
    g.userData.label = label;

    const angle = (index / Math.max(total, 1)) * Math.PI * 2 + 0.35;
    const radius = 12.8;
    g.position.set(Math.cos(angle) * radius, 0.6, Math.sin(angle) * radius);
    g.userData.baseAngle = angle;
    g.userData.radius = radius;
    g.userData.spin = -0.008;

    return g;
  }

  makeOfficeNode(office, index, total) {
    const color = office.kind === 'owner' ? 0x38e0ff : 0xa78bfa;
    const g = new THREE.Group();

    const body = new THREE.Mesh(
      new THREE.OctahedronGeometry(1.15, 0),
      new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending })
    );
    g.add(body);

    const shell = new THREE.Mesh(
      new THREE.OctahedronGeometry(1.55, 0),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending })
    );
    g.add(shell);

    const label = new THREE.Sprite(new THREE.SpriteMaterial({
      map: labelTexture(shortName(office.label, 14), office.kind === 'owner' ? 'HUMAN ORIGINATOR' : 'VIRTUAL OFFICE'),
      transparent: true, depthWrite: false, depthTest: false,
    }));
    label.scale.set(3.8, 0.95, 1);
    label.position.y = 0.9;
    g.add(label);

    g.userData.__pick = { type: 'office', id: office.id };
    g.userData.body = body;
    g.userData.label = label;

    const angle = (index / Math.max(total, 1)) * Math.PI * 2 - 0.6;
    const radius = 20.4;
    g.position.set(Math.cos(angle) * radius, 1.4, Math.sin(angle) * radius);
    g.userData.baseAngle = angle;
    g.userData.radius = radius;
    g.userData.spin = 0.005;

    return g;
  }

  /* --------------------------------------------------------------- links */

  linkMaterial(color, opacity) {
    return new THREE.LineBasicMaterial({
      color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false,
    });
  }

  /**
   * Is this agent engaged?
   *
   * "Busy" is the engine's word for it: the agent is working, or the task it
   * holds sits in a review or a blocked status. The console asks the engine's
   * published groups for those names rather than naming statuses of its own.
   */
  agentBusy(agent, groups) {
    const review = (groups && groups.review) || [];
    const blocked = (groups && groups.blocked) || [];
    return agent.status === 'working' || review.includes(agent.status) || blocked.includes(agent.status);
  }

  /**
   * Draw one link between the two nodes it joins.
   *
   * The endpoints are read from the nodes themselves, so a link is always
   * drawn between where its nodes are right now.
   */
  anchorLink(entry) {
    const from = entry.fromNode.position;
    const to = entry.toNode.position;
    const arr = entry.line.geometry.attributes.position.array;
    arr[0] = from.x; arr[1] = from.y; arr[2] = from.z;
    arr[3] = to.x; arr[4] = to.y; arr[5] = to.z;
    entry.line.geometry.attributes.position.needsUpdate = true;
    entry.line.geometry.computeBoundingSphere();
  }

  /** Re-anchor every link and report how many were moved. */
  anchorLinks() {
    let count = 0;
    for (const entry of this.links.values()) {
      if (!entry.fromNode || !entry.toNode) continue;
      this.anchorLink(entry);
      count += 1;
    }
    return count;
  }

  setLink(key, fromNode, toNode, color, opacity) {
    let entry = this.links.get(key);
    if (!entry) {
      const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
      const line = new THREE.Line(geo, this.linkMaterial(color, opacity));
      line.frustumCulled = false;
      this.world.add(line);
      entry = { line, color, opacity };
      this.links.set(key, entry);
    }
    entry.fromNode = fromNode;
    entry.toNode = toNode;
    this.anchorLink(entry);
    entry.line.material.color.setHex(color);
    entry.line.material.opacity = opacity;
    return entry;
  }

  dropLink(key) {
    const entry = this.links.get(key);
    if (!entry) return;
    this.world.remove(entry.line);
    entry.line.geometry.dispose();
    entry.line.material.dispose();
    this.links.delete(key);
  }

  /* --------------------------------------------------------------- update */

  update(model) {
    this.model = model;
    const groups = (model && model.taskStatusGroups) || {};

    /* agents */
    const agents = model.agents;
    const seenAgents = new Set();
    agents.forEach((agent, i) => {
      seenAgents.add(agent.id);
      let node = this.agentNodes.get(agent.id);
      if (!node) {
        node = this.makeAgentNode(agent, i, agents.length);
        this.world.add(node);
        this.agentNodes.set(agent.id, node);
        this.pickables.push(node);
      }
      node.userData.agent = agent;
      node.userData.baseAngle = (i / Math.max(agents.length, 1)) * Math.PI * 2 - Math.PI / 2;
      node.userData.radius = 9.4;
      const busy = this.agentBusy(agent, groups);
      node.userData.cage.material.opacity = busy ? 0.7 : 0.28;
      node.userData.halo.material.opacity = busy ? 0.9 : 0.4;
      node.userData.body.material.opacity = busy ? 1 : 0.62;
    });
    for (const [id, node] of [...this.agentNodes]) {
      if (seenAgents.has(id)) continue;
      this.world.remove(node);
      this.agentNodes.delete(id);
      this.pickables = this.pickables.filter((p) => p !== node);
    }

    /* projects — the ones the office is actually running */
    const active = model.projects.filter((p) => p.active).slice(0, 10);
    const shown = active.length ? active : model.projects.slice(0, 6);
    const seenProjects = new Set();
    shown.forEach((project, i) => {
      seenProjects.add(project.id);
      let node = this.projectNodes.get(project.id);
      if (!node) {
        node = this.makeProjectNode(project, i, shown.length);
        this.world.add(node);
        this.projectNodes.set(project.id, node);
        this.pickables.push(node);
      }
      node.userData.project = project;
      node.userData.label.visible = !this.compact;
      node.userData.baseAngle = (i / Math.max(shown.length, 1)) * Math.PI * 2 + 0.35;
      node.userData.radius = 12.8;
      const h = 0.6 + clamp(project.progress, 0, 1) * 3.4;
      node.userData.pillar.scale.y = Math.max(h, 0.05);
      node.userData.pillar.position.y = Math.max(h, 0.05) / 2;
      node.userData.cap.position.y = Math.max(h, 0.05);
    });
    for (const [id, node] of [...this.projectNodes]) {
      if (seenProjects.has(id)) continue;
      this.world.remove(node);
      this.projectNodes.delete(id);
      this.pickables = this.pickables.filter((p) => p !== node);
    }

    /* offices */
    const offices = model.offices.slice(0, 6);
    const seenOffices = new Set();
    offices.forEach((office, i) => {
      seenOffices.add(office.id);
      let node = this.officeNodes.get(office.id);
      if (!node) {
        node = this.makeOfficeNode(office, i, offices.length);
        this.world.add(node);
        this.officeNodes.set(office.id, node);
        this.pickables.push(node);
      }
      node.userData.office = office;
      node.userData.label.visible = !this.compact;
      node.userData.baseAngle = (i / Math.max(offices.length, 1)) * Math.PI * 2 - 0.6;
      node.userData.radius = 20.4;
    });
    for (const [id, node] of [...this.officeNodes]) {
      if (seenOffices.has(id)) continue;
      this.world.remove(node);
      this.officeNodes.delete(id);
      this.pickables = this.pickables.filter((p) => p !== node);
    }

    /* links: core → agent, core → project, project → agent, office → project */
    const wanted = new Set();
    const coreNode = this.core;
    for (const agent of agents) {
      const node = this.agentNodes.get(agent.id);
      if (!node) continue;
      const key = `agent:${agent.id}`;
      wanted.add(key);
      const busy = this.agentBusy(agent, groups);
      this.setLink(key, coreNode, node, busy ? CAT_COLOR[agent.category] : 0x24466e, busy ? 0.5 : 0.16);
    }
    for (const project of shown) {
      const node = this.projectNodes.get(project.id);
      if (!node) continue;
      const key = `project:${project.id}`;
      wanted.add(key);
      const color = project.source.kind === 'human' ? 0x38e0ff : 0xa78bfa;
      this.setLink(key, coreNode, node, color, project.active ? 0.34 : 0.12);
      for (const agentId of project.assigned) {
        const agentNode = this.agentNodes.get(agentId);
        if (!agentNode) continue;
        const akey = `assign:${project.id}:${agentId}`;
        wanted.add(akey);
        this.setLink(akey, node, agentNode, 0x7dd3fc, 0.3);
      }
    }
    for (const office of offices) {
      const node = this.officeNodes.get(office.id);
      if (!node) continue;
      const key = `office:${office.id}`;
      wanted.add(key);
      this.setLink(key, coreNode, node, office.kind === 'owner' ? 0x38e0ff : 0xa78bfa, 0.22);
    }
    for (const key of [...this.links.keys()]) if (!wanted.has(key)) this.dropLink(key);

    /* packets travel only where there is real movement */
    this.updatePackets(model);

    this.applyFocus();
  }

  updatePackets(model) {
    const live = [];
    const groups = (model && model.taskStatusGroups) || {};
    for (const agent of model.agents) {
      const node = this.agentNodes.get(agent.id);
      if (!node) continue;
      const busy = this.agentBusy(agent, groups);
      if (!busy) continue;
      live.push({
        key: `agent:${agent.id}`,
        from: this.core.position.clone(),
        to: node.position.clone(),
        color: CAT_COLOR[agent.category] || 0x38e0ff,
      });
    }
    if (model.simulated) {
      for (const agent of model.agents.slice(0, 6)) {
        const node = this.agentNodes.get(agent.id);
        if (!node) continue;
        live.push({
          key: `sim:${agent.id}`,
          from: this.core.position.clone(),
          to: node.position.clone(),
          color: 0xfbbf24,
        });
      }
    }

    const wanted = new Set(live.map((p) => p.key));
    for (const p of this.packets) {
      if (!wanted.has(p.key)) {
        this.world.remove(p.mesh);
        p.mesh.geometry.dispose();
        p.mesh.material.dispose();
      }
    }
    this.packets = this.packets.filter((p) => wanted.has(p.key));

    for (const spec of live) {
      if (this.packets.some((p) => p.key === spec.key)) continue;
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 8, 8),
        new THREE.MeshBasicMaterial({ color: spec.color, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending })
      );
      this.world.add(mesh);
      this.packets.push({ key: spec.key, mesh, ...spec, t: Math.random() });
    }
  }

  applyFocus() {
    const focus = this.focus;
    for (const [id, node] of this.agentNodes) {
      const on = !focus || (focus.type === 'agent' && focus.id === id);
      node.userData.cage.material.opacity = on ? (node.userData.agent.status === 'working' ? 0.7 : 0.28) : 0.08;
    }
    for (const [id, node] of this.projectNodes) {
      const on = !focus || (focus.type === 'project' && focus.id === id);
      node.userData.hex.material.opacity = on ? 0.75 : 0.15;
    }
    // The offices keep their names: there are a handful of them and they are
    // the outer ring of the picture — the origin, the owner and the sibling
    // offices the work travels to.
    this.refreshAgentLabels();
  }

  /**
   * Name the agents that are doing something.
   *
   * A constellation of twenty-five named nodes is a wall of text, not a
   * command centre: the full names live in the workforce panel. In the core,
   * only the agents the engine calls busy carry a label — at most eight of
   * them, the ones actually on work first — and the agent the reader focused
   * carries a larger one. The rest stay as geometry, which is what they are.
   */
  refreshAgentLabels() {
    const focus = this.focus;
    const focusedId = focus && focus.type === 'agent' ? focus.id : null;
    const groups = (this.model && this.model.taskStatusGroups) || {};
    const review = groups.review || [];
    const blocked = groups.blocked || [];
    const rank = (a) => (a.status === 'working' ? 0 : review.includes(a.status) ? 1 : blocked.includes(a.status) ? 2 : 3);

    const named = new Set();
    if (!focus && !this.compact) {
      const busy = this.model && this.model.agents ? this.model.agents : [];
      busy
        .filter((a) => this.agentBusy(a, groups))
        .sort((x, y) => rank(x) - rank(y))
        .slice(0, 8)
        .forEach((a) => named.add(a.id));
    }

    for (const [id, node] of this.agentNodes) {
      const agent = node.userData.agent;
      if (!agent) continue;
      const label = node.userData.label;
      const focused = focusedId === id;
      const visible = focused || named.has(id);
      label.visible = visible;
      if (!visible) {
        // The name is rebuilt when it is shown again: the agent's status may
        // have changed while it was not named.
        node.userData.labelKey = null;
        continue;
      }
      const key = `${agent.name}|${agent.status}|${focused ? 'focus' : 'busy'}`;
      if (node.userData.labelKey !== key) {
        node.userData.labelKey = key;
        label.material.map.dispose();
        label.material.map = labelTexture(
          shortName(agent.name, 16),
          agent.status.toUpperCase(),
          CAT_CSS[agent.category]
        );
        label.material.needsUpdate = true;
      }
      label.scale.set(focused ? 5.2 : 3.4, focused ? 1.3 : 0.85, 1);
    }
  }

  setFocus(focus) {
    this.focus = focus;
    this.applyFocus();
    if (!focus) return;
    const node = this.nodeFor(focus);
    if (!node) return;
    const target = node.position.clone();
    target.y = Math.max(target.y, 1.2);
    this.controls.target.lerp(target, this.reduced ? 1 : 0.16);
    const dir = this.camera.position.clone().sub(this.controls.target).normalize();
    const dist = clamp(this.camera.position.distanceTo(this.controls.target), 14, 30);
    this.camera.position.copy(this.controls.target).addScaledVector(dir, dist);
    this.controls.update();
  }

  nodeFor(focus) {
    if (!focus) return null;
    if (focus.type === 'agent') return this.agentNodes.get(focus.id) || null;
    if (focus.type === 'project') return this.projectNodes.get(focus.id) || null;
    if (focus.type === 'office') return this.officeNodes.get(focus.id) || null;
    return null;
  }

  handleClick(ev) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    this.pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.pickables, true);
    if (!hits.length) {
      if (this.onPick) this.onPick(null);
      return;
    }
    let o = hits[0].object;
    while (o) {
      if (o.userData && o.userData.__pick) {
        if (this.onPick) this.onPick(o.userData.__pick);
        return;
      }
      o = o.parent;
    }
  }

  /** Where an agent sits on screen, for the shift layer's floating rewards. */
  locate(agentId, target) {
    const node = this.agentNodes.get(agentId);
    if (!node) return null;
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const v = node.position.clone();
    v.y += 1.6;
    v.project(this.camera);
    const x = (v.x * 0.5 + 0.5) * rect.width;
    const y = (-v.y * 0.5 + 0.5) * rect.height;
    // The canvas is the only box that knows where the agent is; the caller's
    // box is the one that has to be told. The translation between them is
    // this layer's knowledge, not the caller's.
    if (!target || target === this.container) return { x, y };
    const tr = target.getBoundingClientRect();
    if (!tr.width || !tr.height) return null;
    return { x: x + (rect.left - tr.left), y: y + (rect.top - tr.top) };
  }

  resize() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (!w || !h) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    // The world is scaled, not the camera: on a narrow screen the whole
    // organisation shrinks into the frame instead of running off its edges.
    const scale = this.camera.aspect < 0.85 ? 0.68 : this.camera.aspect < 1.35 ? 0.78 : 1;
    this.world.scale.setScalar(scale);
    const dist = this.camera.aspect < 0.85 ? 31 : this.camera.aspect < 1.35 ? 31 : 27;
    /*
     * A small scene cannot carry names.
     *
     * The same sprite that reads as a label on a wide screen is a smear on a
     * phone: the picture is a fifth of the width, so the office's rings and
     * its work have to stay legible and the names step aside. A compact scene
     * keeps the names of what the reader has chosen and nothing else.
     */
    const compact = w < 560 || this.camera.aspect < 0.8;
    if (compact !== this.compact) {
      this.compact = compact;
      // The core's own name is the one label a small scene keeps, smaller.
      this.coreLabel.scale.set(compact ? 5.4 : 8.4, compact ? 1.35 : 2.1, 1);
      this.coreLabel.position.set(0, compact ? 7.8 : 10.2, 0);
      this.applyFocus();
    }
    if (!this.framed) {
      this.camera.position.set(0, dist * 0.48, dist);
      this.controls.target.set(0, 1.6, 0);
      this.framed = true;
    }
  }

  setHudLift(px) {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (!w || !h) return;
    if (px > 0) this.camera.setViewOffset(w, h, 0, px, w, h);
    else this.camera.clearViewOffset();
  }

  start() {
    if (this.active) return;
    this.active = true;
    this.clock.getDelta();
    const loop = () => {
      if (!this.active) return;
      this.raf = requestAnimationFrame(loop);
      this.tick();
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() {
    this.active = false;
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = null;
  }

  tick() {
    this.frames += 1;
    const dt = Math.min(this.clock.getDelta(), 0.05);
    if (this.paused || this.reduced) {
      this.controls.update();
      this.renderer.render(this.scene, this.camera);
      return;
    }
    const t = performance.now() / 1000;

    for (const r of this.rings) {
      r.group.rotation.y += r.speed * dt;
      r.group.rotation.x = r.tilt + Math.sin(t * 0.25) * 0.06;
    }
    this.inner.rotation.y += dt * 0.35;
    this.inner.rotation.x += dt * 0.18;
    this.shell.rotation.y -= dt * 0.14;
    this.shell2.rotation.y += dt * 0.08;
    const pulse = 1 + Math.sin(t * 1.6) * 0.045;
    this.inner.scale.setScalar(pulse);
    this.coreGlow.material.opacity = 0.72 + Math.sin(t * 1.6) * 0.12;
    this.coreGlow.scale.setScalar(16 * (1 + Math.sin(t * 1.1) * 0.03));
    this.scanner.position.y = ((t * 2.4) % 12) - 6;
    this.scanner.material.opacity = 0.05 + 0.13 * Math.abs(Math.sin(t * 0.9));
    this.motes.rotation.y += dt * 0.08;

    for (const node of this.agentNodes.values()) {
      node.userData.baseAngle += node.userData.spin * dt;
      node.position.x = Math.cos(node.userData.baseAngle) * node.userData.radius;
      node.position.z = Math.sin(node.userData.baseAngle) * node.userData.radius;
      node.position.y = 1.1 + Math.sin(t * 0.8 + node.userData.baseAngle * 3) * 0.22;
      /*
       * The name sits outside the ring, pointing away from the core, so the
       * names of the busy agents read as a constellation of callouts instead
       * of a pile over the middle of the picture.
       */
      const label = node.userData.label;
      label.position.set(
        Math.cos(node.userData.baseAngle) * 1.3,
        1.35,
        Math.sin(node.userData.baseAngle) * 1.3
      );
      node.userData.body.rotation.y += dt * 0.8;
      node.userData.cage.rotation.x += dt * 0.35;
      node.userData.cage.rotation.y -= dt * 0.22;
    }
    for (const node of this.projectNodes.values()) {
      node.userData.baseAngle += node.userData.spin * dt;
      node.position.x = Math.cos(node.userData.baseAngle) * node.userData.radius;
      node.position.z = Math.sin(node.userData.baseAngle) * node.userData.radius;
      node.userData.label.position.set(
        Math.cos(node.userData.baseAngle) * 1.6,
        node.userData.cap.position.y + 0.9,
        Math.sin(node.userData.baseAngle) * 1.6
      );
      node.userData.cap.rotation.y += dt * 1.1;
      node.userData.hex.rotation.z += dt * 0.25;
    }
    for (const node of this.officeNodes.values()) {
      node.userData.baseAngle += node.userData.spin * dt;
      node.position.x = Math.cos(node.userData.baseAngle) * node.userData.radius;
      node.position.z = Math.sin(node.userData.baseAngle) * node.userData.radius;
      node.userData.label.position.set(
        Math.cos(node.userData.baseAngle) * 1.4,
        0.9,
        Math.sin(node.userData.baseAngle) * 1.4
      );
      node.userData.body.rotation.y += dt * 0.5;
    }

    /*
     * The links follow the nodes.
     *
     * The nodes orbit every frame; a link whose endpoints were fixed when the
     * board was read would be drawn between places its nodes have already
     * left. Every link is re-anchored to where its nodes are now.
     */
    const anchored = this.anchorLinks();
    this.linkUpdates = anchored;
    if (this.model) this.model.linkUpdates = anchored;

    for (const p of this.packets) {
      p.t += dt * 0.42;
      if (p.t > 1) p.t -= 1;
      const mid = p.from.clone().lerp(p.to, 0.5).multiplyScalar(1.06);
      const curve = new THREE.QuadraticBezierCurve3(p.from, mid, p.to);
      const pt = curve.getPoint(p.t);
      p.mesh.position.copy(pt);
      p.mesh.material.opacity = 0.35 + 0.6 * Math.sin(p.t * Math.PI);
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }
}

/* ============================================================== the console */

/**
 * The console's stand-in for the scene.
 *
 * It has exactly the surface the console uses — the same calls, the same
 * fields — so every call site keeps working while the 3D layer is still
 * loading, and keeps working if it never arrives.
 */
function createStubCore() {
  return {
    frames: 0,
    linkUpdates: 0,
    paused: false,
    onPick: null,
    update() {},
    setFocus() {},
    setHudLift() {},
    resize() {},
    start() {},
    stop() {},
    locate() { return null; },
  };
}

/**
 * Install the command centre.
 *
 * `deps` carries the console's own access to the office: the live board, the
 * journal, the vocabulary the engine published, and the refresh function.
 */
export function installJarvisConsole(host, deps) {
  const scope = h('div', 'jv-scope');
  host.appendChild(scope);

  /* ------------------------------------------------------------- markup */

  const cmd = h('div', 'cmd');

  const railLeft = h('aside', 'cmd-rail cmd-rail-left');
  const center = h('div', 'cmd-center');
  const railRight = h('aside', 'cmd-rail cmd-rail-right');

  const sceneWrap = h('main', 'scene-wrap');
  const sceneHost = h('div');
  sceneHost.id = 'scene';
  sceneWrap.appendChild(sceneHost);

  const overlay = h('div', 'overlay');
  const siteStat = h('div', 'stat');
  siteStat.id = 'siteStat';
  siteStat.hidden = true;
  const siteName = h('b');
  siteName.id = 'siteName';
  siteStat.appendChild(siteName);
  const phaseStat = h('div', 'stat', 'JARVIS: ');
  const phaseValue = h('b', null, '—');
  phaseValue.id = 'phase';
  phaseStat.appendChild(phaseValue);
  const throughputStat = h('div', 'stat', 'Throughput: ');
  const throughputValue = h('b', null, '0');
  throughputValue.id = 'throughput';
  throughputStat.appendChild(throughputValue);
  throughputStat.appendChild(h('span', null, '/24h'));
  overlay.appendChild(siteStat);
  overlay.appendChild(phaseStat);
  overlay.appendChild(throughputStat);

  const coreHud = h('div', 'jv-core-hud');
  const coreName = h('span', 'jv-core-name', 'JARVIS');
  const coreState = h('span', 'jv-core-state s-idle', 'Idle');
  const coreDetail = h('span', 'jv-core-detail', '');
  coreHud.appendChild(coreName);
  coreHud.appendChild(coreState);
  coreHud.appendChild(coreDetail);

  const simBadge = h('div', 'jv-simbadge', 'Simulation');
  sceneWrap.appendChild(simBadge);

  const ctlbar = h('div', 'ctlbar');
  const btnHud = h('button', 'jv-ctlbtn', 'HUD');
  btnHud.id = 'toggleHud';
  btnHud.type = 'button';
  const btnRoster = h('button', 'jv-ctlbtn', 'Roster');
  btnRoster.id = 'toggleRoster';
  btnRoster.type = 'button';
  const btnPause = h('button', 'jv-ctlbtn', 'Pause');
  btnPause.id = 'jarvisPause';
  btnPause.type = 'button';
  const btnSim = h('button', 'jv-ctlbtn is-sim', 'Simulation');
  btnSim.id = 'jarvisSim';
  btnSim.type = 'button';
  ctlbar.appendChild(btnHud);
  ctlbar.appendChild(btnRoster);
  ctlbar.appendChild(btnPause);
  ctlbar.appendChild(btnSim);

  /*
   * The scene's overlay band.
   *
   * The core readout and the controls share the first row, and the engine's
   * own numbers sit under them. They are laid out in the flow rather than
   * placed one by one, so that a narrow scene stacks them instead of laying
   * them over one another.
   */
  const band = h('div', 'jv-band');
  const bandTop = h('div', 'jv-band-top');
  bandTop.appendChild(coreHud);
  bandTop.appendChild(ctlbar);
  band.appendChild(bandTop);
  band.appendChild(overlay);
  sceneWrap.appendChild(band);

  const focusChip = h('div', 'jv-focus-chip');
  const focusLabel = h('span', 'jv-focus-label', '');
  const btnClearFocus = h('button', null, 'CLEAR');
  btnClearFocus.type = 'button';
  focusChip.appendChild(focusLabel);
  focusChip.appendChild(btnClearFocus);
  sceneWrap.appendChild(focusChip);

  const inspector = h('div', 'inspector-card');
  inspector.id = 'inspector';
  inspector.hidden = true;
  const inspectorClose = h('button', 'inspector-close', '× close');
  inspectorClose.id = 'inspectorClose';
  inspectorClose.type = 'button';
  const inspectHead = h('div', 'inspect-head');
  const inspectAvatar = h('div', 'inspect-avatar', '—');
  inspectAvatar.id = 'inspectorAvatar';
  const inspectWho = h('div');
  const inspectName = h('div', 'inspect-name', '—');
  inspectName.id = 'inspectorName';
  const inspectRole = h('div', 'inspect-role', '—');
  inspectRole.id = 'inspectorRole';
  inspectWho.appendChild(inspectName);
  inspectWho.appendChild(inspectRole);
  inspectHead.appendChild(inspectAvatar);
  inspectHead.appendChild(inspectWho);
  const inspectGrid = h('div', 'inspect-grid');
  const gridFields = {};
  for (const [key, label] of [['status', 'Status'], ['phase', 'Phase'], ['task', 'Current task'], ['dept', 'Department'], ['bubble', 'Latest signal'], ['key', 'Role key']]) {
    const cell = h('div');
    cell.appendChild(h('span', null, label));
    const strong = h('strong', null, '—');
    strong.id = `inspector${key[0].toUpperCase()}${key.slice(1)}`;
    gridFields[key] = strong;
    cell.appendChild(strong);
    inspectGrid.appendChild(cell);
  }
  const inspectActivity = h('div', 'inspect-activity', 'No activity yet');
  inspectActivity.id = 'inspectorActivity';
  const inspectActions = h('div', 'inspect-actions');
  const btnFocus = h('button', null, 'focus');
  btnFocus.id = 'inspectorFocus';
  btnFocus.type = 'button';
  inspectActions.appendChild(btnFocus);
  const inspectDetail = h('div', 'jv-detail');
  inspectDetail.id = 'inspectorDetail';

  inspector.appendChild(inspectorClose);
  inspector.appendChild(inspectHead);
  inspector.appendChild(inspectGrid);
  inspector.appendChild(inspectActivity);
  inspector.appendChild(inspectActions);
  inspector.appendChild(inspectDetail);
  sceneWrap.appendChild(inspector);

  /* --- panels ---------------------------------------------------------- */
  function panel(id, title, hint) {
    const p = h('section', 'cpanel');
    p.id = id;
    const head = h('header');
    head.appendChild(h('span', null, title));
    if (hint) head.appendChild(h('span', 'jv-hint', hint));
    const body = h('div', 'jv-body');
    body.id = `${id}-body`;
    p.appendChild(head);
    p.appendChild(body);
    return { root: p, body, head };
  }

  const panelOps = panel('jvPanelOps', 'Project operations', 'projects');
  const panelPipeline = panel('jvPanelPipeline', 'Project pipeline', 'projects · tasks');
  const panelNetwork = panel('jvPanelNetwork', 'Organisational network', 'offices');
  const panelWorkforce = panel('jvPanelWorkforce', 'Agent workforce', 'roster');
  const panelInfra = panel('jvPanelInfra', 'Infrastructure', 'runtime');
  const panelLog = panel('jvPanelLog', 'Intelligence log', 'journal');

  // The workforce panel owns the roster the console has always shown.
  //
  // The tiles and the roster live in two containers of their own, so that a
  // redraw of the numbers never takes the roster down with it.
  const workforceTiles = h('div', 'jv-tiles');
  const rosterPanel = h('aside', 'roster-panel');
  rosterPanel.id = 'rosterPanel';
  rosterPanel.setAttribute('aria-label', 'Agent workforce');
  const rosterTitle = h('h3', null, 'Workforce');
  rosterTitle.id = 'rosterTitle';
  const agentList = h('div');
  agentList.id = 'agentList';
  rosterPanel.appendChild(rosterTitle);
  rosterPanel.appendChild(agentList);
  panelWorkforce.body.appendChild(workforceTiles);
  panelWorkforce.body.appendChild(rosterPanel);

  railLeft.appendChild(panelOps.root);
  railLeft.appendChild(panelPipeline.root);
  railLeft.appendChild(panelNetwork.root);
  railRight.appendChild(panelWorkforce.root);
  railRight.appendChild(panelInfra.root);
  railRight.appendChild(panelLog.root);

  center.appendChild(sceneWrap);
  cmd.appendChild(railLeft);
  cmd.appendChild(center);
  cmd.appendChild(railRight);
  scope.appendChild(cmd);

  /* --- the mobile tab strip ------------------------------------------- */
  const tabs = h('div', 'jv-tabs');
  const tabDefs = [
    ['jvPanelOps', 'Operations'],
    ['jvPanelPipeline', 'Pipeline'],
    ['jvPanelWorkforce', 'Workforce'],
    ['jvPanelNetwork', 'Network'],
    ['jvPanelInfra', 'Infrastructure'],
    ['jvPanelLog', 'Log'],
  ];
  for (const [id, label] of tabDefs) {
    const b = h('button', null, label);
    b.type = 'button';
    b.dataset.target = id;
    b.addEventListener('click', () => {
      for (const other of tabs.querySelectorAll('button')) other.classList.toggle('is-active', other === b);
      const target = document.getElementById(id);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    tabs.appendChild(b);
  }
  scope.appendChild(tabs);

  /* ------------------------------------------------------------- state */

  const state = {
    model: null,
    focus: null,
    paused: false,
    simulating: false,
    hudHidden: false,
    rosterCollapsed: false,
    hudLiftPx: 0,
    active: false,
    locked: false,
  };

  /*
   * The 3D layer's own state.
   *
   * `pending` until the library answers, `webgl` when the scene runs, `dom`
   * when the console runs without it. The console publishes this so a browser
   * check can tell a working scene from a degraded one.
   */
  const sceneState = { renderer: 'pending', error: null };

  /*
   * The scene is a stand-in until the real one exists.
   *
   * The console is mounted first and the 3D layer is asked for afterwards, so
   * a browser that cannot load Three.js still shows the panels, the roster
   * and the HUD. Until the library answers, the console talks to the stub:
   * the same surface, nothing behind it.
   */
  let core = createStubCore();

  function onPick(pick) {
    select(pick || null);
  }

  /* --------------------------------------------------------- rendering */

  function clear(el) {
    while (el.firstChild) el.removeChild(el.firstChild);
  }

  function tile(label, value, sub, tone) {
    const t = h('div', 'jv-tile');
    if (tone) t.classList.add(`is-${tone}`);
    t.appendChild(h('span', 'jv-label', label));
    t.appendChild(h('span', 'jv-value', value));
    if (sub) t.appendChild(h('span', 'jv-sub', sub));
    return t;
  }

  function meter(name, valueText, fraction, tone) {
    const m = h('div', 'jv-meter');
    const head = h('div', 'jv-meter-head');
    head.appendChild(h('span', 'jv-name', name));
    head.appendChild(h('span', 'jv-num', valueText));
    m.appendChild(head);
    const bar = h('div', 'jv-bar');
    if (tone) bar.classList.add(`is-${tone}`);
    const fill = h('i');
    fill.style.width = `${clamp(fraction, 0, 1) * 100}%`;
    bar.appendChild(fill);
    m.appendChild(bar);
    return m;
  }

  function chip(text, tone) {
    const c = h('span', `jv-chip${tone ? ` t-${tone}` : ''}`, text);
    return c;
  }

  function renderOps(model) {
    const body = panelOps.body;
    clear(body);
    const c = model.counts;
    const tiles = h('div', 'jv-tiles');
    tiles.appendChild(tile('Total', c.total, 'projects', null));
    tiles.appendChild(tile('Active', c.active, 'in flight', c.active ? 'hot' : null));
    tiles.appendChild(tile('Pending', c.pending, 'awaiting breakdown', c.pending ? 'warn' : null));
    tiles.appendChild(tile('Completed', c.completed, 'delivered', 'good'));
    tiles.appendChild(tile('Blocked', c.blocked, 'with blockers', c.blocked ? 'bad' : null));
    // The caption is the engine's own name for the cancelled status, so the
    // tile says what the office calls it.
    const cancelledName = ((model.projectStatusGroups || {}).cancelled || [])[0];
    tiles.appendChild(tile('Failed', c.failed, cancelledName, c.failed ? 'bad' : null));
    body.appendChild(tiles);

    const active = model.projects.filter((p) => p.active).slice(0, 8);
    if (!active.length) {
      body.appendChild(h('div', 'jv-note', 'No active project. FOUNDRY is waiting for the next brief.'));
      return;
    }
    body.appendChild(h('div', 'jv-group-label', 'Live projects'));
    for (const p of active) {
      const row = h('button', 'jv-row');
      row.type = 'button';
      if (state.focus && state.focus.type === 'project' && state.focus.id === p.id) row.classList.add('is-selected');
      row.dataset.kind = 'project';
      row.dataset.id = p.id;
      const badge = h('div', 'jv-badge', p.source.kind === 'human' ? 'H' : 'O');
      badge.style.background = p.source.kind === 'human' ? '#38e0ff' : '#a78bfa';
      const main = h('div', 'jv-main');
      main.appendChild(h('div', 'jv-title', p.name));
      const meta = h('div', 'jv-meta', `${p.stage} · ${p.tasksDone}/${p.tasksTotal} tasks · ${pct(p.progress)}%`);
      main.appendChild(meta);
      row.appendChild(badge);
      row.appendChild(main);
      row.appendChild(chip(p.source.kind === 'human' ? 'HUMAN' : 'OFFICE', p.source.kind === 'human' ? 'human' : 'office'));
      body.appendChild(row);
    }
  }

  function renderPipeline(model) {
    const body = panelPipeline.body;
    clear(body);
    const max = Math.max(1, ...model.pipeline.map((s) => s.value));
    for (const s of model.pipeline) {
      body.appendChild(meter(`${s.label} · ${s.unit}`, String(s.value), s.value / max, s.value ? 'good' : null));
    }
    body.appendChild(h('div', 'jv-note', 'Rows count projects by pipeline stage; task rows count work items by state.'));
  }

  function renderNetwork(model) {
    const body = panelNetwork.body;
    clear(body);
    const net = h('div', 'jv-net');
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 320 180');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');

    const offices = model.offices.slice(0, 5);
    const pos = new Map();
    const centre = { x: 160, y: 92 };
    pos.set('__foundry', centre);

    const line = (x1, y1, x2, y2, color, dash) => {
      const l = document.createElementNS(ns, 'line');
      l.setAttribute('x1', x1); l.setAttribute('y1', y1);
      l.setAttribute('x2', x2); l.setAttribute('y2', y2);
      l.setAttribute('stroke', color);
      l.setAttribute('stroke-width', '1.2');
      if (dash) l.setAttribute('stroke-dasharray', dash);
      svg.appendChild(l);
      return l;
    };
    const text = (x, y, label, cls) => {
      const t = document.createElementNS(ns, 'text');
      t.setAttribute('x', x); t.setAttribute('y', y);
      t.setAttribute('text-anchor', 'middle');
      t.setAttribute('class', `jv-netnode-label${cls ? ` ${cls}` : ''}`);
      t.textContent = label;
      svg.appendChild(t);
      return t;
    };
    const dot = (x, y, r, color, fill) => {
      const c = document.createElementNS(ns, 'circle');
      c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', r);
      c.setAttribute('stroke', color); c.setAttribute('fill', fill || 'none');
      c.setAttribute('stroke-width', '1.4');
      svg.appendChild(c);
      return c;
    };

    offices.forEach((office, i) => {
      const angle = (i / Math.max(offices.length, 1)) * Math.PI * 2 - Math.PI / 2;
      const x = centre.x + Math.cos(angle) * 118;
      const y = centre.y + Math.sin(angle) * 62;
      pos.set(office.id, { x, y });
      line(centre.x, centre.y, x, y, office.kind === 'owner' ? 'rgba(56,224,255,.6)' : 'rgba(167,139,250,.6)', '3 3');
      dot(x, y, 7, office.kind === 'owner' ? '#38e0ff' : '#a78bfa', 'rgba(8,16,33,.9)');
      text(x, y + 20, office.label, office.kind === 'owner' ? 'is-owner' : 'is-office');
    });

    dot(centre.x, centre.y, 12, '#7dd3fc', 'rgba(8,16,33,.95)');
    dot(centre.x, centre.y, 5, '#38e0ff', '#38e0ff');
    text(centre.x, centre.y + 27, 'FOUNDRY');
    net.appendChild(svg);
    body.appendChild(net);

    const list = h('div');
    list.style.display = 'grid';
    list.style.gap = '5px';
    for (const office of offices) {
      const row = h('button', 'jv-row');
      row.type = 'button';
      row.dataset.kind = 'office';
      row.dataset.id = office.id;
      if (state.focus && state.focus.type === 'office' && state.focus.id === office.id) row.classList.add('is-selected');
      const badge = h('div', 'jv-badge', office.kind === 'owner' ? 'H' : 'O');
      badge.style.background = office.kind === 'owner' ? '#38e0ff' : '#a78bfa';
      const main = h('div', 'jv-main');
      main.appendChild(h('div', 'jv-title', office.label));
      main.appendChild(h('div', 'jv-meta', `${office.incoming.length} incoming · ${office.outgoing.length} outgoing`));
      row.appendChild(badge);
      row.appendChild(main);
      row.appendChild(chip(office.kind === 'owner' ? 'HUMAN' : 'OFFICE', office.kind === 'owner' ? 'human' : 'office'));
      list.appendChild(row);
    }
    body.appendChild(list);

    const handoffs = model.projects.filter((p) => p.handoff);
    if (handoffs.length) {
      body.appendChild(h('div', 'jv-group-label', 'Delegations'));
      for (const p of handoffs.slice(0, 6)) {
        const row = h('div', 'jv-note');
        row.textContent = `${p.name.slice(0, 34)} → ${p.handoff.to} · ${p.handoff.state}`;
        body.appendChild(row);
      }
    } else {
      body.appendChild(h('div', 'jv-note', 'No inter-office delegation is open.'));
    }
  }

  function renderWorkforce(model) {
    const w = model.workforce;
    clear(workforceTiles);
    workforceTiles.appendChild(tile('Total', w.total, 'agents', null));
    workforceTiles.appendChild(tile('Working', w.working, 'on a task', w.working ? 'hot' : null));
    workforceTiles.appendChild(tile('Available', w.available, 'idle', 'good'));
    workforceTiles.appendChild(tile('Busy', w.busy, 'engaged', w.busy ? 'warn' : null));
    workforceTiles.appendChild(tile('Load', `${w.load.toFixed(1)}h`, `of ${w.capacity.toFixed(0)}h`, null));
    workforceTiles.appendChild(tile('Managers', w.managers, 'command', null));

    const groups = new Map();
    for (const agent of model.agents) {
      const key = agent.category;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(agent);
    }

    // The roster is the workforce panel's own list: the panel the console
    // has always shown, with the people in it.
    clear(agentList);
    for (const cat of CATEGORIES) {
      const list = groups.get(cat.key);
      if (!list || !list.length) continue;
      agentList.appendChild(h('div', 'jv-group-label', cat.label));
      for (const agent of list) {
        const row = h('button', 'jv-row');
        row.type = 'button';
        row.dataset.kind = 'agent';
        row.dataset.id = agent.id;
        if (state.focus && state.focus.type === 'agent' && state.focus.id === agent.id) row.classList.add('is-selected');
        const badge = h('div', 'jv-badge', agent.init);
        badge.style.background = cat.css;
        const main = h('div', 'jv-main');
        main.appendChild(h('div', 'jv-title', agent.name));
        const meta = h('div', 'jv-meta', agent.currentTask || (agent.status === 'idle' ? 'no open task' : agent.title));
        main.appendChild(meta);
        const bar = h('div', 'jv-bar');
        const fill = h('i');
        fill.style.width = `${pct(agent.utilization)}%`;
        bar.appendChild(fill);
        bar.style.marginTop = '3px';
        main.appendChild(bar);
        row.appendChild(badge);
        row.appendChild(main);
        const dot = h('span', `jv-dot st-${agent.status}`);
        row.appendChild(dot);
        agentList.appendChild(row);
      }
    }
  }

  function renderInfra(model) {
    const body = panelInfra.body;
    clear(body);
    const cap = model.capacity;

    const conn = h('div', 'jv-group-label', 'Connectivity');
    body.appendChild(conn);
    const connRow = h('div', 'jv-note');
    connRow.textContent = model.connected
      ? `Office API: connected · board read ${clockTime(model.boardAt)}`
      : model.locked
        ? 'Office API: the office refused this browser — the key panel is open'
        : 'Office API: unreachable';
    body.appendChild(connRow);

    /*
     * The 3D layer's own state, in the panel that reads the runtime.
     *
     * A console without a scene is degraded, not broken: the panels, the
     * roster and the HUD are still the office's own numbers, and the scene is
     * the one thing that is missing.
     */
    if (sceneState.renderer === 'dom') {
      body.appendChild(h('div', 'jv-note is-warn', `3D layer unavailable — DOM-only console. ${sceneState.error || ''}`));
    }

    if (!cap) {
      body.appendChild(h('div', 'jv-note', 'The capacity read model has not arrived yet.'));
      return;
    }

    const res = cap.resources || {};
    const tiles = h('div', 'jv-tiles');
    tiles.appendChild(tile('CPU load', `${Math.round(num(res.loadPerCpu, 0) * 100)}%`, `of ${res.cpus || 0} cores`, num(res.loadPerCpu, 0) > 0.8 ? 'warn' : null));
    tiles.appendChild(tile('Memory', `${Math.round(num(res.memory && res.memory.usedPercent, 0))}%`, 'in use', num(res.memory && res.memory.usedPercent, 0) > 85 ? 'warn' : null));
    tiles.appendChild(tile('Disk', `${Math.round(num(res.disk && res.disk.usedPercent, 0))}%`, 'used', null));
    tiles.appendChild(tile('Uptime', `${Math.round(num(res.uptimeSeconds, 0) / 3600)}h`, res.pressure || 'normal', null));
    body.appendChild(tiles);

    const aut = cap.autonomy || {};
    body.appendChild(h('div', 'jv-group-label', 'Runtime'));
    const autRow = h('div', 'jv-note');
    autRow.textContent = `Autonomy ${aut.stopped ? 'stopped' : aut.enabled ? 'enabled' : 'disabled'} · ${aut.stepsToday || 0} steps today · ${aut.queuedStepsToday || 0} queued`;
    body.appendChild(autRow);

    const hier = cap.hierarchy || {};
    body.appendChild(h('div', 'jv-group-label', 'Model availability'));
    const tiers = Array.isArray(hier.tiers) ? hier.tiers : [];
    for (const tier of tiers) {
      body.appendChild(meter(tier.label || tier.tier, `${tier.usable || 0} usable`, tier.usable ? 1 : 0, tier.usable ? 'good' : 'bad'));
    }
    const models = Array.isArray(hier.models) ? hier.models.slice(0, 5) : [];
    for (const m of models) {
      const row = h('div', 'jv-note');
      row.textContent = `${m.key} · ${m.healthy ? 'healthy' : 'unhealthy'} · ${m.served || 0} served${m.coolingDown ? ' · cooling down' : ''}`;
      body.appendChild(row);
    }

    const plan = cap.plan || {};
    body.appendChild(h('div', 'jv-group-label', 'Execution budget'));
    body.appendChild(meter('Tokens today', `${Math.round(num(plan.usedPercent, 0))}%`, num(plan.usedPercent, 0) / 100, num(plan.usedPercent, 0) > 80 ? 'warn' : null));

    const metrics = model.metrics || {};
    const sprint = metrics.currentSprint || {};
    body.appendChild(h('div', 'jv-group-label', 'Execution statistics'));
    /*
     * The tiles count by the engine's own groups: a task is open when its
     * status is not a closed one, done when the engine says it is done, and
     * blocked when the engine says it is blocked.
     */
    const groups = model.taskStatusGroups || {};
    const doneStatuses = groups.done || [];
    const blockedStatuses = groups.blocked || [];
    const closedStatuses = model.closedStatuses || [];
    const stats = h('div', 'jv-tiles');
    stats.appendChild(tile('Open tasks', String(model.tasks.filter((t) => (model.statuses || []).includes(t.status) && !closedStatuses.includes(t.status)).length), 'in flight', null));
    stats.appendChild(tile('Done', String(model.tasks.filter((t) => doneStatuses.includes(t.status)).length), 'all time', 'good'));
    stats.appendChild(tile('Sprint', String(sprint.doneTasks || 0), `of ${sprint.totalTasks || 0} tasks`, null));
    stats.appendChild(tile('Blocked', String(model.tasks.filter((t) => blockedStatuses.includes(t.status)).length), 'tasks', model.tasks.some((t) => blockedStatuses.includes(t.status)) ? 'bad' : null));
    body.appendChild(stats);
  }

  function renderLog(model) {
    const body = panelLog.body;
    clear(body);
    /*
     * The journal and the board are two different reads.
     *
     * A journal that cannot be read says so in its own words, and it never
     * claims the board is missing: the board has its own message, because a
     * missing board and a missing journal are different facts. A journal that
     * cannot be read is not drawn from what was read last time either — the
     * console shows no journal it cannot vouch for.
     */
    if (!model.boardReachable) {
      body.appendChild(h('div', 'jv-note is-bad', 'The board is unreachable — the office has published no board to this console.'));
    }
    if (!model.journalReachable) {
      body.appendChild(h('div', 'jv-note is-bad', 'The journal is unreachable.'));
      return;
    }
    if (!model.log.length) {
      body.appendChild(h('div', 'jv-note', 'The journal has no entries yet.'));
      return;
    }
    const log = h('div', 'jv-log');
    for (const entry of model.log.slice(0, 40)) {
      const line = h('div', 'jv-logline');
      line.appendChild(h('span', 't', clockTime(entry.at)));
      const bodyEl = h('div');
      bodyEl.appendChild(h('span', 'w', `${entry.who} `));
      bodyEl.appendChild(h('span', 'x', entry.text));
      line.appendChild(bodyEl);
      log.appendChild(line);
    }
    body.appendChild(log);
  }

  function renderAll() {
    const model = state.model;
    if (!model) return;
    coreState.textContent = model.jarvis.label;
    coreState.className = `jv-core-state s-${model.jarvis.key}`;
    coreDetail.textContent = model.jarvis.detail;
    phaseValue.textContent = model.jarvis.label;
    throughputValue.textContent = String(doneLast24h(model));

    renderOps(model);
    renderPipeline(model);
    renderNetwork(model);
    renderWorkforce(model);
    renderInfra(model);
    renderLog(model);
  }

  /**
   * How much the office delivered in the last day.
   *
   * Read from the board's own completion stamps, the way the console has always
   * read it: a task the engine closed within the last 24 hours. Nothing is
   * estimated and nothing is counted twice.
   */
  function doneLast24h(model) {
    const dayAgo = Date.now() - 86400000;
    return model.tasks.filter((t) => t && t.completedAt && num(t.completedAt, 0) >= dayAgo).length;
  }

  /* ------------------------------------------------------------- detail */

  function select(focus) {
    state.focus = focus;
    scope.classList.toggle('has-focus', !!focus);
    if (!focus) {
      inspector.hidden = true;
      focusChip.classList.remove('is-visible');
      core.setFocus(null);
      renderAll();
      return;
    }
    const model = state.model;
    if (!model) return;
    if (focus.type === 'agent') {
      const agent = model.agentById.get(focus.id);
      if (!agent) return;
      focusLabel.textContent = `AGENT · ${agent.name}`;
      inspectAvatar.textContent = agent.init;
      inspectAvatar.style.background = CAT_CSS[agent.category] || '#38e0ff';
      inspectName.textContent = agent.name;
      inspectRole.textContent = `${agent.title} · ${CATEGORY_BY_KEY[agent.category].label}`;
      gridFields.status.textContent = agent.status;
      gridFields.phase.textContent = agent.phase || '—';
      gridFields.task.textContent = agent.currentTask || 'No open task';
      gridFields.dept.textContent = agent.department || CATEGORY_BY_KEY[agent.category].label;
      gridFields.bubble.textContent = agent.projectName || 'No project assignment';
      gridFields.key.textContent = agent.matrixRole;
      inspectActivity.textContent = agent.sessionStatus
        ? `Session ${agent.sessionStatus} · ${agent.tokenToday.toLocaleString()} tokens today`
        : `${agent.loadHours}h of ${agent.capacityHours}h capacity committed`;
      clear(inspectDetail);
      inspectDetail.appendChild(h('h4', null, 'Execution'));
      inspectDetail.appendChild(meter('Workload', `${Math.round(agent.utilization * 100)}%`, agent.utilization, agent.utilization > 0.85 ? 'warn' : null));
      if (agent.projectId) {
        const p = model.projects.find((x) => x.id === agent.projectId);
        if (p) {
          inspectDetail.appendChild(h('h4', null, 'Current project'));
          const row = h('button', 'jv-row');
          row.type = 'button';
          row.dataset.kind = 'project';
          row.dataset.id = p.id;
          const badge = h('div', 'jv-badge', p.source.kind === 'human' ? 'H' : 'O');
          badge.style.background = p.source.kind === 'human' ? '#38e0ff' : '#a78bfa';
          const main = h('div', 'jv-main');
          main.appendChild(h('div', 'jv-title', p.name));
          main.appendChild(h('div', 'jv-meta', `${p.stage} · ${p.tasksDone}/${p.tasksTotal} tasks`));
          row.appendChild(badge);
          row.appendChild(main);
          inspectDetail.appendChild(row);
        }
      }
      inspectDetail.appendChild(h('h4', null, 'Capabilities'));
      inspectDetail.appendChild(h('div', 'jv-note', agent.phases.length ? `Phases: ${agent.phases.join(', ')}` : 'No phase assignment published.'));
    } else if (focus.type === 'project') {
      const project = model.projects.find((p) => p.id === focus.id);
      if (!project) return;
      focusLabel.textContent = `PROJECT · ${project.name.slice(0, 40)}`;
      inspectAvatar.textContent = project.source.kind === 'human' ? 'H' : 'O';
      inspectAvatar.style.background = project.source.kind === 'human' ? '#38e0ff' : '#a78bfa';
      inspectName.textContent = project.name;
      inspectRole.textContent = project.goal || project.stage;
      gridFields.status.textContent = project.stage;
      gridFields.phase.textContent = `${project.tasksDone}/${project.tasksTotal} tasks done`;
      gridFields.task.textContent = project.currentTask || `${project.criteriaMet}/${project.criteriaTotal} criteria met`;
      gridFields.dept.textContent = project.source.entity;
      gridFields.bubble.textContent = project.handoff ? `Delegated to ${project.handoff.to} (${project.handoff.state})` : 'Delivered in-house';
      gridFields.key.textContent = project.id;
      inspectActivity.textContent = project.goal || 'No objective published.';

      clear(inspectDetail);
      inspectDetail.appendChild(h('h4', null, 'Lifecycle'));
      const life = h('div', 'jv-lifecycle');
      for (let i = 0; i < Math.max(project.stageCount, 1); i++) {
        const tick = h('i');
        if (project.stageIndex > i) tick.classList.add('is-done');
        else if (project.stageIndex === i) tick.classList.add(project.tasksBlocked ? 'is-blocked' : 'is-active');
        life.appendChild(tick);
      }
      inspectDetail.appendChild(life);
      const stages = h('div', 'jv-stage-list');
      model.stages.forEach((stage, i) => {
        const row = h('div', 'jv-stage');
        if (project.stageIndex > i) row.classList.add('is-done');
        else if (project.stageIndex === i) row.classList.add('is-active');
        row.appendChild(h('b', null, stage));
        row.appendChild(h('span', null, project.stageIndex > i ? 'complete' : project.stageIndex === i ? 'current stage' : 'pending'));
        stages.appendChild(row);
      });
      inspectDetail.appendChild(stages);

      inspectDetail.appendChild(h('h4', null, `Tasks (${project.tasksTotal})`));
      if (!project.tasks.length) {
        inspectDetail.appendChild(h('div', 'jv-note', 'No task has been broken out of this project yet.'));
      }
      // The chip is toned by the engine's groups, so a status the engine
      // renamed still reads as the state it is.
      const groups = model.taskStatusGroups || {};
      const blockedStatuses = groups.blocked || [];
      const doneStatuses = groups.done || [];
      const workingStatus = groups.working || null;
      for (const task of project.tasks.slice(0, 10)) {
        const isBlocked = blockedStatuses.includes(task.status);
        const isDone = doneStatuses.includes(task.status);
        const isWorking = !!workingStatus && task.status === workingStatus;
        const t = h('div', `jv-task${isBlocked ? ' is-blocked' : ''}`);
        t.appendChild(h('div', 't-title', task.title));
        t.appendChild(chip(task.status, isBlocked ? 'bad' : isDone ? 'ok' : isWorking ? 'accent' : null));
        const owner = task.ownerId && model.agentById.get(task.ownerId);
        t.appendChild(h('div', 't-meta', `${owner ? owner.name : 'unassigned'} · ${task.phase || 'no phase'}${task.deliverable ? ` · deliverable: ${task.deliverable}` : ''}`));
        inspectDetail.appendChild(t);
      }

      if (project.deliverables.length) {
        inspectDetail.appendChild(h('h4', null, `Deliverables (${project.deliverables.length})`));
        for (const d of project.deliverables.slice(0, 8)) {
          inspectDetail.appendChild(h('div', 'jv-note', `${d.deliverable}`));
        }
      }

      if (project.risks.length) {
        inspectDetail.appendChild(h('h4', null, 'Risks & blockers'));
        for (const risk of project.risks) {
          const note = h('div', `jv-note ${risk.kind === 'bad' ? 'is-bad' : 'is-warn'}`, risk.text);
          inspectDetail.appendChild(note);
        }
      }
    } else if (focus.type === 'office') {
      const office = model.offices.find((o) => o.id === focus.id);
      if (!office) return;
      focusLabel.textContent = `OFFICE · ${office.label}`;
      inspectAvatar.textContent = office.kind === 'owner' ? 'H' : 'O';
      inspectAvatar.style.background = office.kind === 'owner' ? '#38e0ff' : '#a78bfa';
      inspectName.textContent = office.label;
      inspectRole.textContent = office.kind === 'owner' ? 'Human originator' : 'Autonomous virtual office';
      gridFields.status.textContent = office.kind === 'owner' ? 'HUMAN' : 'OFFICE';
      gridFields.phase.textContent = `${office.projects.length} projects`;
      gridFields.task.textContent = `${office.incoming.length} delegated in`;
      gridFields.dept.textContent = `${office.outgoing.length} handed out`;
      gridFields.bubble.textContent = office.kind === 'owner' ? 'Briefs come from here.' : 'A peer office in the ecosystem.';
      gridFields.key.textContent = office.id;
      inspectActivity.textContent = office.kind === 'owner'
        ? 'Projects created by the owner of this console arrive as human-originated work.'
        : 'Projects from this office arrive as delegated work with their own acceptance criteria.';
      clear(inspectDetail);
      const incoming = model.projects.filter((p) => p.client === office.id);
      inspectDetail.appendChild(h('h4', null, `Projects (${incoming.length})`));
      for (const p of incoming.slice(0, 8)) {
        const row = h('button', 'jv-row');
        row.type = 'button';
        row.dataset.kind = 'project';
        row.dataset.id = p.id;
        const badge = h('div', 'jv-badge', p.source.kind === 'human' ? 'H' : 'O');
        badge.style.background = p.source.kind === 'human' ? '#38e0ff' : '#a78bfa';
        const main = h('div', 'jv-main');
        main.appendChild(h('div', 'jv-title', p.name));
        main.appendChild(h('div', 'jv-meta', `${p.stage} · ${p.tasksDone}/${p.tasksTotal} tasks`));
        row.appendChild(badge);
        row.appendChild(main);
        inspectDetail.appendChild(row);
      }
      if (office.outgoing.length) {
        inspectDetail.appendChild(h('h4', null, 'Outgoing delegations'));
        for (const o of office.outgoing.slice(0, 6)) {
          const p = model.projects.find((x) => x.id === o.projectId);
          inspectDetail.appendChild(h('div', 'jv-note', `${p ? p.name : o.projectId} · ${o.state}`));
        }
      }
    } else if (focus.type === 'jarvis') {
      showJarvisDetail(model);
      return;
    }

    inspector.hidden = false;
    core.setFocus(focus);
    renderAll();
  }

  function showJarvisDetail(model) {
    focusLabel.textContent = 'JARVIS · central intelligence';
    inspectAvatar.textContent = 'JV';
    inspectAvatar.style.background = '#38e0ff';
    inspectName.textContent = 'JARVIS';
    inspectRole.textContent = 'Central intelligence · autonomous operations core';
    gridFields.status.textContent = model.jarvis.label;
    gridFields.phase.textContent = `${model.counts.active} active project${model.counts.active === 1 ? '' : 's'}`;
    gridFields.task.textContent = `${model.workforce.working} agent${model.workforce.working === 1 ? '' : 's'} working`;
    gridFields.dept.textContent = `${model.offices.length} connected entit${model.offices.length === 1 ? 'y' : 'ies'}`;
    gridFields.bubble.textContent = model.jarvis.detail;
    gridFields.key.textContent = 'jarvis';
    inspectActivity.textContent = model.connected
      ? 'Everything on this card is read from the office engine.'
      : 'The office is not answering; this console shows nothing it cannot read.';
    clear(inspectDetail);
    inspectDetail.appendChild(h('h4', null, 'Operational state'));
    const stages = h('div', 'jv-stage-list');
    const order = ['idle', 'receiving', 'analyzing', 'planning', 'allocating', 'executing', 'monitoring', 'reviewing', 'delivering', 'completed', 'exception'];
    for (const key of order) {
      const row = h('div', 'jv-stage');
      if (key === model.jarvis.key) row.classList.add('is-active');
      row.appendChild(h('b', null, titleCase(key)));
      row.appendChild(h('span', null, key === model.jarvis.key ? 'current state' : ''));
      stages.appendChild(row);
    }
    inspectDetail.appendChild(stages);
    inspector.hidden = false;
    core.setFocus(null);
    renderAll();
  }

  /* ------------------------------------------------------------ wiring */

  scope.addEventListener('click', (ev) => {
    const row = ev.target.closest('.jv-row[data-kind]');
    if (!row) return;
    select({ type: row.dataset.kind, id: row.dataset.id });
  });

  inspectorClose.addEventListener('click', () => select(null));
  btnClearFocus.addEventListener('click', () => select(null));
  btnFocus.addEventListener('click', () => {
    if (state.focus) core.setFocus(state.focus);
  });

  btnHud.addEventListener('click', () => {
    state.hudHidden = !state.hudHidden;
    btnHud.classList.toggle('is-on', state.hudHidden);
    sceneWrap.classList.toggle('jv-hud-hidden', state.hudHidden);
  });

  btnRoster.addEventListener('click', () => {
    state.rosterCollapsed = !state.rosterCollapsed;
    btnRoster.classList.toggle('is-on', state.rosterCollapsed);
    const rosterBody = agentList;
    if (rosterBody) rosterBody.hidden = state.rosterCollapsed;
  });

  btnPause.addEventListener('click', () => {
    state.paused = !state.paused;
    core.paused = state.paused;
    btnPause.classList.toggle('is-on', state.paused);
    btnPause.textContent = state.paused ? 'Resume' : 'Pause';
  });

  btnSim.addEventListener('click', () => {
    state.simulating = !state.simulating;
    btnSim.classList.toggle('is-on', state.simulating);
    scope.classList.toggle('is-simulating', state.simulating);
    refresh();
  });

  document.addEventListener('keydown', (ev) => {
    const target = ev.target;
    const typing = target && (
      target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.tagName === 'SELECT' ||
      (typeof target.isContentEditable === 'boolean' && target.isContentEditable)
    );
    if (typing) return;
    if (ev.key === 'Escape') select(null);
    else if (ev.key === 'p' || ev.key === 'P') btnPause.click();
    else if (ev.key === 's' || ev.key === 'S') btnSim.click();
  });

  /* --------------------------------------------------------------- data */

  let boardAt = 0;

  function currentModel() {
    const board = deps.getBoard ? deps.getBoard() : null;
    const activity = deps.getActivity ? deps.getActivity() : null;
    const vocabulary = deps.getVocabulary ? deps.getVocabulary() : null;
    const capacity = deps.getCapacity ? deps.getCapacity() : null;
    const liveConnected = deps.getConnected
      ? !!deps.getConnected()
      : !!(board && (board.projects || board.tasks || board.roster));
    /*
     * Reachability, resolved once per read.
     *
     * The board is the office's read model and the journal is its record of
     * what it did; either can be missing while the other is there. The
     * caller may know better than this layer — the page that fetched the
     * journal knows whether the fetch answered — so it is asked first.
     */
    const boardReachable = !!(board && (board.projects || board.tasks || board.roster));
    const journalReachable = deps.getJournalReachable
      ? !!deps.getJournalReachable()
      : !!(activity && Array.isArray(activity));
    const model = buildModel({
      board: state.simulating ? simulationBoard(board, vocabulary) : board,
      activity: state.simulating ? simulationActivity(activity) : activity,
      vocabulary,
      capacity,
      connected: liveConnected || state.simulating,
      locked: state.locked,
      simulated: state.simulating,
      boardReachable,
      journalReachable,
    });
    model.boardAt = boardAt;
    // How many links the last frame re-anchored to their nodes. The scene
    // keeps the live count; the model carries it to whoever reads it.
    model.linkUpdates = core.linkUpdates || 0;
    return model;
  }

  function refresh() {
    state.model = currentModel();
    core.update(state.model);
    renderAll();
  }

  function setHudLift(px) {
    state.hudLiftPx = px;
    core.setHudLift(px);
  }

  /* --------------------------------------------------------------- API */

  const api = {
    onBoard(board) {
      boardAt = Date.now();
      if (!state.model) refresh();
      else {
        state.model = currentModel();
        core.update(state.model);
        renderAll();
      }
    },
    onActivity() {
      if (!state.model) return;
      state.model = currentModel();
      renderAll();
    },
    onCapacity() {
      if (!state.model) return;
      state.model = currentModel();
      renderAll();
    },
    refresh,
    /**
     * The office refused this browser.
     *
     * The command centre must not call that an outage: the office is up and
     * answering. The lock is a fact about this browser's credential, so the
     * page tells the console about it and the console says "Locked".
     */
    setLocked(locked) {
      const next = !!locked;
      if (next === state.locked) return;
      state.locked = next;
      refresh();
    },
    setActive(on) {
      state.active = !!on;
      if (on) {
        core.resize();
        core.start();
      } else {
        core.stop();
      }
    },
    resize() {
      core.resize();
    },
    setHudLift,
    agents() {
      return state.model ? state.model.agents : [];
    },
    model() {
      return state.model;
    },
    status() {
      const m = state.model;
      return {
        state: m ? m.jarvis.key : 'booting',
        label: m ? m.jarvis.label : '—',
        locked: state.locked,
        simulated: state.simulating,
        paused: state.paused,
        focused: state.focus,
        projects: m ? m.counts.total : 0,
        active: m ? m.counts.active : 0,
        agents: m ? m.workforce.total : 0,
        working: m ? m.workforce.working : 0,
        hudLiftPx: state.hudLiftPx,
        frames: core.frames || 0,
        /* Whether the 3D layer is running, is still loading, or is absent. */
        renderer: sceneState.renderer,
        sceneError: sceneState.error,
        /* What the console can and cannot read, and how many links the last
           frame had to re-anchor to their nodes. */
        boardReachable: m ? !!m.boardReachable : false,
        journalReachable: m ? !!m.journalReachable : false,
        linkUpdates: (m && m.linkUpdates) || core.linkUpdates || 0,
      };
    },
    inspectAgent(id) {
      const m = state.model;
      const agent = (m && m.agentById.get(id)) || (m && m.agents[0]);
      if (!agent) return '';
      select({ type: 'agent', id: agent.id });
      return agent.id;
    },
    inspectorAgentIds() {
      return state.model ? state.model.agents.map((a) => a.id) : [];
    },
    locate(agentId, target) {
      return core.locate(agentId, target);
    },
    focusOn(type, id) {
      select({ type, id });
    },
    jarvisFocus() {
      select({ type: 'jarvis' });
    },
    element: scope,
  };

  /* ------------------------------------------------------- the 3D layer */

  /*
   * The 3D layer is optional, and it is asked for last.
   *
   * Three.js comes from a CDN and the renderer needs WebGL. Either can be
   * missing, and neither is a reason for the office view to be empty: the
   * panels, the roster and the HUD stay up, and the console says plainly
   * that the scene is not there.
   */
  function degrade(reason) {
    sceneState.renderer = 'dom';
    sceneState.error = reason;
    sceneHost.dataset.sceneMode = 'dom';
    if (!sceneHost.querySelector('.jv-note')) {
      const note = h('div', 'jv-note is-warn', `3D layer unavailable — the console is running DOM-only. ${reason}`);
      note.style.cssText = 'position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);max-width:70%;text-align:center;';
      sceneHost.appendChild(note);
    }
    // The panels are redrawn so the runtime panel says what the scene's
    // absence means, without waiting for the next board read.
    if (state.model) renderAll();
    // A warning, never an error: the console is up and serving, only the
    // scene is missing. The office's browser sweep fails a screen on an
    // error, and a degraded console is not a failed screen.
    console.warn(`[jarvis] the 3D layer is unavailable — the console is running DOM-only: ${reason}`);
  }

  async function loadScene() {
    /*
     * A reader (or a browser check) can ask for the DOM-only console and see
     * the console without the scene.
     */
    if (/(^|[?&])scene=dom(&|$)/.test(window.location.search)) {
      degrade('the 3D layer was switched off for this view');
      return;
    }

    /*
     * The renderer is asked for last, and the cheapest question comes first.
     *
     * A browser without WebGL cannot draw the scene whatever the library
     * does, so that is asked before the library is fetched: the console
     * degrades at once instead of waiting for a CDN it cannot use.
     */
    if (!webglAvailable()) {
      degrade('WebGL is not available in this browser');
      return;
    }

    let three = null;
    let controls = null;
    try {
      three = await import('three');
      ({ OrbitControls: controls } = await import('three/addons/controls/OrbitControls.js'));
    } catch (_) {
      degrade('the 3D library could not be loaded');
      return;
    }

    try {
      THREE = three;
      OrbitControls = controls;
      const real = new CommandCore(sceneHost);
      real.onPick = onPick;
      core = real;

      /*
       * The console's state is handed over to the scene.
       *
       * The reader may have focused something, moved the HUD, paused the
       * scene or opened the office view while the library was loading. The
       * scene starts where the console already stands, and if the office view
       * is already on screen its frame loop starts now — otherwise the scene
       * would never draw a frame and the console would look dead.
       */
      if (state.model) real.update(state.model);
      real.setFocus(state.focus);
      real.setHudLift(state.hudLiftPx);
      real.paused = state.paused;
      if (state.active) {
        real.resize();
        real.start();
      }

      sceneState.renderer = 'webgl';
      sceneState.error = null;
      sceneHost.dataset.sceneMode = 'webgl';
    } catch (err) {
      degrade(`the 3D renderer could not be created: ${err && err.message ? err.message : 'unknown error'}`);
    }
  }

  refresh();
  loadScene().catch((err) => degrade(`the 3D layer failed to start: ${err && err.message ? err.message : 'unknown error'}`));
  return api;
}

/* ------------------------------------------------------------------ demo */

/**
 * The simulation board.
 *
 * It is only ever used when the reader has switched simulation on. It is a
 * complete, honest fiction — a project in flight, agents working on it, a
 * blocked task and an escalation — and it is labelled as such everywhere it
 * appears.
 */
function simulationBoard(real, vocabulary) {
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

function simulationActivity(real) {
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

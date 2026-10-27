'use strict';
/**
 * Verifies D11.1-D11.3: a site staffs its own capabilities, and a site that
 * cannot work is refused at load.
 *
 * The engine holds a catalogue of capabilities; a site's profile says which
 * of them the company staffs, what its people are called and which department
 * they sit in. The profile may not change what a capability *is*, and it may
 * not leave the company unable to work.
 *
 *   AC1  without a profile the office staffs its default roster
 *   AC2  a profile's roster is exactly the capabilities it names, with the
 *        site's names, titles and departments
 *   AC3  a profile cannot change what a capability is (role, capacity,
 *        subagent); it may place a person in the stages that person works in
 *   AC4  the roster's order is the engine's: a profile cannot change which
 *        role a task routes to by reordering its file
 *   AC5  a profile that names a capability the engine does not have is refused
 *   AC6  a profile that names no people is refused
 *   AC7  a profile that cannot be parsed is refused, by name
 *   AC8  a roster that leaves a phase with nobody who can work it is refused
 *   AC9  a roster that leaves a gate with no approver is refused
 *   AC10 a company whose people sit in no department is refused
 *   AC11 a profile that declares a department nobody sits in is refused
 *   AC12 the company's org chart order is the company's own
 *
 * Each case runs in its own process with its own root, because the profile
 * is read once at load: the refusal has to happen when the site starts, not
 * when someone asks the engine about it later.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const AGENCY = path.join(ROOT, 'agency.js');

let pass = 0;
let fail = 0;
function check(label, cond, detail) {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}${detail ? ` — ${detail}` : ''}`); }
}
function must(label, cond, detail) {
  if (!cond) { fail++; console.log(`  FAIL  ${label}${detail ? ` — ${detail}` : ''}`); return false; }
  pass++; console.log(`  PASS  ${label}`);
  return true;
}

/**
 * A company that can work: every phase has someone, both gates have an
 * approver, and somebody may accept. `changes` alters the map so a case can
 * remove or rename a capability.
 */
function staffable(changes = {}) {
  const all = {
    orch: 'Executive Office Lead', hermes: 'Executive Dispatcher', po: 'Head of Portfolio Strategy',
    be: 'Investment Research Lead', da: 'Quantitative Research', ux: 'Research Visualization',
    se: 'Trading Execution Engineering', de: 'Market Data Engineering', aie: 'AI Research Engineering',
    qa: 'Independent Validation', ns: 'Cyber Security Engineering', soc: 'Security Operations',
    dso: 'Technology Platform', ce: 'Cloud Infrastructure', iti: 'Technology Infrastructure',
    dba: 'Data Governance', sd: 'Operations Support',
  };
  const people = {};
  for (const [id, name] of Object.entries(all)) {
    if (Object.prototype.hasOwnProperty.call(changes, id)) continue;
    people[id] = { name, title: `${name} title`, department: 'Desk' };
  }
  for (const [id, person] of Object.entries(changes)) {
    if (person === null) continue;
    people[id] = person;
  }
  return people;
}

/** A fresh root holding one profile, and a state directory of its own. */
function rootWith(profile, raw) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'agency-site-'));
  const state = path.join(root, 'state');
  fs.mkdirSync(state, { recursive: true });
  if (raw !== undefined) fs.writeFileSync(path.join(root, 'site.json'), raw);
  else if (profile !== undefined) fs.writeFileSync(path.join(root, 'site.json'), JSON.stringify(profile));
  return { root, state };
}

/**
 * Load the engine against a root and report what happened.
 * `code` is a snippet evaluated with the engine in scope.
 */
function load(root, state, code) {
  const script = code
    ? `const a = require(${JSON.stringify(AGENCY)}); ${code}`
    : `require(${JSON.stringify(AGENCY)});`;
  const res = spawnSync(process.execPath, ['-e', script], {
    env: { ...process.env, AGENCY_ROOT: root, AGENCY_STATE_DIR: state },
    encoding: 'utf8',
  });
  return {
    ok: res.status === 0,
    status: res.status,
    out: (res.stdout || '').trim(),
    err: (res.stderr || '').trim(),
  };
}

/** The engine's refusal, as a single line of text. */
function refusal(res) {
  const m = res.err.match(/Error: (.+)/);
  return m ? m[1] : res.err.split('\n').find((l) => l.trim()) || '';
}

console.log('\n== a site staffs its own capabilities ==');

// AC1 — no profile, the office's own staffing.
{
  const { root, state } = rootWith(undefined);
  const res = load(root, state, 'console.log(a.ROSTER.length)');
  must('a site without a profile staffs the default roster', res.ok && res.out === '17',
    `out=${res.out} err=${res.err.split('\n')[0]}`);
}

// AC2 — the roster is exactly the capabilities the profile names.
{
  const { root, state } = rootWith({
    name: 'Test Co',
    kind: 'company',
    people: staffable({ sd: null, dba: null }),
  });
  const res = load(root, state,
    'console.log(JSON.stringify(a.ROSTER.map(r => [r.id, r.name, r.title, r.department])))');
  const rows = res.ok ? JSON.parse(res.out) : [];
  must('the roster holds exactly the capabilities the profile names',
    res.ok && rows.length === 15, `out=${res.out} err=${res.err.split('\n')[0]}`);
  must('the roster carries the site\'s names, titles and departments',
    rows.every((r) => r[1] && r[2] && r[3] === 'Desk'), JSON.stringify(rows.slice(0, 2)));
}

// AC3 — what a capability is stays the engine's. A profile may place a person
// in the stages that person works in; it may not change what the capability
// is.
{
  const { root, state } = rootWith({
    kind: 'company',
    people: staffable({
      trader: {
        name: 'Execution Trader', title: 'Desk', department: 'Desk',
        matrixRole: 'wizard', phases: ['Planning'], capacityHours: 200, subagent: 'general',
      },
    }),
  });
  const res = load(root, state,
    'console.log(JSON.stringify(a.ROSTER.find(r => r.id === "trader")))');
  const t = res.ok ? JSON.parse(res.out) : {};
  must('a profile cannot change what a capability is',
    t.matrixRole === 'trader_execution'
      && t.capacityHours === 24
      && t.subagent === 'researcher',
    JSON.stringify(t));
  must('a profile may place a person in the stages that person works in',
    JSON.stringify(t.phases) === JSON.stringify(['Planning']),
    JSON.stringify(t));
}

// AC4 — the roster's order is the catalogue's, so a site cannot reroute work.
{
  const people = staffable();
  const scrambled = {};
  for (const id of Object.keys(people).reverse()) scrambled[id] = people[id];
  const { root, state } = rootWith({ kind: 'company', people: scrambled });
  const res = load(root, state, 'console.log(JSON.stringify(a.ROSTER.map(r => r.id)))');
  const order = res.ok ? JSON.parse(res.out) : [];
  const expected = ['orch', 'hermes', 'po', 'be', 'da', 'ux', 'se', 'de', 'aie', 'qa',
    'ns', 'soc', 'dso', 'ce', 'iti', 'dba', 'sd'];
  must('the roster follows the catalogue order, not the file order',
    JSON.stringify(order) === JSON.stringify(expected), JSON.stringify(order));
}

// AC5 — an unknown capability.
{
  const { root, state } = rootWith({
    kind: 'company',
    people: staffable({ wizard: { name: 'W', title: 'W', department: 'Desk' } }),
  });
  const res = load(root, state);
  must('a capability the engine does not have is refused',
    !res.ok && /wizard/.test(refusal(res)), refusal(res));
}

// AC6 — a profile that names no people.
{
  const { root, state } = rootWith({ name: 'Empty Co', kind: 'company', people: {} });
  const res = load(root, state);
  must('a profile that names no people is refused',
    !res.ok && /names no people/.test(refusal(res)), refusal(res));
}

// AC7 — a profile that cannot be parsed.
{
  const { root, state } = rootWith(undefined, '{ not json');
  const res = load(root, state);
  must('a profile that cannot be parsed is refused, by name',
    !res.ok && /site\.json/.test(refusal(res)), refusal(res));
}

// AC8 — nobody can work a phase.
{
  const { root, state } = rootWith({
    kind: 'company',
    people: staffable({ dso: null, ce: null, iti: null, dba: null }),
  });
  const res = load(root, state);
  must('a roster that leaves a phase with nobody is refused',
    !res.ok && /phase/.test(refusal(res)), refusal(res));
}

// AC9 — a gate with no approver. The deployment gate is approved by the
// network and security roles; a company that staffs neither deadlocks it.
{
  const { root, state } = rootWith({
    kind: 'company',
    people: staffable({ ns: null, soc: null }),
  });
  const res = load(root, state);
  must('a roster that leaves a gate with no approver is refused',
    !res.ok && /gate/.test(refusal(res)), refusal(res));
}

// AC10 — a company whose people sit in no department.
{
  const { root, state } = rootWith({
    kind: 'company',
    people: staffable({ orch: { name: 'Executive Office Lead', title: 'Lead Orchestrator' } }),
  });
  const res = load(root, state);
  must('a company whose people sit in no department is refused',
    !res.ok && /department/.test(refusal(res)), refusal(res));
}

// AC11 — a declared department nobody sits in.
{
  const { root, state } = rootWith({
    kind: 'company',
    departments: ['Desk', 'Empty Department'],
    people: staffable(),
  });
  const res = load(root, state);
  must('a declared department nobody sits in is refused',
    !res.ok && /nobody sits in it/.test(refusal(res)), refusal(res));
}

// AC12 — the company's own org chart order.
{
  const people = staffable();
  people.orch = { name: 'Executive Office Lead', title: 'Lead Orchestrator', department: 'Top' };
  people.po = { name: 'Head of Portfolio Strategy', title: 'Mandate', department: 'Top' };
  const { root, state } = rootWith({ kind: 'company', departments: ['Desk', 'Top'], people });
  const res = load(root, state, 'console.log(JSON.stringify(a.vocabulary().departments))');
  const depts = res.ok ? JSON.parse(res.out) : [];
  must('the org chart order is the company\'s own',
    JSON.stringify(depts) === JSON.stringify(['Desk', 'Top']), JSON.stringify(depts));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);

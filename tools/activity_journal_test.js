'use strict';
/**
 * Verifies D9.3: the engine records what it did, in an append-only journal.
 *
 * The activity feed used to be scraped out of the agent's chat transcript and
 * injected into the console as markup. The engine now writes a journal and
 * the console reads it.
 *
 *   AC1  the journal only grows: no entry is rewritten or removed, and it
 *        survives a restart
 *   AC2  every agent lifecycle event is written when it happens
 *   AC3  the board changes logActivity() records land in the journal
 *   AC4  GET /api/agency/activity serves the journal in order, with no
 *        dependence on the OpenCode session transcript
 *   AC5  a caller-supplied script payload is stored as inert data and is
 *        never interpolated into markup by any consumer
 *   AC7  the office records only its own work: a session of another office
 *        never reaches this office's journal, and reading the health route
 *        never writes a reap into the permanent record
 *
 * Runs against an isolated state directory so it never touches live office
 * data, and drives a second office process on its own port for the endpoint.
 */
const fs = require('fs');
const path = require('path');
const http = require('http');
const net = require('net');
const { spawn } = require('child_process');

const ROOT = path.join(__dirname, '..');
// The state dir, wired through the same AGENCY_STATE_DIR mechanism agency.js
// reads at load time. The guard decides: the live office state is never
// destroyed, whatever the environment says.
const { prepareState } = require('./test-state');
const STATE = prepareState('/tmp/agency-journal-test');

// Where the stub for the OpenCode CLI lives, and where it keeps the session
// list it answers with.
const STUBS = '/tmp/agency-journal-stubs';
const SESSIONS_FILE = path.join(STUBS, 'sessions.json');

/**
 * The two session trees the office under test can see.
 *
 * `ses_parent` is this office's own autopilot session, so the child under it
 * and the grandchild under that child are this office's work — the grandchild
 * is stuck, because its parent failed. `ses_foreign_parent` is another
 * office's autopilot session on the same host, with the same shape: its child
 * is stuck in exactly the same way, and it is not this office's business.
 */
const STUB_SESSIONS = [
  { id: 'ses_parent', title: 'Virtual Office Autopilot', agent: 'orchestrator' },
  { id: 'ses_office_child', parentID: 'ses_parent', title: 'office child', agent: 'build', outcome: 'failed' },
  { id: 'ses_office_grandchild', parentID: 'ses_office_child', title: 'stuck office grandchild', agent: 'tester' },
  { id: 'ses_foreign_parent', title: 'Virtual Office Autopilot', agent: 'orchestrator', outcome: 'failed' },
  { id: 'ses_foreign_child', parentID: 'ses_foreign_parent', title: 'foreign child', agent: 'researcher' },
];

// The office reads its session list by shelling out to the OpenCode CLI, so
// the list the office under test sees can only be decided by replacing that
// CLI — and it is replaced before the office is loaded, so the office in this
// process and the office on its own port see the same list. The live
// office's binary is never called by this harness.
const stubs = writeOpencodeStub();
process.env.VIRTUAL_OFFICE_TEST_ALLOW_BIN_OVERRIDE = '1';
process.env.OPENCODE_BIN = stubs.opencode;
process.env.AGENCY_JOURNAL_STUB_SESSIONS = SESSIONS_FILE;

const journal = require(path.join(ROOT, 'activity-journal.js'));
const agency = require(path.join(ROOT, 'agency.js'));
const server = require(path.join(ROOT, 'server.js'));
const ui = require(path.join(ROOT, 'tools', 'ui_browser.js'));

let pass = 0;
let fail = 0;
function check(label, cond, detail) {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`); }
}

function getJson(url, timeoutMs = 5000, headers = null) {
  return new Promise((resolve) => {
    const req = http.get(url, { timeout: timeoutMs, headers: headers || undefined }, (res) => {
      let body = '';
      res.on('data', (c) => { body += c; });
      res.on('end', () => { try { resolve({ status: res.statusCode, json: JSON.parse(body) }); } catch (e) { resolve({ status: res.statusCode, json: null }); } });
    });
    req.on('error', () => resolve({ status: 0, json: null }));
    req.on('timeout', () => { req.destroy(); resolve({ status: 0, json: null }); });
  });
}

/** The body of a GET, as it came off the wire — the size of the answer. */
function rawGet(url, timeoutMs = 5000, headers = null) {
  return new Promise((resolve) => {
    const req = http.get(url, { timeout: timeoutMs, headers: headers || undefined }, (res) => {
      let body = '';
      res.on('data', (c) => { body += c; });
      res.on('end', () => resolve(body));
    });
    req.on('error', () => resolve(''));
    req.on('timeout', () => { req.destroy(); resolve(''); });
  });
}

const entriesOf = (type) => journal.read().filter((e) => e.type === type);

/**
 * The interpolations of a journal entry's text into markup that skip esc().
 *
 * The console may only put journal text into the page through esc(): an
 * interpolation of a `.text` property that is not wrapped in esc() is the
 * shape an injection takes. A property named `text` in an object literal
 * (`{ text: '…' }`) is not an interpolation and is left alone.
 */
function unescapedTextInterpolations(src) {
  const out = [];
  const re = /\$\{([^}]*)\}/g;
  let m;
  while ((m = re.exec(src)) !== null) {
    const expr = m[1];
    if (!/\.text\b/.test(expr)) continue;
    if (/\besc\s*\(/.test(expr)) continue;
    out.push(m[0].trim().slice(0, 80));
  }
  return out;
}

/**
 * A port nothing is listening on.
 *
 * The office under test must get a port of its own. A fixed port can already
 * be taken by another office on this host, and then the test would be probing
 * that other office and believe it had found its own.
 */
function freePort() {
  return new Promise((resolve, reject) => {
    const probe = net.createServer();
    probe.unref();
    probe.on('error', reject);
    probe.listen(0, '127.0.0.1', () => {
      const { port } = probe.address();
      probe.close(() => resolve(port));
    });
  });
}

/**
 * The owner token of the isolated office.
 *
 * The office writes its owner secret on first start; the API wants the full
 * token form `<principalId>.<secret>`.
 */
function isolatedOwnerToken() {
  try {
    const secret = fs.readFileSync(path.join(STATE, 'owner.secret'), 'utf8').trim();
    return secret ? `owner.${secret}` : '';
  } catch (e) {
    return '';
  }
}

/**
 * The OpenCode CLI, replaced by a stub.
 *
 * The office reads its session list through OPENCODE_BIN, and what the office
 * does with that list is the thing under test. The stub answers the session
 * list with the list this harness decides, and every other call with
 * something the office cannot use — so the office under test spends nothing,
 * creates no session of its own, and never overwrites the autopilot session
 * this harness wrote for it.
 */
function writeOpencodeStub() {
  fs.mkdirSync(STUBS, { recursive: true });
  const opencode = path.join(STUBS, 'opencode');
  fs.writeFileSync(opencode, [
    '#!/bin/sh',
    'case "$*" in',
    '  *session.message.list*)',
    '    printf \'{"data":[]}\\n\'',
    '    exit 0',
    '    ;;',
    '  *session.list*)',
    '    cat "$AGENCY_JOURNAL_STUB_SESSIONS"',
    '    exit 0',
    '    ;;',
    '  *session.create*)',
    '    printf \'{"data":null}\\n\'',
    '    exit 0',
    '    ;;',
    '  *)',
    '    printf \'stub\\n\'',
    '    exit 0',
    '    ;;',
    'esac',
    '',
  ].join('\n'));
  fs.chmodSync(opencode, 0o755);
  fs.writeFileSync(SESSIONS_FILE, JSON.stringify({ data: STUB_SESSIONS }));
  return { opencode };
}

(async () => {
  // ------------------------------------------------------------------- AC1
  console.log('\nAC1  the journal only grows');

  check('the journal is its own file, not the office state',
    journal.FILE !== path.join(STATE, 'agency.json'), journal.FILE);
  check('the journal lives in the state directory', journal.FILE.startsWith(STATE));

  journal.append(journal.EVENT.BOARD, { who: 'test', text: 'first entry' });
  const first = fs.readFileSync(journal.FILE, 'utf8');
  journal.append(journal.EVENT.BOARD, { who: 'test', text: 'second entry' });
  const second = fs.readFileSync(journal.FILE, 'utf8');
  check('the journal only grows', second.length > first.length && second.startsWith(first),
    `${first.length} -> ${second.length}`);
  check('the earlier entry is still there byte for byte', second.includes('"first entry"'));
  check('every line is one JSON entry', second.trim().split('\n').every((l) => {
    try { JSON.parse(l); return true; } catch (e) { return false; }
  }));

  // A restart is a fresh require: the file is what survives.
  const journalPath = require.resolve(path.join(ROOT, 'activity-journal.js'));
  delete require.cache[journalPath];
  const afterRestart = require(journalPath);
  const survived = afterRestart.read();
  check('the journal survives a restart', survived.length >= 2, `${survived.length} entries`);
  check('the order is the order it was written',
    survived.filter((e) => e.text === 'first entry').length === 1
    && survived.findIndex((e) => e.text === 'first entry') < survived.findIndex((e) => e.text === 'second entry'));
  check('reading the journal does not change it',
    fs.readFileSync(journal.FILE, 'utf8') === second);

  // ------------------------------------------------------------------- AC3
  console.log('\nAC3  board changes land in the journal');

  const created = agency.createTask({ title: 'Journal test task', phase: 'Planning', estimateHours: 2 });
  const taskId = created ? (created.id || (created.task && created.task.id)) : null;
  check('the task was created', !!created && !!taskId, JSON.stringify(created));
  check('the board change is in the journal',
    entriesOf(journal.EVENT.BOARD).some((e) => /Journal test task/.test(e.text || '')));

  agency.setTaskStatus(taskId, 'in_progress', null, 'orchestrator_lead');
  const statusEntry = entriesOf(journal.EVENT.TASK_STATUS).find((e) => e.taskId === taskId);
  check('the status change is in the journal', !!statusEntry, JSON.stringify(statusEntry));
  check('the status change names the new status', statusEntry && statusEntry.status === 'in_progress');

  const dev = agency.createTask({ title: 'Gated task', phase: 'Design', role: 'ui_ux_designer', estimateHours: 2 });
  const devId = dev ? (dev.id || (dev.task && dev.task.id)) : null;
  const approved = agency.approveGate(devId, 'design_approval', 'ui_ux_designer');
  check('the gate was approved', approved && approved.ok === true, JSON.stringify(approved));
  const gateEntry = entriesOf(journal.EVENT.GATE_APPROVED).find((e) => e.taskId === devId);
  check('the gate approval is in the journal', !!gateEntry, JSON.stringify(gateEntry));
  check('the gate approval names the approver', gateEntry && gateEntry.role === 'ui_ux_designer');

  agency.setTaskStatus(taskId, 'blocked', 'waiting for something', 'orchestrator_lead');
  const raised = entriesOf(journal.EVENT.ESCALATION_RAISED).find((e) => e.taskId === taskId);
  check('the escalation is in the journal', !!raised, JSON.stringify(raised));
  const escalation = agency.state().escalations.find((e) => e.taskId === taskId && !e.resolvedAt);
  if (escalation) {
    agency.resolveEscalation(escalation.id, 'handled');
    const resolved = entriesOf(journal.EVENT.ESCALATION_RESOLVED).find((e) => e.escalationId === escalation.id);
    check('the resolution is in the journal', !!resolved, JSON.stringify(resolved));
  } else {
    check('the resolution is in the journal', false, 'no open escalation to resolve');
  }

  // ------------------------------------------------------------------- AC2
  console.log('\nAC2  agent lifecycle events are written when they happen');

  // The office records its own work, and "its own" is decided by the session
  // tree under this office's own autopilot session. The scratch office needs
  // an autopilot session of its own before a child session can be one of its
  // own: the id in state/autopilot_session.json is the root of the tree, so a
  // child of that root is the office's child and a child of anything else
  // belongs to another office.
  fs.writeFileSync(path.join(STATE, 'autopilot_session.json'),
    JSON.stringify({ sessionID: 'ses_parent', modelKey: null, createdAt: Date.now() }, null, 2));

  server.noteSubagents([{ id: 'ses_child', parentID: 'ses_parent', agent: 'build', title: 'child work' }]);
  const spawned = entriesOf(journal.EVENT.SUBAGENT_SPAWNED).filter((e) => e.sessionId === 'ses_child');
  check('a subagent spawn is written when the office sees it', spawned.length === 1, JSON.stringify(spawned));
  server.noteSubagents([{ id: 'ses_child', parentID: 'ses_parent', agent: 'build', title: 'child work' }]);
  check('the same subagent is not written twice',
    entriesOf(journal.EVENT.SUBAGENT_SPAWNED).filter((e) => e.sessionId === 'ses_child').length === 1);

  server.noteProviderHealth(false);
  check('a provider that starts refusing is written', entriesOf(journal.EVENT.PROVIDER_UNHEALTHY).length === 1);
  server.noteProviderHealth(false);
  check('the same refusal is not written twice', entriesOf(journal.EVENT.PROVIDER_UNHEALTHY).length === 1);
  server.noteProviderHealth(true);
  check('the provider coming back is written', entriesOf(journal.EVENT.PROVIDER_RECOVERED).length === 1);

  server.noteDelegation('opened', { sessionID: 'ses_x', model: 'model-a' });
  server.noteDelegation('closed', { sessionID: 'ses_x', outcome: 'served' });
  check('a delegation opening is written', entriesOf(journal.EVENT.DELEGATION_OPENED).some((e) => e.sessionID === 'ses_x'));
  check('a delegation closing is written', entriesOf(journal.EVENT.DELEGATION_CLOSED).some((e) => e.sessionID === 'ses_x'));

  server.noteBudgetExhausted('daily_tokens', { text: 'budget gone', spent: 10, budget: 10 });
  check('a budget running out is written', entriesOf(journal.EVENT.BUDGET_EXHAUSTED).some((e) => e.scope === 'daily_tokens'));

  // ------------------------------------------------------------------- AC4
  console.log('\nAC4  the endpoint serves the journal, not a transcript');

  const src = fs.readFileSync(path.join(ROOT, 'server.js'), 'utf8');
  check('the office no longer scrapes the session transcript',
    !/fetchSessionMessages|extractDelegations|mergeDelegations/.test(src));
  check('the live payload no longer carries scraped delegations',
    !/delegations:/.test(src));

  const PORT = await freePort();
  let child = null;
  let childUp = false;
  // AGENCY_JOURNAL_TEST_NO_ISOLATED_OFFICE=1 keeps the isolated office from
  // starting, so the checks that need it must report FAIL rather than SKIP.
  if (process.env.AGENCY_JOURNAL_TEST_NO_ISOLATED_OFFICE !== '1') {
    child = spawn(process.execPath, [path.join(ROOT, 'server.js')], {
      cwd: ROOT,
      env: {
        ...process.env,
        PORT: String(PORT),
        HOST: '127.0.0.1',
        AGENCY_STATE_DIR: STATE,
        // The isolated office must write its own owner secret. Left unset it
        // would overwrite the live office's secret file and invalidate the
        // credential the running office answers to.
        AGENCY_OWNER_SECRET_FILE: path.join(STATE, 'owner.secret'),
        // The office under test reads its session list from the stub, so what
        // it sees is this harness's list and not the host's.
        VIRTUAL_OFFICE_TEST_ALLOW_BIN_OVERRIDE: '1',
         OPENCODE_BIN: stubs.opencode,
        AGENCY_JOURNAL_STUB_SESSIONS: SESSIONS_FILE,
      },
      stdio: 'ignore',
    });
    for (let i = 0; i < 40 && !childUp; i++) {
      await new Promise((r) => setTimeout(r, 250));
      // The console page is exempt from the credential check; the API is not, so
      // a 401 there would say nothing about whether the office is up.
      const probe = await getJson(`http://127.0.0.1:${PORT}/`, 1500);
      if (probe.status === 200) childUp = true;
    }
  }
  if (!childUp) {
    fail++;
    console.log('  FAIL  the endpoint serves the journal :: the isolated office did not come up');
  } else {
    const token = isolatedOwnerToken();
    const res = await getJson(`http://127.0.0.1:${PORT}/api/agency/activity`, 5000,
      token ? { 'X-Agency-Token': token } : null);
    const entries = (res.json && res.json.entries) || [];
    check('the endpoint serves the journal', res.status === 200 && Array.isArray(entries) && entries.length > 0,
      `${res.status}, ${entries.length} entries`);
    const times = entries.map((e) => e.at || 0);
    check('the entries come back in the order they were written',
      times.every((t, i) => i === 0 || t >= times[i - 1]), JSON.stringify(times));
    check('every entry names its event and its time',
      entries.every((e) => typeof e.type === 'string' && typeof e.at === 'number'));
    check('the endpoint says how many entries there are', res.json && res.json.count === entries.length);
  }

  // ------------------------------------------------------------------- AC7
  console.log('\nAC7  the office records only its own work');

  // The rule on its own: a child of another office is not this office's stuck
  // subagent, however stuck it is.
  const ownStuck = server.stuckSubagentsIn(STUB_SESSIONS);
  check('the office reports its own stuck child',
    ownStuck.some((s) => s.id === 'ses_office_grandchild'), JSON.stringify(ownStuck));
  check("another office's stuck child is not this office's problem",
    !ownStuck.some((s) => s.id === 'ses_foreign_child'), JSON.stringify(ownStuck));

  // And the record: the other office's session is not in this office's
  // journal, however many times the office sees it.
  server.noteSubagents([{ id: 'ses_foreign_child', parentID: 'ses_foreign_parent', agent: 'researcher', title: 'foreign child' }]);
  check("a session of another office is not written to this office's journal",
    entriesOf(journal.EVENT.SUBAGENT_SPAWNED).filter((e) => e.sessionId === 'ses_foreign_child').length === 0);

  if (!childUp) {
    fail++;
    console.log('  FAIL  reading the health route writes nothing :: the isolated office did not come up');
  } else {
    const token = isolatedOwnerToken();
    const headers = token ? { 'X-Agency-Token': token } : null;
    const reapedBefore = entriesOf(journal.EVENT.SUBAGENT_REAPED).length;
    const first = await getJson(`http://127.0.0.1:${PORT}/api/agency/health`, 8000, headers);
    const second = await getJson(`http://127.0.0.1:${PORT}/api/agency/health`, 8000, headers);
    const reapedAfter = entriesOf(journal.EVENT.SUBAGENT_REAPED).length;
    const reported = (first.json && first.json.stuckSubagents) || [];

    check('the health route answers', first.status === 200 && second.status === 200,
      `${first.status}, ${second.status}`);
    check('reading the health route writes no reap into the permanent record',
      reapedBefore === reapedAfter, `${reapedBefore} -> ${reapedAfter}`);
    check("the office's own stuck child is not recorded as reaped",
      entriesOf(journal.EVENT.SUBAGENT_REAPED).filter((e) => e.sessionId === 'ses_office_grandchild').length === 0);
    check("the health answer reports the office's own stuck child",
      reported.some((s) => s.id === 'ses_office_grandchild'), JSON.stringify(reported));
    check("the health answer does not report another office's stuck child",
      !reported.some((s) => s.id === 'ses_foreign_child'), JSON.stringify(reported));
    check("another office's session is not written to this office's journal by the health read",
      entriesOf(journal.EVENT.SUBAGENT_SPAWNED).filter((e) => e.sessionId === 'ses_foreign_child').length === 0);
    const ownSpawns = entriesOf(journal.EVENT.SUBAGENT_SPAWNED).filter((e) => e.sessionId === 'ses_office_grandchild');
    check("the office's own spawn is written once, however often health is read",
      ownSpawns.length === 1, String(ownSpawns.length));
  }

  // ------------------------------------------------------------------- AC6
  console.log('\nAC6  the console is not handed the whole record every time');

  // The journal is append-only and permanent, and the console polls it every
  // seven seconds. It used to be handed the whole record each time: 10,255
  // entries and 2.34 MB at the measurement, growing by one line per event.
  // The office now serves the entries a client has not seen.
  check('the journal counts the entries it holds', journal.count() > 0, String(journal.count()));
  check('a cursor at the end of the journal is answered with nothing',
    journal.since(journal.count()).entries.length === 0);
  check('a cursor beyond the journal is answered with a reset',
    journal.since(journal.count() + 5).reset === true);

  if (childUp) {
    const token = isolatedOwnerToken();
    const headers = token ? { 'X-Agency-Token': token } : null;
    const full = await getJson(`http://127.0.0.1:${PORT}/api/agency/activity`, 5000, headers);
    const count = full.json && full.json.count;
    check('the endpoint says how many entries the journal holds',
      Number.isInteger(count) && count > 0, String(count));

    // The harness writes into the same journal the isolated office serves.
    journal.append(journal.EVENT.BOARD, { who: 'test', text: 'cursor probe' });

    const delta = await getJson(`http://127.0.0.1:${PORT}/api/agency/activity?since=${count}`, 5000, headers);
    const deltaEntries = (delta.json && delta.json.entries) || [];
    check('a client that asks for what it has not seen is answered with only that',
      delta.status === 200 && deltaEntries.length === 1
      && String(deltaEntries[0].text || '').includes('cursor probe'),
      JSON.stringify(deltaEntries.map((e) => e.text)));
    check('the cursor ask still says how many entries there are',
      delta.json && delta.json.count === count + 1,
      `${delta.json && delta.json.count} vs ${count + 1}`);

    const whole = await getJson(`http://127.0.0.1:${PORT}/api/agency/activity?since=0`, 5000, headers);
    check('a client that asks for the whole record still gets it',
      whole.status === 200 && (whole.json.entries || []).length === count + 1,
      String((whole.json.entries || []).length));

    const rotated = await getJson(`http://127.0.0.1:${PORT}/api/agency/activity?since=${count + 99}`, 5000, headers);
    check('a cursor beyond the journal is answered with a reset',
      rotated.status === 200 && rotated.json && rotated.json.reset === true
      && (rotated.json.entries || []).length === count + 1,
      JSON.stringify({ reset: rotated.json && rotated.json.reset, n: (rotated.json.entries || []).length }));

    // The cost, as the client pays it: the cursor ask against the whole record.
    const fullBytes = (await rawGet(`http://127.0.0.1:${PORT}/api/agency/activity`, 5000, headers)).length;
    const deltaBytes = (await rawGet(`http://127.0.0.1:${PORT}/api/agency/activity?since=${count + 1}`, 5000, headers)).length;
    check('the cursor ask costs less than the whole record',
      deltaBytes < fullBytes, `${deltaBytes} vs ${fullBytes} bytes`);
  }

  // The console side, read as text: it asks with a cursor and keeps what it
  // had. The array the shift layer walks by index has to stay the same array.
  const consoleCode = fs.readFileSync(path.join(ROOT, 'public', 'app.js'), 'utf8');
  check('the console asks the office for what it has not seen',
    /\/api\/agency\/activity\?since=/.test(consoleCode), 'public/app.js');
  check('the console keeps the entries it already had',
    /state\.activity\s*=\s*\(data\.reset\s*\|\|\s*whole\)\s*\?\s*entries\s*:\s*state\.activity\.concat\(entries\)/.test(consoleCode),
    'public/app.js');
  check('the console does not double the feed when the office answers with the whole record',
    /const whole = Number\.isInteger\(data\.count\) && entries\.length === data\.count;/.test(consoleCode),
    'public/app.js');

  // The isolated office stays up: the browser proof below drives its console
  // page, so the proof exercises the code under test instead of whichever
  // office happens to be running on this host.

  // ------------------------------------------------------------------- AC5
  console.log('\nAC5  a caller-supplied payload is inert data');

  const PAYLOAD = '<script>window.__pwned=1</script><img src=x onerror="window.__pwned=1">';
  const withPayload = agency.createTask({ title: PAYLOAD, phase: 'Planning', estimateHours: 1 });
  check('the task with a payload was created', !!withPayload && !!(withPayload.id || (withPayload.task && withPayload.task.id)),
    JSON.stringify(withPayload));
  const payloadEntry = entriesOf(journal.EVENT.BOARD).find((e) => (e.text || '').includes('<script>'));
  check('the payload is stored in the journal', !!payloadEntry);
  check('the payload is stored as data, verbatim',
    payloadEntry && payloadEntry.text.includes(PAYLOAD));
  check('the payload is still one JSON entry', (() => {
    try { JSON.parse(JSON.stringify(payloadEntry)); return true; } catch (e) { return false; }
  })());

  // The console source, read here as text. The console is not the retired
  // page any more: the shell is public/index.html and the console itself is
  // the module the shell loads, public/app.js. It is not the browser helper
  // the module above holds: that one is `ui`, this one is the console.
  const consoleSrc = fs.readFileSync(path.join(ROOT, 'public', 'app.js'), 'utf8');
  const unescaped = unescapedTextInterpolations(consoleSrc);
  const rawJournalText = /\$\{\s*l\.text\b/.test(consoleSrc);
  check('the console never puts journal text into markup',
    unescaped.length === 0 && !rawJournalText,
    unescaped.length ? unescaped.join(' | ') : (rawJournalText ? '${l.text}' : 'public/app.js'));
  check('the console sets journal text as text',
    /fd-activity-text/.test(consoleSrc)
    && /fd-activity-text[^>]*>\s*\$\{\s*esc\(\s*l\.text\s*\)\s*\}/.test(consoleSrc),
    'public/app.js');

  const browser = await browserProof(PAYLOAD, `http://127.0.0.1:${PORT}`, isolatedOwnerToken());
  if (!browser) {
    // The security property is proved by a real browser. A proof that could
    // not run is not a proof: the suite fails rather than skips, so a green
    // run always means the property was proved and not merely not checked.
    fail++;
    console.log('  FAIL  the browser proof ran :: no chromium or no office server — the security property is unproved');
  } else {
    check('the payload is shown as text', browser.shown === true, JSON.stringify(browser));
    check('the payload did not become markup', browser.elements === 0, JSON.stringify(browser));
    check('the payload did not execute', browser.executed === false, JSON.stringify(browser));
    check('the console raised no error', browser.errors.length === 0, browser.errors.join(' | '));
  }
  if (child) child.kill('SIGTERM');

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();

/**
 * Show the console a journal entry that carries a script payload and check
 * that it is rendered as text and never runs.
 *
 * The console shown is the isolated office this harness started, with the
 * isolated office's own credential — the proof is about the code under test,
 * not about whichever office happens to run on this host.
 *
 * The journal endpoint is mocked, so the entry the feed renders is a fixture
 * shaped like a journal entry, not the entry the harness wrote into the
 * journal. The proof is therefore about the console's rendering of journal
 * text; the journal's own storage of that payload — stored as data, verbatim,
 * as one JSON entry — is proved by the checks in the harness body.
 */
async function browserProof(payload, baseUrl, token) {
  if (!ui.loadPlaywright()) return null;
  if (!ui.findChromium()) return null;
  // The console page is exempt from the credential check, so it is the honest
  // liveness probe; the API endpoints are not, and answering 401 there says
  // nothing about whether the office is up.
  //
  // The office under proof is the isolated one this harness started. Pointing
  // the browser at a fixed port on this host would prove something about
  // whichever office happens to run there — and would need that office's
  // credential, which this harness must not use.
  const live = await getJson(`${baseUrl}/`, 2000);
  if (live.status !== 200) return null;
  let browser;
  try {
    browser = await ui.launchBrowser();
    const { page } = await ui.openConsole(browser, {
      baseUrl,
      token,
      onPage: (p) => {
        // The console draws its feed from the journal, and it reads the
        // journal only after it has booted and after its own live check says
        // OpenCode is connected. The board is mocked empty: the proof is
        // about the console's rendering of journal text and about nothing
        // else. The routes are registered before page.goto, so the console's
        // first fetch is covered.
        p.route('**/api/opencode/live', (route) => route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            connected: true,
            activeRun: null,
            agency: {
              projects: [], tasks: [], roster: [], escalations: [],
              activity: [], metrics: {},
            },
          }),
        }));
        p.route('**/api/agency/activity*', (route) => {
          // The office serves a client the entries it has not seen, so the
          // mock answers the cursor protocol the console uses: the whole
          // record for the first ask, nothing for the ones after it.
          const url = new URL(route.request().url());
          const since = url.searchParams.get('since');
          const all = [{ at: Date.now(), type: 'board.change', who: 'caller', text: payload }];
          const cursor = since === null ? 0 : Number(since);
          const entries = cursor >= all.length ? [] : all.slice(cursor);
          route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({ entries, count: all.length, cursor: all.length, reset: false }),
          });
        });
      },
    });
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 160)); });
    page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
    // The activity log is a screen of its own now — the hash route
    // `#/activity` — so the proof goes there rather than to a view of the
    // retired console.
    await page.evaluate(() => {
      try { location.hash = '#/activity'; } catch (e) {}
    }).catch(() => {});
    // The console renders the feed when it has read the journal, and the
    // console reads the journal only after it has booted. How long that takes
    // is the console's business, not this harness's: wait for the feed to
    // carry the payload, and give up only when the console has clearly
    // stopped trying.
    const deadline = Date.now() + 40000;
    let seen = false;
    while (Date.now() < deadline) {
      const text = await page.evaluate(() => {
        const feed = document.querySelector('#fdContent .fd-activity-text');
        return feed ? feed.textContent : '';
      }).catch(() => '');
      if (text.includes(payload)) { seen = true; break; }
      await page.waitForTimeout(500);
    }
    const out = await page.evaluate(() => {
      const feed = document.querySelector('#fdContent .fd-activity-text');
      const text = feed ? feed.textContent : '';
      return {
        shown: text.includes('<script>window.__pwned=1</script>'),
        elements: document.querySelectorAll('#fdContent script, #fdContent img').length,
        executed: !!(window.__pwned),
      };
    });
    return { ...out, shown: seen && out.shown, errors };
  } catch (e) {
    return { shown: false, elements: -1, executed: false, errors: [String(e)] };
  } finally {
    if (browser) await browser.close().catch(() => {});
  }
}

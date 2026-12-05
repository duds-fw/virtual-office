'use strict';
/**
 * autonomy_api_test.js — the office's autonomy routes, over HTTP.
 *
 * The autonomy API is the office's own throttle and its kill switch, and it
 * was the one part of the API contract AGENTS.md did not name. The contract
 * is not decoration: `sop-consistency-check.js` already refuses a documented
 * route the server does not serve, and nothing refused the other way round.
 * A route the server serves and the contract never mentions is a route no
 * caller can rely on.
 *
 * So this harness proves two things, both against the office loaded as a
 * module (no timer runs, no live board is touched) and over real HTTP:
 *
 *   1. what the routes answer and to whom:
 *      - every POST /api/autonomy/* route refuses a caller without the
 *        `control` scope: 401 with no credential, 403 `scope_denied` for the
 *        owner token (which carries board, client and re-pair, and no
 *        `control`), and an answer for a caller that holds `control`;
 *      - POST stop arms the kill switch, so POST tick answers 423 with the
 *        reason `stopped`, and POST start clears it and the status route says
 *        so;
 *      - the budget, status and reap routes answer.
 *   2. that every route the server serves under /api/autonomy is named in
 *      AGENTS.md's API contract, read from disk.
 *
 * The kill switch is one file every instance shares (`.autonomy_stop` beside
 * server.js), so the run copies it and puts it back: a harness that armed the
 * live office's switch and left it armed would stop the office's own ticks.
 *
 *   node tools/autonomy_api_test.js
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// The scratch state dir. The guard decides: the live office's state is never
// destroyed, whatever the environment says.
const { prepareState } = require('./test-state');
prepareState('/tmp/agency-autonomy-api-test');

// The office's own path owner. Required after prepareState: the paths are
// resolved once, when the module loads.
const paths = require(path.join(__dirname, '..', 'office-paths.js'));
const agency = require(path.join(__dirname, '..', 'agency.js'));
const credentialStore = require(path.join(__dirname, '..', 'credential-store.js'));
const office = require(path.join(__dirname, '..', 'server.js'));

let pass = 0;
let fail = 0;
function check(label, cond, detail) {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`); }
}

// The kill switch: one file, beside server.js, shared by every instance.
const KILL_FILE = path.join(paths.ROOT, '.autonomy_stop');
let killSnapshot = null;
try { killSnapshot = fs.readFileSync(KILL_FILE, 'utf8'); } catch (e) { killSnapshot = null; }

function restoreKillSwitch() {
  try {
    if (killSnapshot === null) { if (fs.existsSync(KILL_FILE)) fs.unlinkSync(KILL_FILE); }
    else fs.writeFileSync(KILL_FILE, killSnapshot);
  } catch (e) {
    console.error(`[kill switch] could not be put back: ${e.message}`);
  }
}

let BASE = '';

/** A call to the office's own API, over HTTP, as the given credential. */
async function api(method, route, opts = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (opts.token) headers['X-Agency-Token'] = opts.token;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), opts.timeoutMs || 15000);
  try {
    const res = await fetch(`${BASE}${route}`, {
      method,
      headers,
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
      signal: controller.signal,
    });
    let json = null;
    try { json = await res.json(); } catch (_) { json = null; }
    return { status: res.status, json };
  } catch (e) {
    return { status: 0, json: null, error: String((e && e.message) || e) };
  } finally {
    clearTimeout(timer);
  }
}

// The owner token: the credential the office's own owner holds. It carries
// board, client and re-pair — and no `control`, so every autonomy POST
// refuses it. The office's own restart tool knows this: it asks for
// AGENCY_CONTROL_TOKEN, not the owner's credential. The secret is read after
// the credential store is initialised, because a first start is what writes it.
let OWNER_TOKEN = '';

// A roster principal that holds `control`. The id comes from the roster, not
// from a constant: a site that staffs a different control role still works.
const CONTROL_MEMBER = agency.ROSTER.find(
  (m) => (agency.SCOPE_BY_MATRIX_ROLE[m.matrixRole] || []).includes('control')
);
const CONTROL_SECRET = crypto.randomBytes(32).toString('hex');
const CONTROL_TOKEN = CONTROL_MEMBER ? `${CONTROL_MEMBER.id}.${CONTROL_SECRET}` : null;

/** The credential the CLI writes: one digest per principal. */
function provisionControl() {
  const store = credentialStore.readStore(paths.CREDENTIALS_FILE);
  store.principals[CONTROL_MEMBER.id] = {
    kind: 'agent',
    label: 'Roster agent',
    digest: credentialStore.sha256Hex(CONTROL_SECRET),
    createdAt: Date.now(),
    rotatedAt: null,
    revoked: false,
  };
  credentialStore.writeStore(paths.CREDENTIALS_FILE, store);
}

const POST_ROUTES = ['/api/autonomy/budget', '/api/autonomy/reap', '/api/autonomy/tick',
  '/api/autonomy/stop', '/api/autonomy/start'];

(async () => {
  try {
    check('the roster staffs a role that holds the control scope', !!CONTROL_MEMBER,
      CONTROL_MEMBER ? `${CONTROL_MEMBER.id} (${CONTROL_MEMBER.matrixRole})` : 'no roster role carries it');
    if (!CONTROL_MEMBER) throw new Error('no roster role carries the control scope — the answer checks did not run');

    // The office, served by this process, against scratch state.
    office.initCredentialStore();
    OWNER_TOKEN = `owner.${fs.readFileSync(paths.OWNER_SECRET_FILE, 'utf8').trim()}`;
    provisionControl();
    await new Promise((resolve) => office.server.listen(0, '127.0.0.1', resolve));
    BASE = `http://127.0.0.1:${office.server.address().port}`;

    console.log('--- every autonomy POST refuses a caller without `control` ---');
    for (const route of POST_ROUTES) {
      const anonymous = await api('POST', route, { body: {} });
      check(`${route} refuses a request with no credential`,
        anonymous.status === 401 && anonymous.json && anonymous.json.ok === false
          && anonymous.json.error && anonymous.json.error.code === 'unauthorized',
        `${anonymous.status} ${JSON.stringify(anonymous.json)}`);

      const owner = await api('POST', route, { token: OWNER_TOKEN, body: {} });
      check(`${route} refuses the owner token, which carries no control`,
        owner.status === 403 && owner.json && owner.json.ok === false
          && owner.json.error && owner.json.error.code === 'scope_denied',
        `${owner.status} ${JSON.stringify(owner.json)}`);
    }

    console.log('--- the control caller is answered ---');
    const budget = await api('POST', '/api/autonomy/budget',
      { token: CONTROL_TOKEN, body: { dailyTokenBudget: 12345678 } });
    check('POST /api/autonomy/budget applies the budget it is given',
      budget.status === 200 && budget.json && budget.json.ok === true
        && budget.json.applied && budget.json.applied.dailyTokenBudget === 12345678,
      `${budget.status} ${JSON.stringify(budget.json)}`);

    const readBudget = await api('GET', '/api/autonomy/budget', { token: CONTROL_TOKEN });
    check('GET /api/autonomy/budget answers the limits',
      readBudget.status === 200 && readBudget.json && readBudget.json.ok === true
        && readBudget.json.autonomy && readBudget.json.autonomy.dailyTokenBudget === 12345678,
      `${readBudget.status} ${JSON.stringify(readBudget.json)}`);

    const ownerBudget = await api('GET', '/api/autonomy/budget', { token: OWNER_TOKEN });
    check('GET /api/autonomy/budget is readable by the owner',
      ownerBudget.status === 200 && ownerBudget.json && !!ownerBudget.json.autonomy,
      `${ownerBudget.status} ${JSON.stringify(ownerBudget.json)}`);

    // The reaper is the one route that costs a host collection, so it is given
    // a longer bound than the rest. A reaper that did not answer is a failed
    // check, never a skipped one.
    const reap = await api('POST', '/api/autonomy/reap', { token: CONTROL_TOKEN, timeoutMs: 45000 });
    check('POST /api/autonomy/reap answers',
      reap.status === 200 && reap.json && reap.json.ok === true
        && Number.isFinite(reap.json.reaped) && Number.isFinite(reap.json.activeRuns),
      `${reap.status} ${reap.error || JSON.stringify(reap.json)}`);

    console.log('--- the kill switch ---');
    const stopped = await api('POST', '/api/autonomy/stop', { token: CONTROL_TOKEN });
    check('POST /api/autonomy/stop arms the kill switch',
      stopped.status === 200 && stopped.json && stopped.json.ok === true && stopped.json.stopped === true,
      `${stopped.status} ${JSON.stringify(stopped.json)}`);

    const armed = await api('GET', '/api/autonomy/status', { token: CONTROL_TOKEN });
    check('GET /api/autonomy/status reports the armed switch',
      armed.status === 200 && armed.json && armed.json.stopped === true,
      `${armed.status} ${JSON.stringify(armed.json)}`);

    // The tick is asked only while the switch is armed, so it is refused
    // before it can run a real tick.
    const tick = await api('POST', '/api/autonomy/tick', { token: CONTROL_TOKEN });
    check('POST /api/autonomy/tick refuses to run while the switch is armed',
      tick.status === 423 && tick.json && tick.json.ok === false && tick.json.reason === 'stopped',
      `${tick.status} ${JSON.stringify(tick.json)}`);

    const started = await api('POST', '/api/autonomy/start', { token: CONTROL_TOKEN });
    check('POST /api/autonomy/start clears the kill switch',
      started.status === 200 && started.json && started.json.ok === true && started.json.stopped === false,
      `${started.status} ${JSON.stringify(started.json)}`);

    const cleared = await api('GET', '/api/autonomy/status', { token: CONTROL_TOKEN });
    check('GET /api/autonomy/status reports the cleared switch',
      cleared.status === 200 && cleared.json && cleared.json.stopped === false,
      `${cleared.status} ${JSON.stringify(cleared.json)}`);
    check('GET /api/autonomy/status answers the usage and the live runs',
      cleared.json && cleared.json.usage && Number.isFinite(cleared.json.usage.stepsToday)
        && Number.isFinite(cleared.json.activeRuns),
      JSON.stringify(cleared.json && cleared.json.usage));

    const ownerStatus = await api('GET', '/api/autonomy/status', { token: OWNER_TOKEN });
    check('GET /api/autonomy/status is readable by the owner',
      ownerStatus.status === 200 && ownerStatus.json && !!ownerStatus.json.autonomy,
      `${ownerStatus.status} ${JSON.stringify(ownerStatus.json)}`);

    console.log('--- every served autonomy route is named in AGENTS.md ---');
    const agentsMd = fs.readFileSync(path.join(paths.ROOT, 'AGENTS.md'), 'utf8');
    const contract = (agentsMd.match(/##\s*API contract[^\n]*\n([\s\S]*?)(?=\n##\s)/) || [])[1] || '';
    const documented = new Set(
      [...contract.matchAll(/`(GET|POST|PUT|PATCH|DELETE)\s+(\/[^`\s]+)`/g)]
        .map((m) => `${m[1]} ${m[2]}`)
    );
    // The routes the server serves: the literal handlers it compares the
    // pathname against, with the method each one answers.
    const serverSrc = fs.readFileSync(path.join(paths.ROOT, 'server.js'), 'utf8');
    const served = new Set();
    for (const line of serverSrc.split('\n')) {
      if (!line.includes("'/api/autonomy/")) continue;
      const route = (line.match(/'(\/api\/autonomy\/[^']*)'/) || [])[1];
      const method = (line.match(/req\.method\s*===\s*'(GET|POST)'/) || [])[1];
      if (route && method) served.add(`${method} ${route}`);
    }
    check('the server serves the autonomy routes', served.size >= 6, `${served.size} routes`);
    check('AGENTS.md names every autonomy route the server serves',
      [...served].every((r) => documented.has(r)),
      [...served].filter((r) => !documented.has(r)).join(', ') || 'none');
    const documentedAutonomy = [...documented].filter((r) => r.split(' ')[1].startsWith('/api/autonomy'));
    check('AGENTS.md names no autonomy route the server does not serve',
      documentedAutonomy.every((r) => served.has(r)),
      documentedAutonomy.filter((r) => !served.has(r)).join(', ') || 'none');

    restoreKillSwitch();
    check('the office\'s kill switch is left as it was found',
      fs.existsSync(KILL_FILE) === (killSnapshot !== null),
      `expected ${killSnapshot === null ? 'no switch' : 'a switch'}, found ${fs.existsSync(KILL_FILE) ? 'a switch' : 'no switch'}`);
  } catch (e) {
    check('the harness ran to the end', false, String((e && e.stack) || e));
  } finally {
    restoreKillSwitch();
    try { office.server.close(); } catch (e) { /* already closed */ }
    if (typeof office.server.closeAllConnections === 'function') office.server.closeAllConnections();
  }
  process.stdout.write(`\n${pass} passed, ${fail} failed\n`, () => process.exit(fail ? 1 : 0));
})();

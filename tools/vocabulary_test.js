'use strict';
/**
 * Verifies D9-A: the engine serves the vocabulary, the console holds none.
 *
 *   AC1  the engine serves one authoritative vocabulary, and the endpoint
 *        agrees with the engine
 *   AC2  the console names no task status, phase, gate id or roster role id
 *   AC3  the office holds no phase-to-room map, and the console's phase list
 *        is the engine's
 *   AC4  a status the engine adds later appears in the console with no
 *        change to the console
 *
 * The endpoint and the browser proof run with the owner credential
 * (tools/ui_browser.js ownerToken()); it is never printed or logged.
 *
 * No check is skipped: a missing prerequisite — an office that cannot be
 * reached, a credential that cannot be read, a chromium that is not installed
 * — is reported as a failure with its reason. The run exits 1 when anything
 * failed.
 */
const fs = require('fs');
const path = require('path');
const http = require('http');
const assert = require('assert');
const Module = require('module');

const ROOT = path.join(__dirname, '..');
// The state directory is chosen by tools/test-state.js — the one module allowed
// to read AGENCY_STATE_DIR — so the harness never points the office at its
// live state and never has to know the variable itself.
const { prepareState } = require('./test-state');
// This harness authenticates against the office that is already running, so it
// keeps the live owner secret file: the credential it needs is the one the
// running office holds. It never starts an office, so it writes nothing there.
prepareState('/tmp/agency-vocabulary-test', undefined, { keepLiveOwnerSecret: true });
const agency = require(path.join(ROOT, 'agency.js'));
const pipeline = require(path.join(ROOT, 'project-pipeline.js'));
// The browser helper owns playwright and chromium discovery; this harness
// never repeats it.
const { ownerToken, launchBrowser, openConsole } = require('./ui_browser');

const UI_PATH = path.join(ROOT, 'public', 'index.html');
const JARVIS_PATH = path.join(ROOT, 'public', 'jarvis.js');
const BASE_URL = 'http://127.0.0.1:9012';
const CANARY = 'canary_status';

let pass = 0;
let fail = 0;
function check(label, cond, detail) {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`); }
}

/** Escape a string for use inside a regular expression. */
function escapeRe(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

/** Strip comments, so a scan of the code is not a scan of prose. */
function stripComments(src) {
  return String(src)
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/(^|[^:"'`\\])\/\/[^\n]*/g, '$1');
}

/**
 * A phase name used as an object key: `Planning:` or `'Planning':`.
 *
 * A phase name used as a VALUE — the simulation fixture writes
 * `phase: 'Planning'` — is not a key, so the pattern only fires where a key
 * can stand: at the start of a line, or right after an object brace or comma.
 */
function phaseKeyPattern(names, lineStartOnly) {
  const alt = names.map(escapeRe).join('|');
  const head = lineStartOnly ? '^[ \\t]*' : '(?:^|[{,])[ \\t]*';
  return new RegExp(`${head}['"]?\\b(?:${alt})\\b['"]?[ \\t]*:`, 'gm');
}

/** A JSON GET that may carry the owner credential. The token is never echoed. */
function getJson(url, options = {}) {
  const headers = Object.assign({}, options.headers || {});
  if (options.token) headers['X-Agency-Token'] = options.token;
  return new Promise((resolve) => {
    const req = http.get(url, { timeout: 8000, headers }, (res) => {
      let body = '';
      res.on('data', (c) => { body += c; });
      res.on('end', () => {
        try { resolve({ status: res.statusCode, json: JSON.parse(body) }); }
        catch (e) { resolve({ status: res.statusCode, json: null }); }
      });
    });
    req.on('error', (e) => resolve({ status: 0, json: null, error: e.message }));
    req.on('timeout', () => { req.destroy(); resolve({ status: 0, json: null, error: 'timeout' }); });
  });
}

const ui = fs.readFileSync(UI_PATH, 'utf8');
const jarvis = fs.readFileSync(JARVIS_PATH, 'utf8');
const uiCode = stripComments(ui);
const jarvisCode = stripComments(jarvis);
const vocab = agency.vocabulary();
const token = ownerToken();

// ------------------------------------------------------------------- AC1
console.log('\nAC1  the engine serves the vocabulary');

const LIST_KEYS = ['taskStatuses', 'taskStatusTones', 'projectStatuses', 'projectStages',
  'phases', 'phaseRoles', 'gates', 'phaseFlags', 'roles'];
check('the vocabulary carries every list the console needs',
  LIST_KEYS.every((k) => vocab[k] !== undefined && vocab[k] !== null));

check('the task statuses are the engine\'s own list',
  JSON.stringify(vocab.taskStatuses) === JSON.stringify(agency.STATUSES), JSON.stringify(vocab.taskStatuses));
check('every task status has a tone',
  vocab.taskStatuses.every((s) => typeof vocab.taskStatusTones[s] === 'string' && vocab.taskStatusTones[s].length),
  JSON.stringify(vocab.taskStatusTones));
check('a tone is one of the console\'s pixel tones',
  Object.values(vocab.taskStatusTones).every((t) => ['muted', 'info', 'warn', 'danger', 'ok', 'accent'].includes(t)),
  JSON.stringify(Object.values(vocab.taskStatusTones)));

check('the project statuses are the pipeline\'s',
  JSON.stringify(vocab.projectStatuses) === JSON.stringify(pipeline.PROJECT_STATUSES));
check('the project stages are the pipeline\'s order',
  JSON.stringify(vocab.projectStages) === JSON.stringify(pipeline.PROJECT_STAGE_ORDER));

check('the phases are the engine\'s', JSON.stringify(vocab.phases) === JSON.stringify(agency.PHASES));
check('every phase has a role row',
  vocab.phases.every((p) => vocab.phaseRoles.some((r) => r.phase === p)),
  JSON.stringify(vocab.phaseRoles.map((r) => r.phase)));
const matrixRoles = new Set(vocab.roles.map((r) => r.matrixRole));
check('every role a phase names is on the roster',
  vocab.phaseRoles.every((r) => r.roles.every((id) => matrixRoles.has(id))));
check('the roster covers every agent in the engine',
  JSON.stringify(vocab.roles.map((r) => r.matrixRole).sort())
    === JSON.stringify(agency.ROSTER.map((r) => r.matrixRole).sort()));

check('the gates are the engine\'s',
  JSON.stringify(vocab.gates.map((g) => g.id).sort())
    === JSON.stringify(Object.keys(agency.GATES).map((p) => agency.GATES[p].id).sort()));
check('a gate names the phase it sits in', vocab.gates.every((g) => vocab.phases.includes(g.phase)));
check('a gate\'s approvers are on the roster',
  vocab.gates.every((g) => g.approverRoles.every((id) => matrixRoles.has(id))));
check('the deployment phase is named by a flag',
  typeof vocab.phaseFlags.deploy === 'string' && vocab.phases.includes(vocab.phaseFlags.deploy),
  JSON.stringify(vocab.phaseFlags));

check('the owner credential is available', Boolean(token),
  'the owner secret file could not be read (tools/ui_browser.js ownerToken())');

(async () => {
  try {
    const http1 = await getJson(`${BASE_URL}/api/agency/vocabulary`, { token });
    check('the endpoint serves the vocabulary', http1.status === 200 && http1.json !== null,
      http1.status === 0 ? `the office could not be reached (${http1.error || 'connection refused'})` : `HTTP ${http1.status}`);

    const served = (http1.json && typeof http1.json === 'object') ? http1.json : null;
    const engineJson = JSON.parse(JSON.stringify(vocab));
    const endpointKeys = served ? Object.keys(served).sort() : [];
    const engineKeys = Object.keys(engineJson).sort();
    const keyDetail = `endpoint only: ${endpointKeys.filter((k) => !engineKeys.includes(k)).join(', ') || 'none'}; `
      + `engine only: ${engineKeys.filter((k) => !endpointKeys.includes(k)).join(', ') || 'none'}`;
    check('the endpoint serves the engine\'s keys, and nothing else',
      Boolean(served) && keyDetail === 'endpoint only: none; engine only: none', keyDetail);

    let agrees = false;
    let agreeDetail = '';
    if (served) {
      try {
        assert.deepStrictEqual(served, engineJson);
        agrees = true;
      } catch (e) {
        agreeDetail = String(e.message).split('\n').slice(0, 4).join(' ').slice(0, 400);
        agreeDetail += ` (${keyDetail})`;
      }
    } else {
      agreeDetail = 'the endpoint served no vocabulary to compare';
    }
    check('the endpoint and the engine agree, key for key and value for value', agrees, agreeDetail);

    // ----------------------------------------------------------------- AC2
    console.log('\nAC2  the console holds no vocabulary');

    const forbidden = new Set([
      ...vocab.phases, ...vocab.taskStatuses,
      ...vocab.gates.map((g) => g.id), ...vocab.roles.map((r) => r.matrixRole),
    ]);
    const literals = new Set();
    for (const m of ui.matchAll(/'([^'\\\n]{1,80})'|"([^"\\\n]{1,80})"|`([^`\\]{1,80})`/g)) {
      literals.add([m[1], m[2], m[3]].find((v) => v !== undefined));
    }
    const literalHits = [...literals].filter((l) => forbidden.has(l)).sort();
    check('no string in the console names a status, phase, gate or role',
      literalHits.length === 0, literalHits.join(', '));

    const style = (ui.match(/<style>([\s\S]*?)<\/style>/) || ['', ''])[1];
    const classes = new Set([...style.matchAll(/\.([A-Za-z][\w-]*)\s*[,{:]/g)].map((m) => m[1]));
    const classHits = [...classes].filter((c) => forbidden.has(c)).sort();
    check('no style rule is named after a status, phase, gate or role',
      classHits.length === 0, classHits.join(', '));

    check('the console reads the vocabulary from the engine',
      /(fetch|apiFetch)\(['"]\/api\/agency\/vocabulary['"]/.test(ui));
    check('the console owns no status-to-style map',
      !/PILL_CLASS|STATUS_CLASS|statusClass/.test(ui));

    // ----------------------------------------------------------------- AC3
    console.log("\nAC3  no phase-to-room map; the console's phase list is the engine's");

    // The 2D room and its phase-to-room map were withdrawn by design
    // (docs/kantor-ui-spec.md section 13): the office must hold no such map.
    const phaseNames = (vocab.phases || []).filter((p) => typeof p === 'string' && p.length);
    const officeSources = [['public/index.html', ui, uiCode], ['public/jarvis.js', jarvis, jarvisCode]];
    const roomProblems = [];
    const keyProblems = [];
    for (const [name, raw, code] of officeSources) {
      if (/PHASE_ROOM/.test(raw)) roomProblems.push(`${name}: PHASE_ROOM`);
      if (phaseNames.length) {
        const m = code.match(phaseKeyPattern(phaseNames, true));
        if (m) keyProblems.push(`${name}: ${m[0].trim()}`);
      }
    }
    if (!phaseNames.length) keyProblems.push('the engine published no phase name to look for');
    check('the office holds no phase-to-room map',
      roomProblems.length === 0 && keyProblems.length === 0, [...roomProblems, ...keyProblems].join(' | '));

    // The console's phase list is the engine's: it is built from the
    // vocabulary it fetched, and it names no phase itself.
    const listProblems = [];
    if (!/const\s+PHASES\s*=\s*VOCAB\.phases\b/.test(uiCode)) {
      listProblems.push('the PHASES constant is not assigned from VOCAB.phases');
    }
    if (!ui.includes('VOCAB.phases')) listProblems.push('the console never reads VOCAB.phases');
    const namedPhases = phaseNames.filter((p) => new RegExp(`\\b${escapeRe(p)}\\b`).test(uiCode));
    if (namedPhases.length) listProblems.push(`the console names ${namedPhases.join(', ')} itself`);
    check("the console's phase list is the engine's", listProblems.length === 0, listProblems.join(' | '));

    // The command centre names no phase of its own: a phase name may appear
    // as a value (the simulation fixture does), never as an object key.
    const jarvisProblems = [];
    if (/PHASE_ROOM/.test(jarvis)) jarvisProblems.push('PHASE_ROOM');
    if (phaseNames.length) {
      const hits = [...jarvisCode.matchAll(phaseKeyPattern(phaseNames, false))].map((m) => m[0].trim());
      if (hits.length) jarvisProblems.push(`phase used as a key: ${hits.join(', ')}`);
    } else {
      jarvisProblems.push('the engine published no phase name to look for');
    }
    check("the command centre names no phase of its own", jarvisProblems.length === 0, jarvisProblems.join(' | '));

    // ----------------------------------------------------------------- AC4
    console.log('\nAC4  a status the engine adds appears in the console');

    // The engine adds a status; the console is not touched. The patched
    // engine is compiled in memory — nothing is written into the office tree.
    const agencyPath = path.join(ROOT, 'agency.js');
    const src = fs.readFileSync(agencyPath, 'utf8');
    const patched = src
      .replace(/(const\s+STATUSES\s*=\s*\[)/, `$1'${CANARY}',`)
      .replace(/(const\s+STATUS_TONES\s*=\s*\{)/, `$1\n  ${CANARY}: 'info',`);
    check('the engine copy carries the canary', patched !== src && patched.includes(`'${CANARY}'`),
      'the engine source no longer holds the STATUSES/STATUS_TONES declarations the patch targets');

    let canaryVocab = null;
    let canaryError = '';
    try {
      const m = new Module(agencyPath);
      m.filename = agencyPath;
      m.paths = Module._nodeModulePaths(ROOT);
      m._compile(patched, agencyPath);
      canaryVocab = (m.exports && typeof m.exports.vocabulary === 'function')
        ? m.exports.vocabulary() : null;
      if (!canaryVocab) canaryError = 'the patched engine served no vocabulary()';
    } catch (e) {
      canaryError = String(e && e.message ? e.message : e);
    }
    check('the engine serves the new status',
      Boolean(canaryVocab) && canaryVocab.taskStatuses.includes(CANARY),
      canaryError || (canaryVocab ? JSON.stringify(canaryVocab.taskStatuses) : ''));
    check('the engine gives the new status a tone',
      Boolean(canaryVocab) && canaryVocab.taskStatusTones[CANARY] === 'info',
      canaryVocab ? JSON.stringify(canaryVocab.taskStatusTones[CANARY]) : canaryError);
    check('the console did not change to know about it',
      !ui.includes(CANARY) && !jarvis.includes(CANARY) && !literals.has(CANARY));

    // The console maps a tone to pixels generically.
    const toneSrc = (ui.match(/const toneFor\s*=\s*\(?[^=]*=>[^\n]*/) || [''])[0];
    check('the console derives a tone generically', /STATUS_TONE\[/.test(toneSrc), toneSrc);
    check('the console renders a pill from the tone, not from a status map',
      /pill pill-\$\{toneFor\(/.test(ui));

    const browser = await browserProof(canaryVocab);
    const why = browser && browser.reason ? browser.reason : 'the browser proof did not complete';
    check('the new status appears in the console',
      Boolean(browser) && browser.ok && browser.pillText === CANARY,
      browser && browser.ok ? (browser.pillText || 'no pill named the new status') : why);
    check('the new status wears the tone the engine gave it',
      Boolean(browser) && browser.ok && browser.pillClass.indexOf('pill-info') !== -1,
      browser && browser.ok ? browser.pillClass : why);
    check('the console raised no error',
      Boolean(browser) && browser.ok && browser.errors.length === 0,
      browser && browser.ok ? browser.errors.join(' | ') : why);
  } catch (e) {
    check('the harness ran to the end', false, String(e && e.stack ? e.stack : e));
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();

/**
 * Load the console with the canary vocabulary and a canary task.
 *
 * The live payload is fetched in node with the owner credential; the browser
 * gets the patched vocabulary and the mutated payload by route, so the page
 * never reaches the server for those two URLs. The canary task carries the
 * current sprint's id: the board only draws that sprint's tasks.
 */
async function browserProof(canaryVocab) {
  if (!canaryVocab) return { ok: false, reason: 'the patched engine did not load' };
  if (!token) return { ok: false, reason: 'the owner credential could not be read' };

  const live = await getJson(`${BASE_URL}/api/opencode/live`, { token });
  if (live.status !== 200 || !live.json || !live.json.agency) {
    return { ok: false, reason: `the office could not be reached (${live.error || `HTTP ${live.status}`})` };
  }
  const payload = live.json;
  const metrics = payload.agency.metrics || {};
  const sprint = metrics.currentSprint || null;
  const phase = (canaryVocab.phases || [])[0] || null;
  if (!phase) return { ok: false, reason: 'the engine published no phase to place the canary task in' };
  payload.agency.tasks = (payload.agency.tasks || []).concat([{
    id: 'task_canary', title: 'Canary', status: CANARY,
    phase,
    sprintId: sprint ? sprint.id : null,
    ownerId: null, estimateHours: 1, points: 1,
  }]);

  let browser;
  try {
    browser = await launchBrowser();
  } catch (e) {
    return { ok: false, reason: `no chromium: ${String(e && e.message ? e.message : e)}` };
  }

  const served = { vocabulary: false, live: false };
  try {
    const { page, consoleErrors } = await openConsole(browser, {
      baseUrl: BASE_URL,
      onPage: async (p) => {
        await p.route('**/api/agency/vocabulary', (route) => {
          served.vocabulary = true;
          return route.fulfill({
            status: 200, contentType: 'application/json', body: JSON.stringify(canaryVocab),
          });
        });
        await p.route('**/api/opencode/live', (route) => {
          served.live = true;
          return route.fulfill({
            status: 200, contentType: 'application/json', body: JSON.stringify(payload),
          });
        });
      },
    });

    await page.click('.vnav-btn[data-view="office"]').catch(() => {});
    await page.waitForFunction(
      (name) => [...document.querySelectorAll('.pill')].some((p) => p.textContent.trim() === name),
      CANARY, { timeout: 20000 },
    ).catch(() => {});
    const found = await page.evaluate((name) => {
      const p = [...document.querySelectorAll('.pill')].find((x) => x.textContent.trim() === name);
      return p ? { text: p.textContent.trim(), cls: p.className } : { text: '', cls: '' };
    }, CANARY);

    if (!served.vocabulary || !served.live) {
      return { ok: false, reason: 'the browser never fetched the routed vocabulary or live payload' };
    }
    return { ok: true, pillText: found.text, pillClass: found.cls, errors: consoleErrors };
  } catch (e) {
    return { ok: false, reason: String(e && e.message ? e.message : e) };
  } finally {
    if (browser) await browser.close().catch(() => {});
  }
}

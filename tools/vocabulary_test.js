'use strict';
/**
 * Proves the vocabulary contract against the console that actually ships.
 *
 * The console is the FOUNDRY one: public/index.html is the shell,
 * public/app.js is the product and public/model.js is the model. Both are
 * ES modules; the harness reads them as text and, for the browser proof,
 * drives the real page in a headless chromium.
 *
 *   AC1  the engine serves one authoritative vocabulary, and the endpoint
 *        agrees with it
 *   AC2  the console reads the vocabulary from /api/agency/vocabulary and
 *        holds no copy of the engine's lists
 *   AC3  the office holds no phase-to-room map, and the console's stage order
 *        is the engine's
 *   AC4  a status the engine adds later appears in the console, wearing the
 *        tone the engine gave it, with no change to the console
 *
 * What this harness proves, in prose: the engine serves the vocabulary; the
 * console fetches that vocabulary and derives its statuses, tones, status
 * groups, project statuses and project stages from it; the console holds no
 * copy of the engine's lists — no array that lists two or more names of one
 * engine list, and no status-to-style table keyed by the engine's statuses.
 * The console may map an engine name to a word for presentation only (the
 * PHASE_VERB and STAGE_LABELS dictionaries do), and every such mapping falls
 * back to the engine's own name, so the mapping is not load-bearing. Finally,
 * a status the engine adds later shows up in the console wearing the tone
 * the engine gave it, without a line of console changed.
 *
 * What this harness does NOT claim: that the console names no status, phase,
 * stage, gate or role. The shipped console names a few of them — the PHASE_VERB
 * and STAGE_LABELS dictionaries, the pipeline's stage names, a couple of
 * status comparisons — and naming a thing is not the same as holding a copy
 * of the engine's list. Only the copies are forbidden here.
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

const PUBLIC_DIR = path.join(ROOT, 'public');
const APP_PATH = path.join(PUBLIC_DIR, 'app.js');
const MODEL_PATH = path.join(PUBLIC_DIR, 'model.js');
const SHELL_PATH = path.join(PUBLIC_DIR, 'index.html');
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
 * Blank out everything in a source that is not code: comment bodies, string
 * bodies, template text and regular expressions. The quotes stay, so a quoted
 * key is still recognisable as a string and not as prose.
 *
 * The mask has the same length as the source it came from, so a position in
 * the mask is the same position in the source.
 */
function maskStrings(src) {
  const out = src.split('');
  const n = src.length;
  let i = 0;

  const prevMeaningful = (from) => {
    for (let k = from - 1; k >= 0; k--) if (!/\s/.test(src[k])) return src[k];
    return '';
  };
  const prevWord = (from) => {
    const m = src.slice(0, from).match(/([A-Za-z_$][\w$]*)\s*$/);
    return m ? m[1] : '';
  };
  const regexAllowed = () => {
    const p = prevMeaningful(i);
    if (!p) return true;
    if ('(,=:[!&|?{};+-*%^~'.includes(p)) return true;
    return ['return', 'typeof', 'case', 'in', 'of', 'do', 'else', 'yield', 'await', 'new']
      .includes(prevWord(i));
  };
  const blank = (from, to) => {
    for (let k = from; k < to && k < n; k++) if (src[k] !== '\n') out[k] = ' ';
  };

  function quoted(q) {
    const start = i;
    i++;
    while (i < n) {
      if (src[i] === '\\') { i += 2; continue; }
      if (src[i] === q) { i++; break; }
      if (src[i] === '\n') { i++; break; }
      i++;
    }
    blank(start + 1, i - 1);
    return i;
  }

  function regex() {
    const start = i;
    i++;
    let inClass = false;
    while (i < n) {
      const d = src[i];
      if (d === '\\') { i += 2; continue; }
      if (d === '[') inClass = true;
      else if (d === ']') inClass = false;
      else if (d === '/' && !inClass) { i++; break; }
      else if (d === '\n') break;
      i++;
    }
    blank(start + 1, i - 1);
    return i;
  }

  function template() {
    const start = i;
    i++;
    while (i < n) {
      const c = src[i];
      if (c === '\\') { i += 2; continue; }
      if (c === '`') { i++; break; }
      if (c === '$' && src[i + 1] === '{') {
        let depth = 1;
        i += 2;
        while (i < n && depth > 0) {
          if (src[i] === '{') depth++;
          else if (src[i] === '}') depth--;
          i++;
        }
        continue;
      }
      i++;
    }
    blank(start + 1, i - 1);
    return i;
  }

  while (i < n) {
    const c = src[i];
    if (c === '/' && src[i + 1] === '/') {
      while (i < n && src[i] !== '\n') { out[i] = ' '; i++; }
      continue;
    }
    if (c === '/' && src[i + 1] === '*') {
      while (i < n && !(src[i] === '*' && src[i + 1] === '/')) { if (src[i] !== '\n') out[i] = ' '; i++; }
      out[i] = ' '; if (i + 1 < n) out[i + 1] = ' '; i += 2;
      continue;
    }
    if (c === '/' && regexAllowed()) { i = regex(); continue; }
    if (c === '"' || c === "'") { i = quoted(c); continue; }
    if (c === '`') { i = template(); continue; }
    i++;
  }
  return out.join('');
}

/**
 * The bracket structure of a masked source: which brace encloses which
 * position, how deep each position is, and where every brace closes.
 */
function scanBraces(masked) {
  const inner = new Int32Array(masked.length);
  const depth = new Int32Array(masked.length);
  const closeOf = new Map();
  const openAt = [];
  let id = 0;
  let braces = 0;
  let brackets = 0;
  let parens = 0;
  let minDepth = 0;
  let d = 0;
  for (let i = 0; i < masked.length; i++) {
    const c = masked[i];
    if (c === '{') {
      openAt[id] = i;
      inner[i] = id;
      depth[i] = d;
      id++;
      d++;
      braces++;
      continue;
    }
    if (c === '}') {
      const open = openAt.pop();
      if (open !== undefined) closeOf.set(open, i);
      d--;
      if (d < minDepth) minDepth = d;
      braces--;
      inner[i] = -1;
      depth[i] = d;
      continue;
    }
    inner[i] = d > 0 ? openAt[d - 1] : -1;
    depth[i] = d;
    if (c === '[') brackets++;
    else if (c === ']') brackets--;
    else if (c === '(') parens++;
    else if (c === ')') parens--;
  }
  return {
    inner, depth, closeOf,
    balanced: braces === 0 && brackets === 0 && parens === 0 && minDepth === 0,
  };
}

/**
 * The object keys a source declares.
 *
 * A key stands where a key can stand: at the start of a line, or right after
 * an object brace or a comma. A word that is a value (a filter chip, a
 * comparison) is not a key and is not reported as one.
 */
function allKeys(stripped, masked, scan) {
  const keys = [];
  const re = /(?:^|[{,])([ \t]*)(?:(['"])([A-Za-z_$][\w$]*)\2|([A-Za-z_$][\w$]*))([ \t]*):/gm;
  let m;
  while ((m = re.exec(stripped)) !== null) {
    const name = m[3] !== undefined ? m[3] : m[4];
    const quoted = m[3] !== undefined;
    const head = m[0].length - m[1].length - m[5].length - name.length - 1;
    const pos = m.index + head + m[1].length;
    // A key inside a string or a template is prose, not a key.
    if (masked[pos] === ' ') continue;
    keys.push({ name, quoted, pos, depth: scan.depth[pos], brace: scan.inner[pos] });
  }
  return keys;
}

/** The array literals of a source, with the elements each one holds. */
function arrayLiterals(stripped, masked) {
  const literals = [];
  const stack = [];
  for (let i = 0; i < masked.length; i++) {
    const c = masked[i];
    if (c === '[') { stack.push(i); continue; }
    if (c === ']') {
      const start = stack.pop();
      if (start === undefined) continue;
      const seps = [];
      let d = 0;
      for (let k = start + 1; k < i; k++) {
        const m = masked[k];
        if (m === '[' || m === '{' || m === '(') { d++; continue; }
        if (m === ']' || m === '}' || m === ')') { d--; continue; }
        if (m === ',' && d === 0) seps.push(k);
      }
      const bounds = [start + 1].concat(seps, [i]);
      const elements = [];
      for (let k = 0; k + 1 < bounds.length; k++) {
        elements.push(stripped.slice(bounds[k], bounds[k + 1]).trim());
      }
      literals.push({ start, end: i, elements });
    }
  }
  return literals;
}

/** The string value of an array element, when the element is a plain string. */
function elementString(text) {
  const m = /^(['"])([\s\S]*)\1$/.exec(text);
  return m ? m[2] : null;
}

/**
 * The object literals that are keyed by the engine's task statuses.
 *
 * A status-to-style table gives every key it declares to the engine's status
 * names; a literal that also declares a key of its own (a group name, a
 * label) is not a status table and is reported separately instead.
 */
function statusTables(stripped, masked, scan, statuses) {
  const groups = new Map();
  for (const k of allKeys(stripped, masked, scan)) {
    if (!groups.has(k.brace)) groups.set(k.brace, []);
    groups.get(k.brace).push(k.name);
  }
  const tables = [];
  const nearMisses = [];
  for (const names of groups.values()) {
    const hits = names.filter((n) => statuses.includes(n));
    if (hits.length < 2) continue;
    if (names.every((n) => statuses.includes(n))) tables.push({ names, hits });
    else nearMisses.push({ names, hits });
  }
  return { tables, nearMisses };
}

/** The arrays of a source that list two or more names of one engine list. */
function arrayCopies(stripped, masked, lists) {
  const copies = [];
  for (const lit of arrayLiterals(stripped, masked)) {
    const values = lit.elements.map(elementString).filter((v) => v !== null);
    for (const list of lists) {
      const hits = values.filter((v) => list.names.includes(v));
      if (hits.length >= 2) {
        copies.push({ list: list.label, hits, text: lit.elements.join(', ').slice(0, 120) });
      }
    }
  }
  return copies;
}

/** The `const NAME = { ... }` dictionaries of a source, with their keys. */
function dictionaries(stripped, masked, scan) {
  const found = [];
  const re = /const\s+([A-Za-z_$][\w$]*)\s*=\s*\{/g;
  let m;
  while ((m = re.exec(stripped)) !== null) {
    const open = m.index + m[0].length - 1;
    const close = scan.closeOf.get(open);
    if (close === undefined) continue;
    const base = scan.depth[open];
    const keys = allKeys(stripped, masked, scan)
      .filter((k) => k.pos > open && k.pos < close && k.depth === base + 1)
      .map((k) => k.name);
    found.push({ name: m[1], keys });
  }
  return found;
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

/** Every file under a directory, as text. */
function readTree(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...readTree(full));
    else out.push({ name: path.relative(dir, full), text: fs.readFileSync(full, 'utf8') });
  }
  return out;
}

const app = stripComments(fs.readFileSync(APP_PATH, 'utf8'));
const model = stripComments(fs.readFileSync(MODEL_PATH, 'utf8'));
const shell = stripComments(fs.readFileSync(SHELL_PATH, 'utf8'));
const appMask = maskStrings(app);
const modelMask = maskStrings(model);
const appScan = scanBraces(appMask);
const modelScan = scanBraces(modelMask);
const vocab = agency.vocabulary();
const token = ownerToken();

const ENGINE_STATUSES = vocab.taskStatuses || [];
const ENGINE_STAGES = vocab.projectStages || [];
const ENGINE_PHASES = vocab.phases || [];

// ------------------------------------------------------------------- AC1
console.log('\nAC1  the engine serves the vocabulary');

const LIST_KEYS = ['taskStatuses', 'taskStatusTones', 'taskStatusGroups', 'projectStatuses',
  'projectStages', 'phases', 'phaseRoles', 'gates', 'phaseFlags', 'roles'];
check('the vocabulary carries every list the console needs',
  LIST_KEYS.every((k) => vocab[k] !== undefined && vocab[k] !== null),
  LIST_KEYS.filter((k) => vocab[k] === undefined || vocab[k] === null).join(', '));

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
  vocab.gates.every((g) => g.approvers === undefined || g.approverRoles.every((id) => matrixRoles.has(id))));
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
    console.log('\nAC2  the console reads the vocabulary and holds no copy of it');

    check('the shell loads the console as a module',
      /<script[^>]+type=["']module["'][^>]+src=["'][^"']*app\.js/.test(shell)
      || /<script[^>]+src=["'][^"']*app\.js[^"']*["'][^>]+type=["']module["']/.test(shell),
      shell.slice(0, 200));
    check('the console reads the vocabulary from the engine',
      /(fetch|apiFetch)\(\s*['"]\/api\/agency\/vocabulary['"]/.test(app),
      'public/app.js does not fetch /api/agency/vocabulary');

    const vocabReads = ['vocabulary.taskStatuses', 'vocabulary.taskStatusTones',
      'vocabulary.taskStatusGroups', 'vocabulary.projectStatuses', 'vocabulary.projectStages'];
    const missingReads = vocabReads.filter((r) => !model.includes(r));
    check('the console derives its task statuses, tones and groups from the fetched vocabulary',
      missingReads.filter((r) => r.indexOf('project') === -1).length === 0,
      missingReads.filter((r) => r.indexOf('project') === -1).join(', '));
    check('the console derives its project statuses and stages from the fetched vocabulary',
      missingReads.filter((r) => r.indexOf('project') !== -1).length === 0,
      missingReads.filter((r) => r.indexOf('project') !== -1).join(', '));

    check('the console sources could be scanned',
      appScan.balanced && modelScan.balanced,
      `app.js balanced: ${appScan.balanced}; model.js balanced: ${modelScan.balanced}`);

    const tables = [
      statusTables(app, appMask, appScan, ENGINE_STATUSES),
      statusTables(model, modelMask, modelScan, ENGINE_STATUSES),
    ];
    const tableHits = tables.flatMap((t, i) => t.tables.map((x) => `${i === 0 ? 'app.js' : 'model.js'}: { ${x.names.join(', ')} }`));
    const tableNotes = tables.flatMap((t, i) => t.nearMisses.map((x) => `${i === 0 ? 'app.js' : 'model.js'}: { ${x.names.join(', ')} }`));
    check('the console holds no status-to-style table',
      tableHits.length === 0,
      [tableHits.join(' | '), tableNotes.length ? `not a status table (a key of its own): ${tableNotes.join(' | ')}` : '']
        .filter(Boolean).join(' :: '));
    check('the console owns no status-to-style map',
      !/PILL_CLASS|STATUS_CLASS|statusClass/.test(app) && !/PILL_CLASS|STATUS_CLASS|statusClass/.test(model));

    const listDefs = [
      { label: 'task statuses', names: ENGINE_STATUSES },
      { label: 'project stages', names: ENGINE_STAGES },
      { label: 'phases', names: ENGINE_PHASES },
    ];
    const copies = [
      ...arrayCopies(app, appMask, listDefs).map((c) => `app.js: ${c.list}: [${c.text}]`),
      ...arrayCopies(model, modelMask, listDefs).map((c) => `model.js: ${c.list}: [${c.text}]`),
    ];
    check('the console holds no copy of the engine\'s lists', copies.length === 0, copies.join(' | '));

    // Every presentation dictionary over engine names falls back to the
    // engine's own name, so the mapping is not load-bearing.
    const dicts = dictionaries(app, appMask, appScan);
    const phaseDicts = dicts.filter((d) => d.keys.filter((k) => ENGINE_PHASES.includes(k)).length >= 3);
    const stageDicts = dicts.filter((d) => d.keys.filter((k) => ENGINE_STAGES.includes(k)).length >= 3);
    const namedDicts = phaseDicts.concat(stageDicts);
    const fallbackProblems = [];
    const fallbackFound = [];
    for (const d of namedDicts) {
      const m = new RegExp(`${escapeRe(d.name)}\\s*\\[[^\\]]*\\]\\s*\\|\\|`).exec(app);
      if (!m) fallbackProblems.push(`${d.name}: no lookup with a fallback`);
      else fallbackFound.push(`${d.name}: ${m[0].trim()}`);
    }
    check('the console names no dictionary over engine phases or stages it cannot fall back from',
      namedDicts.length > 0 && fallbackProblems.length === 0,
      fallbackProblems.join(' | ') || (namedDicts.length ? fallbackFound.join(' | ') : 'no such dictionary was found'));
    check('every presentation dictionary falls back to the engine\'s own name',
      fallbackProblems.length === 0,
      fallbackProblems.join(' | ') || fallbackFound.join(' | '));

    check('the console paints the task badge from the engine\'s tone',
      /tone-\$\{\s*t\.tone/.test(app),
      'public/app.js does not derive the badge class from the tone');
    check('the console reads the tone of a task from the engine\'s tones',
      /statusTones\[\s*t\.status\s*\]/.test(model),
      'public/model.js does not take the tone from the fetched tones');

    // ----------------------------------------------------------------- AC3
    console.log('\nAC3  no phase-to-room map; the console\'s stage order is the engine\'s');

    const publicFiles = readTree(PUBLIC_DIR);
    const roomProblems = publicFiles.filter((f) => /PHASE_ROOM/.test(f.text)).map((f) => f.name);
    check('the office holds no phase-to-room map', roomProblems.length === 0, roomProblems.join(', '));

    check('the console takes its stage order from the engine',
      /vocabulary\.projectStages/.test(model) && /stages\.length/.test(model),
      'public/model.js does not use the fetched stage list');
    const phaseCopies = [
      ...arrayCopies(app, appMask, [{ label: 'phases', names: ENGINE_PHASES }]).map((c) => `app.js: [${c.text}]`),
      ...arrayCopies(model, modelMask, [{ label: 'phases', names: ENGINE_PHASES }]).map((c) => `model.js: [${c.text}]`),
    ];
    check('the console holds no list of phases of its own', phaseCopies.length === 0, phaseCopies.join(' | '));

    // ----------------------------------------------------------------- AC4
    console.log('\nAC4  a status the engine adds appears in the console');

    // The engine adds a status; the console is not touched. The patched
    // engine is compiled in memory — nothing is written into the office tree.
    const agencyPath = path.join(ROOT, 'agency.js');
    const src = fs.readFileSync(agencyPath, 'utf8');
    const patched = src
      .replace(/(const\s+STATUSES\s*=\s*\[)/, `$1'${CANARY}',`)
      .replace(/(const\s+STATUS_TONES\s*=\s*\{)/, `$1\n  ${CANARY}: 'danger',`);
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
      Boolean(canaryVocab) && canaryVocab.taskStatusTones[CANARY] === 'danger',
      canaryVocab ? JSON.stringify(canaryVocab.taskStatusTones[CANARY]) : canaryError);
    check('the console did not change to know about it',
      !app.includes(CANARY) && !model.includes(CANARY) && !shell.includes(CANARY));

    const browser = await browserProof(canaryVocab);
    const why = browser && browser.reason ? browser.reason : 'the browser proof did not complete';
    check('the console fetched the patched vocabulary', Boolean(browser) && browser.ok && browser.servedVocabulary,
      why);
    check('the console fetched the patched payload', Boolean(browser) && browser.ok && browser.servedLive, why);
    check('the new status appears in the console',
      Boolean(browser) && browser.ok && browser.badgeText === 'Canary Status',
      browser && browser.ok ? (browser.badgeText || 'no badge named the new status') : why);
    check('the new status wears the tone the engine gave it',
      Boolean(browser) && browser.ok && browser.badgeClass.indexOf('tone-danger') !== -1,
      browser && browser.ok ? browser.badgeClass : why);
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
 * never reaches the server for those two URLs. The canary task belongs to the
 * project that already holds the most tasks, so it shows up in that project's
 * Tasks tab.
 */
async function browserProof(canaryVocab) {
  if (!canaryVocab) return { ok: false, reason: 'the patched engine did not load' };
  if (!token) return { ok: false, reason: 'the owner credential could not be read' };

  const live = await getJson(`${BASE_URL}/api/opencode/live`, { token });
  if (live.status !== 200 || !live.json || !live.json.agency) {
    return { ok: false, reason: `the office could not be reached (${live.error || `HTTP ${live.status}`})` };
  }
  const payload = live.json;
  const tasks = Array.isArray(payload.agency.tasks) ? payload.agency.tasks : [];
  const counts = new Map();
  for (const t of tasks) {
    if (t && t.projectId) counts.set(t.projectId, (counts.get(t.projectId) || 0) + 1);
  }
  let projectId = null;
  let best = 0;
  for (const [id, n] of counts) {
    if (n > best) { best = n; projectId = id; }
  }
  if (!projectId) return { ok: false, reason: 'the office published no project that holds a task' };
  const phase = (canaryVocab.phases || [])[0] || null;
  if (!phase) return { ok: false, reason: 'the engine published no phase to place the canary task in' };
  payload.agency.tasks = tasks.concat([{
    id: 'task_canary', projectId, title: 'Canary', status: CANARY, phase, estimateHours: 1,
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
      token,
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

    await page.evaluate((id) => { location.hash = `#/project/${id}`; }, projectId);
    await page.waitForSelector('.fd-tab[data-tab="tasks"]', { timeout: 30000 });
    await page.click('.fd-tab[data-tab="tasks"]');
    await page.waitForFunction(
      () => [...document.querySelectorAll('span.fd-pillbadge')]
        .some((p) => p.textContent.trim() === 'Canary Status'),
      null, { timeout: 40000 },
    ).catch(() => {});
    const badge = await page.evaluate(() => {
      const p = [...document.querySelectorAll('span.fd-pillbadge')]
        .find((x) => x.textContent.trim() === 'Canary Status');
      return p ? { text: p.textContent.trim(), cls: p.className } : { text: '', cls: '' };
    });

    if (!served.vocabulary || !served.live) {
      return { ok: false, reason: 'the browser never fetched the routed vocabulary or live payload' };
    }
    return {
      ok: true,
      badgeText: badge.text,
      badgeClass: badge.cls,
      errors: consoleErrors || [],
      servedVocabulary: served.vocabulary,
      servedLive: served.live,
    };
  } catch (e) {
    return { ok: false, reason: String(e && e.message ? e.message : e) };
  } finally {
    if (browser) await browser.close().catch(() => {});
  }
}

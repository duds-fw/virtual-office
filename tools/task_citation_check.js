#!/usr/bin/env node
'use strict';
/**
 * task_citation_check.js — proves that every task id the office's documents
 * cite is an id the live board can resolve.
 *
 * The office re-seeds its board, and a re-seed mints new ids for the same
 * work — ids are drawn at random at seed time — so an id that was real in one
 * board instance resolves to nothing in the next. A document that cites such an
 * id carries false provenance: a reader follows the citation and finds
 * nothing. The sweep that measured it is recorded in
 * docs/task-id-provenance-sweep-2026-12-05.md.
 *
 * This check asks the live board which ids it holds and compares them with
 * every id the documents cite:
 *
 *   - the corpus is every `*.md` under <OFFICE_ROOT>/docs/ plus
 *     <OFFICE_ROOT>/AGENTS.md;
 *   - an id is the shape task-id.js owns: exactly six characters after
 *     `task_`, not followed by a word character, a dot or an underscore, so
 *     `task_evidence.js`, `task_attachment_test.js` and `task_status_counts`
 *     are names, not ids;
 *   - the board's ids come from GET /api/agency/state with the owner's
 *     credential, read from the file office-paths.js owns, in the form
 *     tools/ui_browser.js builds it. The secret is never printed, never
 *     logged and never written to a file: only the token goes onto the wire;
 *   - a document that cites an id the board does not hold is a red row, unless
 *     the document carries the marker `office:board-history-record` — it is a
 *     record of the board's history, so its ids are kept for the record — or
 *     it is one of the exemptions declared in this file;
 *   - the exemptions are printed with the ids they keep, so an exemption is
 *     visible in the sweep output and never silent.
 *
 * A check that did not run is a failed check: an office that cannot be
 * reached, a credential that cannot be read, or a payload without a task list
 * is a red row, never a quiet pass.
 *
 * And a check that cannot fail is not a check: the rule is exercised against a
 * synthetic corpus before the real corpus is read, so a green run means the
 * rule catches a violation as well as passing a clean corpus.
 *
 * It writes nothing, and it never reads state/agency.json: the board is asked
 * over the owner's own API, which is the only place the running office's ids
 * live.
 */

const fs = require('fs');
const path = require('path');
const http = require('http');

const { OFFICE_ROOT, OWNER_SECRET_FILE } = require('../office-paths');
// The shape of a task id is owned by task-id.js, so the shape an id is minted
// with and the shape this check looks for in a document cannot drift apart.
const { idInText } = require('../task-id');

const BASE_URL = `http://127.0.0.1:${process.env.PORT || 9012}`;

/** The marker a document carries when its ids are kept for the record. */
const HISTORY_MARKER = 'office:board-history-record';

/** The shape of a task id in prose: `task_` and exactly six lowercase alphanumerics. */
const TASK_ID = idInText();

/**
 * The documents that are exempt from the rule, each with the reason it is
 * exempt.
 *
 * The reasons live here, next to the rule that uses them, and the sweep
 * prints them with the ids they keep: an exemption nobody can see is an
 * exemption nobody can challenge.
 */
const EXEMPT = [
  {
    file: 'docs/agency-decisions.md',
    reason: "the owner's decision log; the ids were real when the decisions were taken",
  },
  {
    file: 'docs/role-guidelines.md',
    reason: 'the guidelines the owner ratified; the ratification row names the task it came from',
  },
  {
    file: 'docs/sop-virtual-office.md',
    reason: 'the procedure the owner ratified; the ratification row names the task it came from',
  },
];

let passed = 0;
let failed = 0;

/** Record one rule and print its row. */
function check(label, ok, detail) {
  if (ok) {
    passed++;
    console.log(`  PASS  ${label}`);
  } else {
    failed++;
    console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`);
  }
  return !!ok;
}

/**
 * The rule for one document, over the ids the board holds.
 *
 * `clean` when every id the document cites resolves, `record` when it carries
 * the marker, `exempt` when the exemptions list it, and `offender` when it
 * cites an id the board cannot resolve. The rule has one owner: the corpus
 * below and the self-test below both go through this function, so the office
 * cannot pass a rule it does not apply.
 */
function classify(rel, text, live) {
  const ids = [...new Set(text.match(TASK_ID) || [])].sort();
  const unresolvable = ids.filter((id) => !live.has(id));
  let status = 'clean';
  if (unresolvable.length) {
    if (text.includes(HISTORY_MARKER)) status = 'record';
    else if (EXEMPT.some((e) => e.file === rel)) status = 'exempt';
    else status = 'offender';
  }
  return { rel, status, ids, unresolvable };
}

/**
 * The check proves that it can fail.
 *
 * A green run over a corpus nobody violates proves that the rule does not
 * fire on a clean corpus; it does not prove the rule fires on a broken one —
 * and a rule that never fires is indistinguishable from a rule that works.
 * So the rule is exercised here against a synthetic corpus: a document that
 * cites an id the board does not hold must come back an offender, and a
 * document that carries the marker, and a document the exemptions list, must
 * not. The ids below are synthetic and belong to no board.
 */
function selfTest() {
  const live = new Set(['task_live00']);
  const probes = [
    { rel: 'docs/probe.md', text: 'cites task_ghost1 and task_live00', want: 'offender' },
    { rel: 'docs/probe.md', text: `carries ${HISTORY_MARKER} and cites task_ghost1`, want: 'record' },
    { rel: 'docs/agency-decisions.md', text: 'cites task_ghost1', want: 'exempt' },
    { rel: 'docs/probe.md', text: 'cites task_live00', want: 'clean' },
  ];
  const wrong = probes.filter((p) => classify(p.rel, p.text, live).status !== p.want);
  check('the citation rule detects a document that cites an id the board cannot resolve',
    wrong.length === 0,
    wrong.map((p) => {
      const got = classify(p.rel, p.text, live).status;
      return `${p.rel} came back ${got}, expected ${p.want}`;
    }).join('; '));
}

/** The corpus: every markdown document under docs/, plus AGENTS.md. */
function corpus(root) {
  const files = [];
  const walk = (dir) => {
    let entries = [];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch (e) {
      return;
    }
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile() && entry.name.endsWith('.md')) files.push(full);
    }
  };
  walk(path.join(root, 'docs'));
  const agents = path.join(root, 'AGENTS.md');
  if (fs.existsSync(agents)) files.push(agents);
  files.sort();
  return files;
}

/**
 * The owner's credential, or the reason it cannot be read.
 *
 * The secret file holds the bare secret; the API wants the full token form
 * `<principalId>.<secret>`, which is the form tools/ui_browser.js builds for
 * itself. The secret is never printed, never logged and never written
 * anywhere: only the token goes onto the wire.
 */
function ownerCredential() {
  let secret = '';
  try {
    secret = fs.readFileSync(OWNER_SECRET_FILE, 'utf8').trim();
  } catch (e) {
    return { ok: false, detail: `the owner credential could not be read (${e && e.code ? e.code : 'read failed'})` };
  }
  if (!secret) return { ok: false, detail: 'the owner credential file is empty' };
  return { ok: true, token: secret.indexOf('.') > 0 ? secret : `owner.${secret}` };
}

/** Ask the live office for its board. */
function fetchBoard(token) {
  return new Promise((resolve) => {
    let settled = false;
    const done = (value) => {
      if (settled) return;
      settled = true;
      resolve(value);
    };
    const req = http.get(`${BASE_URL}/api/agency/state`, { headers: { 'X-Agency-Token': token } }, (res) => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => done({ status: res.statusCode, body }));
      res.on('error', () => done({ status: 0, detail: 'the office closed the connection' }));
    });
    req.on('error', (e) => {
      done({ status: 0, detail: `the office did not answer (${e && e.code ? e.code : 'connection failed'})` });
    });
    req.setTimeout(5000, () => {
      req.destroy();
      done({ status: 0, detail: 'the office did not answer within 5s' });
    });
  });
}

/** The end of the run: the verdict, then the exit code. */
function finish() {
  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
}

async function main() {
  console.log('--- task id citations against the live board ---');

  selfTest();

  const files = corpus(OFFICE_ROOT);
  if (!check('the corpus is every markdown document the office owns', files.length > 0,
    'no markdown document was found under docs/ or AGENTS.md')) {
    return finish();
  }

  const credential = ownerCredential();
  const credentialOk = check("the owner's credential is readable", credential.ok, credential.detail);

  let board = null;
  if (credentialOk) {
    board = await fetchBoard(credential.token);
    check('the live board answers the owner credential', board.status === 200,
      board.status === 0 ? board.detail : `the office answered ${board.status}`);
  } else {
    check('the live board answers the owner credential', false, 'no credential to offer the office');
  }
  if (!board || board.status !== 200) return finish();

  let payload = null;
  try {
    payload = JSON.parse(board.body);
  } catch (e) {
    payload = null;
  }
  const tasks = payload && Array.isArray(payload.tasks) ? payload.tasks : null;
  if (!check('the board payload carries the task list', !!(tasks && tasks.length),
    'the payload carries no task list')) {
    return finish();
  }

  const live = new Set();
  for (const task of tasks) {
    if (task && task.id) live.add(String(task.id));
  }

  // The exemptions: each must name a document the corpus holds and a reason,
  // or the exemption would apply to nothing and say nothing.
  const declared = EXEMPT.filter((e) => e.file && String(e.reason || '').trim() && files.includes(path.join(OFFICE_ROOT, e.file)));
  check('every exemption names a document in the corpus and a reason',
    declared.length === EXEMPT.length,
    EXEMPT.filter((e) => !declared.includes(e)).map((e) => e.file).join(', '));

  const offenders = [];
  const exemptRows = [];
  let marked = 0;
  let citations = 0;
  let documents = 0;

  for (const file of files) {
    const rel = path.relative(OFFICE_ROOT, file);
    let text = '';
    try {
      text = fs.readFileSync(file, 'utf8');
    } catch (e) {
      offenders.push({ rel, ids: [], unreadable: true });
      continue;
    }
    const row = classify(rel, text, live);
    if (!row.ids.length) continue;
    documents++;
    citations += row.ids.length;
    if (row.status === 'clean') continue;
    if (row.status === 'record') {
      marked++;
      continue;
    }
    if (row.status === 'exempt') {
      const exempt = EXEMPT.find((e) => e.file === rel);
      exemptRows.push({ rel, reason: exempt.reason, ids: row.unresolvable });
      continue;
    }
    offenders.push({ rel, ids: row.unresolvable });
  }

  // The exemptions, printed with the ids they keep: never silent.
  for (const row of exemptRows) {
    check(`${row.rel} is exempt — ${row.reason} — keeps the ids the board cannot resolve: ${row.ids.join(', ')}`, true);
  }

  check(`${marked} documents carry the marker ${HISTORY_MARKER} and keep the ids the board cannot resolve`, true);

  if (offenders.length === 0) {
    check(`every task id the documents cite resolves on the live board (${citations} ids across ${documents} documents)`, true);
  } else {
    for (const o of offenders) {
      check('every task id the documents cite resolves on the live board', false,
        o.unreadable ? `${o.rel} could not be read` : `${o.rel} cites ${o.ids.join(', ')}`);
    }
  }

  return finish();
}

main().then(() => {}).catch((e) => {
  console.log(`  FAIL  the citation check itself failed :: ${e && e.message ? e.message : e}`);
  console.log(`\n${passed} passed, ${failed + 1} failed`);
  process.exit(1);
});

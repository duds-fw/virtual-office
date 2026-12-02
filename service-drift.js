'use strict';
/**
 * service-drift.js — does the running office serve the code in the working tree?
 *
 * The office changed its own code and kept serving the old code. The
 * deliverable-ref guard committed on 2026-11-22 was not live until the
 * service was restarted on 2026-11-27, and in between it did not stop a task
 * closing on a deliverable file that had never existed (2026-11-24). Nothing
 * reported it: the office's board said the guard was in place and the guard
 * was not running. The office's own decision D12.3 says the same about the
 * model ladder — a change that is not followed by a restart leaves the office
 * serving the old ladder while the file says otherwise.
 *
 * This module is the office's answer to that. It records the commit the
 * process booted with and compares it with the tree: the commit being served,
 * the commit the tree is on, and which files moved between them.
 *
 * "Serving code" is the top-level *.js of the office root — the modules the
 * process loads. Everything else is read per request (public/, config/) or is
 * not part of the process at all (docs/, tools/, state/, prompt/, assets/): a
 * change there is live without a restart, and calling it drift would cry wolf
 * on every documentation commit.
 */

const fs = require('fs');
const path = require('path');
// The office has one owner of its paths.
const { STATE_DIR, OFFICE_ROOT } = require('./office-paths');
// ...and one owner of the rule that git reads the tree the office names.
const { runGit } = require('./git-run');

const RECORD_FILE = path.join(STATE_DIR, 'service.json');

/** Git, in the office root. A git that cannot answer is an unknown verdict, never a crash. */
function git(args) {
  const r = runGit(OFFICE_ROOT, args, 15000);
  return r.ok ? r.out : null;
}

/** The commit the tree is on. */
function headSha() {
  const out = git(['rev-parse', 'HEAD']);
  return out && /^[0-9a-f]{7,40}$/.test(out) ? out : null;
}

/** The files that moved between a commit and HEAD. */
function changedSince(sha) {
  if (!sha) return [];
  const out = git(['diff', '--name-only', `${sha}..HEAD`]);
  if (out === null) return [];
  return out.split('\n').map((l) => l.trim()).filter(Boolean);
}

/**
 * The files that are not committed right now — the working tree against HEAD.
 *
 * `git diff HEAD` names the tracked files that changed. It does not name a
 * file the office has never committed: the new module an agent wrote and
 * wired in is untracked until it is added, and a diff cannot see a file git
 * does not know yet. Both the verdict and the restart tool's interlock read
 * this list, so an invisible file is uncommitted serving code that neither of
 * them sees — and a restart would then land on a tree whose serving code was
 * never committed, which is a tree that can fail to boot. Untracked files are
 * therefore asked for by name, and .gitignore is honoured, so the office's own
 * state, evidence and tooling directories stay out of the answer.
 *
 * The names are read NUL-terminated (`-z`), so a path is the path itself and
 * not git's quoted rendering of it.
 */
function workingTreeChanges() {
  const out = git(['diff', '--name-only', '-z', 'HEAD']);
  const tracked = out === null ? [] : out.split('\0').filter(Boolean);
  const fresh = git(['ls-files', '--others', '--exclude-standard', '-z']);
  const untracked = fresh === null ? [] : fresh.split('\0').filter(Boolean);
  return [...tracked, ...untracked];
}

/**
 * Is this file part of the code the running process loaded?
 *
 * The office root's modules are loaded into the process at boot; a change to
 * one of them needs a restart to be live. Everything else is read per request
 * (static files, prompt templates, the model policy) or never loaded.
 */
function isServingFile(file) {
  const f = String(file || '');
  if (!f) return false;
  if (f.includes('/')) return false;          // docs/, tools/, public/, state/ ...
  return f.endsWith('.js');                   // the modules of the office root
}

/** Split changed files into the ones the office is serving and the ones it is not. */
function classify(files) {
  const serving = [];
  const other = [];
  for (const f of files || []) {
    if (isServingFile(f)) serving.push(f);
    else other.push(f);
  }
  return { serving, other };
}

/**
 * The verdict, from the facts.
 *
 * clean  — the tree has not moved since the office booted.
 * moved  — the tree moved, but only in files the office reads per request or
 *          does not load: the serving code is still the tree's code.
 * stale  — serving code moved: the office is running older code than the
 *          tree, and a task closed on the office's word would be a lie.
 * unknown — there is no boot record, or git could not answer.
 */
function verdict({ serving, head, changed, working }) {
  if (!serving || !head) return { state: 'unknown', serving: serving || null, head: head || null, servingChanged: [], otherChanged: 0 };
  const all = [...(changed || []), ...(working || [])];
  const c = classify(all);
  const state = !all.length ? 'clean' : (c.serving.length ? 'stale' : 'moved');
  return { state, serving, head, servingChanged: c.serving, otherChanged: c.other.length };
}

/** The commit this process booted with, and when it booted. */
function capture() {
  return { sha: headSha(), at: new Date().toISOString(), pid: process.pid };
}

/** Write the boot record so the office can be asked what it is serving. */
function record(targetFile = RECORD_FILE) {
  const rec = capture();
  try {
    fs.mkdirSync(path.dirname(targetFile), { recursive: true });
    fs.writeFileSync(targetFile, `${JSON.stringify(rec, null, 2)}\n`);
  } catch (e) {
    console.error('[service-drift] boot record not written:', e.message);
  }
  return rec;
}

/** The boot record of the last office boot. */
function readRecord(targetFile = RECORD_FILE) {
  try {
    if (!fs.existsSync(targetFile)) return null;
    const parsed = JSON.parse(fs.readFileSync(targetFile, 'utf8'));
    return parsed && parsed.sha ? parsed : null;
  } catch (e) {
    return null;
  }
}

/** The facts of the running office: what it serves and what the tree holds. */
function status() {
  const rec = readRecord();
  const serving = rec ? rec.sha : null;
  const head = headSha();
  return verdict({
    serving,
    head,
    changed: changedSince(serving),
    working: workingTreeChanges(),
  });
}

/** One line for the tick's state block: what the office is serving, and whether that is a lie. */
function verdictLine(st = status()) {
  const short = (s) => (s ? String(s).slice(0, 7) : 'unknown');
  if (st.state === 'unknown') return `unknown (the office has not recorded a boot commit)`;
  if (st.state === 'stale') {
    return `STALE (serving ${short(st.serving)}, tree ${short(st.head)}; serving code changed: ${st.servingChanged.join(', ')})`;
  }
  if (st.state === 'moved') {
    return `moved, serving code unchanged (serving ${short(st.serving)}, tree ${short(st.head)}; ${st.otherChanged} other file(s) changed)`;
  }
  return `clean (serving ${short(st.serving)}, tree ${short(st.head)})`;
}

module.exports = {
  OFFICE_ROOT,
  RECORD_FILE,
  headSha,
  changedSince,
  workingTreeChanges,
  isServingFile,
  classify,
  verdict,
  capture,
  record,
  readRecord,
  status,
  verdictLine,
};

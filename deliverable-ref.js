'use strict';
/**
 * deliverable-ref.js — whether a deliverable's reference points at anything.
 *
 * A deliverable names what a task produced, and its `ref` says where to find
 * it. The office accepted refs naming files nobody had ever written
 * (`docs/token_watch.md`, `docs/task_5coxrc.md`), so a task could close on a
 * claim nobody could check. This module is the one place that decides what a
 * ref may be, and every route that writes or accepts a deliverable asks it.
 *
 * The rule, in three cases: no ref at all claims nothing and is allowed; a
 * commit SHA is the office's existing rule for kind `code` and is never
 * resolved as a path; anything else is a relative path under the office root
 * that must resolve to an existing regular file. Everything else is refused
 * with `unresolved_deliverable_ref`.
 *
 * A deliverable may also live in another repository — the office's own tick
 * brief lets a task whose brief names a working repository write and commit
 * there. Such a deliverable is recorded as a **qualified ref**:
 *
 *   lims:docs/13-deployment/operations-runbook.md
 *
 * The part before the colon names a repository in the office's registry
 * (config/repositories.json, path owned by office-paths.js); the part after it
 * is either a path relative to that repository's root
 *
 *   lims:docs/13-deployment/operations-runbook.md
 *
 * or a commit in that repository
 *
 *   lims:9f2c41a
 *
 * The commit form exists because the office's own rule for a deliverable of
 * kind `code` is a commit, and a task whose brief names another repository
 * commits there: without it, that task could only record a path, and the
 * board would carry no commit for its code. The repository it lives in is
 * named, which a bare SHA does not say, so the ref says which tree it lives
 * in and the same relative path can name two different files in two
 * repositories without ambiguity.
 *
 * A qualified commit is **checked**, unlike the office's own bare commit SHA:
 * the named repository must be a git repository and must hold that commit, so
 * the ref is a claim somebody can check rather than a claim nobody can. The
 * bare SHA of the office's own commits keeps its old meaning — recorded, not
 * resolved — because the board carries the history of work committed in the
 * working repositories, and resolving those would refuse legitimate delivery.
 * An unqualified ref keeps its meaning exactly as before: a path relative to
 * the office root.
 *
 * The office root comes from office-paths.js, its single owner: this module
 * never reads the environment, so every route resolves a ref against the same
 * tree the office serves.
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const { OFFICE_ROOT, REPOSITORIES_FILE } = require('./office-paths');

/** A commit SHA names a commit, not a path in the office tree. */
const SHA_RE = /^[0-9a-f]{7,40}$/i;

/** How long a git check may take before it counts as a failed check. */
const GIT_TIMEOUT_MS = 5000;

/**
 * The shape of a repository name in a qualified ref: the part before the
 * colon. A name that does not fit (it carries a slash, a dot or a space)
 * cannot be written in a ref, so a colon inside an ordinary path stays an
 * ordinary path.
 */
const REPOSITORY_KEY_RE = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;

/** The reason every refusal carries. */
const REASON = 'unresolved_deliverable_ref';

/** True when `target` is `root` or lives inside it. */
function within(root, target) {
  const rel = path.relative(root, target);
  if (rel === '') return true;
  return !path.isAbsolute(rel) && rel !== '..' && !rel.startsWith(`..${path.sep}`);
}

/** The real path of a path, or the path itself when it cannot be resolved. */
function realpath(target) {
  try {
    return fs.realpathSync(target);
  } catch (e) {
    return path.resolve(target);
  }
}

/** The refusal shape every route returns unchanged. */
function refuse(message) {
  return { ok: false, reason: REASON, errors: [message] };
}

/**
 * Read the registry of repositories.
 *
 * The registry is a flat map of repository name to the directory that
 * repository lives in. A name that cannot be written in a ref is ignored: it
 * could never be addressed. An entry that does not name an existing directory
 * is kept as a problem rather than dropped silently, so a ref naming it is
 * refused with the reason instead of "unknown repository".
 *
 * @returns {{ok: true, repositories: Object, problems: Object}|{ok: false, error: string}}
 */
function loadRepositories() {
  let raw;
  try {
    raw = fs.readFileSync(REPOSITORIES_FILE, 'utf8');
  } catch (e) {
    return { ok: false, error: `the repository registry ${REPOSITORIES_FILE} could not be read` };
  }
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (e) {
    return { ok: false, error: `the repository registry ${REPOSITORIES_FILE} is not valid JSON` };
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: `the repository registry ${REPOSITORIES_FILE} is not a map of repository names to directories` };
  }
  const repositories = {};
  const problems = {};
  for (const [name, value] of Object.entries(parsed)) {
    if (!REPOSITORY_KEY_RE.test(name)) continue;
    if (typeof value !== 'string' || !value.trim()) {
      problems[name] = 'its entry is not a directory path';
      continue;
    }
    const dir = path.resolve(value);
    if (!path.isAbsolute(value)) {
      problems[name] = 'its entry is not an absolute directory path';
      continue;
    }
    let stat;
    try {
      stat = fs.statSync(dir);
    } catch (e) {
      problems[name] = `its directory ${dir} does not exist`;
      continue;
    }
    if (!stat.isDirectory()) {
      problems[name] = `its entry ${dir} is not a directory`;
      continue;
    }
    repositories[name] = dir;
  }
  return { ok: true, repositories, problems };
}

/**
 * Resolve a path relative to a root, and say whether it names a file.
 *
 * @param {string} root the tree the path is relative to
 * @param {string} relPath the path, relative to that root
 * @param {string} where how the root is named in a refusal message
 * @param {string} display how the reference is named in a refusal message
 */
function resolveInRoot(root, relPath, where, display) {
  const target = path.resolve(root, relPath);
  if (!within(root, target)) {
    return refuse(`the deliverable ref "${display}" resolves outside ${where}`);
  }
  let stat;
  try {
    stat = fs.statSync(target);
  } catch (e) {
    return refuse(`the deliverable ref "${display}" names no file in ${where}`);
  }
  if (stat.isDirectory()) {
    return refuse(`the deliverable ref "${display}" names a directory, not a deliverable file`);
  }
  if (!stat.isFile()) {
    return refuse(`the deliverable ref "${display}" is not a regular file`);
  }
  // A symlink resolves to the file it points at, so that file is the one that
  // has to live inside the root.
  try {
    const realRoot = fs.realpathSync(root);
    if (!within(realRoot, fs.realpathSync(target))) {
      return refuse(`the deliverable ref "${display}" resolves outside ${where}`);
    }
  } catch (e) {
    return refuse(`the deliverable ref "${display}" could not be resolved in ${where}`);
  }
  return { ok: true };
}

/**
 * Run git in a repository and say what happened.
 *
 * The environment a git check runs in is cleaned first: git reads the
 * repository, the work tree and the objects from `GIT_DIR`, `GIT_WORK_TREE`,
 * `GIT_OBJECT_DIRECTORY` and the rest when the environment names them, and a
 * check that ran with those set would read the repository the environment
 * points at instead of the one the ref names — which would make the whole
 * check void. So every `GIT_` variable is dropped, and `-C <root>` is the only
 * thing that decides which repository is read.
 *
 * `why` is null when git ran and refused: that is a different thing from git
 * not answering at all, and the two are reported differently.
 *
 * @param {string} root the repository to run in
 * @param {string[]} args the git arguments
 * @returns {{ok: true, out: string}|{ok: false, why: string|null}}
 */
function git(root, args) {
  const env = {};
  for (const [key, value] of Object.entries(process.env)) {
    if (key.startsWith('GIT_')) continue;
    env[key] = value;
  }
  try {
    const out = execFileSync('git', ['-C', root, ...args], {
      encoding: 'utf8',
      timeout: GIT_TIMEOUT_MS,
      stdio: ['ignore', 'pipe', 'pipe'],
      env,
    });
    return { ok: true, out: out.trim() };
  } catch (e) {
    if (e.code === 'ENOENT') return { ok: false, why: 'git could not be run on this host' };
    if (e.killed || e.signal) return { ok: false, why: `git did not answer within ${GIT_TIMEOUT_MS}ms` };
    return { ok: false, why: null };
  }
}

/**
 * Check that a commit really lives in the repository a qualified ref names.
 *
 * The ref says the commit is in that repository. A commit is not a path, so it
 * is not resolved as one: it is checked against the repository's own history
 * instead, which is what makes the qualified form a claim somebody can check.
 * The repository must be a git repository, and it must hold that commit.
 *
 * @param {string} root the directory the registry names for this repository
 * @param {string} key the repository name, as the ref writes it
 * @param {string} sha the commit the ref names
 * @param {string} display how the reference is named in a refusal message
 */
function resolveCommit(root, key, sha, display) {
  const top = git(root, ['rev-parse', '--show-toplevel']);
  if (!top.ok) {
    return refuse(top.why
      ? `the deliverable ref "${display}" names commit "${sha}" in the repository "${key}", and that commit could not be checked: ${top.why}`
      : `the deliverable ref "${display}" names commit "${sha}" in the repository "${key}", but "${key}" is not a git repository`);
  }
  if (realpath(top.out) !== realpath(root)) {
    return refuse(`the deliverable ref "${display}" names commit "${sha}" in the repository "${key}", but "${key}" is registered as ${root}, which is not the root of that git repository`);
  }
  const held = git(root, ['cat-file', '-e', `${sha}^{commit}`]);
  if (!held.ok) {
    return refuse(held.why
      ? `the deliverable ref "${display}" names commit "${sha}" in the repository "${key}", and that commit could not be checked: ${held.why}`
      : `the deliverable ref "${display}" names commit "${sha}", but the repository "${key}" holds no such commit`);
  }
  return { ok: true };
}

/**
 * Resolve a qualified ref: a repository name, a colon, and either a path in
 * that repository or a commit in it.
 */
function resolveQualified(key, rest, value) {
  const registry = loadRepositories();
  if (!registry.ok) {
    return refuse(`the deliverable ref "${value}" could not be resolved: ${registry.error}`);
  }
  const root = registry.repositories[key];
  if (!root) {
    const problem = registry.problems[key];
    if (problem) {
      return refuse(`the deliverable ref "${value}" names the repository "${key}", which is not available: ${problem}`);
    }
    const known = Object.keys(registry.repositories).sort();
    return refuse(`the deliverable ref "${value}" names an unknown repository "${key}"${known.length ? ` (known: ${known.join(', ')})` : ' (no repository is registered)'}`);
  }
  // A commit in that repository. A commit is not a path, so it is not resolved
  // as one: it is checked against the repository's own history, so that the
  // ref names a commit somebody can open.
  if (SHA_RE.test(rest)) {
    return resolveCommit(root, key, rest, value);
  }
  if (!rest) {
    return refuse(`the deliverable ref "${value}" names no file in the repository "${key}"`);
  }
  if (path.isAbsolute(rest)) {
    return refuse(`the deliverable ref "${value}" names an absolute path, and a deliverable in the repository "${key}" is named by a path relative to that repository`);
  }
  return resolveInRoot(root, rest, `the repository "${key}"`, value);
}

/**
 * Resolve one deliverable reference against the office root, or against the
 * repository a qualified ref names.
 *
 * @param {string} ref the reference as the deliverable carries it
 * @returns {{ok: true}|{ok: false, reason: string, errors: string[]}}
 */
function resolveRef(ref) {
  const value = typeof ref === 'string' ? ref.trim() : '';
  // A missing reference claims nothing, so there is nothing to check.
  if (!value) return { ok: true };
  // A commit SHA is the office's code rule, and a commit is not a path.
  if (SHA_RE.test(value)) return { ok: true };
  // A path outside the office root is not this office's deliverable.
  if (path.isAbsolute(value)) {
    return refuse(`the deliverable ref "${value}" is an absolute path, and a deliverable is named by a path relative to the office root`);
  }
  // A qualified ref names the tree it lives in: "<repository>:<path>" or
  // "<repository>:<commit>".
  const colon = value.indexOf(':');
  if (colon > 0) {
    const key = value.slice(0, colon);
    if (REPOSITORY_KEY_RE.test(key)) {
      return resolveQualified(key, value.slice(colon + 1), value);
    }
  }
  return resolveInRoot(OFFICE_ROOT, value, 'the office root', value);
}

module.exports = {
  resolveRef,
  loadRepositories,
  REASON,
  SHA_RE,
  REPOSITORY_KEY_RE,
};

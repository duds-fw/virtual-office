'use strict';
/**
 * test-state.js — the state directory a harness is allowed to destroy.
 *
 * A harness starts by emptying the state directory it will work in, so that
 * the run begins from nothing. That step is the dangerous one: the directory
 * it empties is named by an environment variable, and the office's service
 * sets that variable to the office's own live state.
 *
 * It happened twice. The tick runs the harnesses in the service's
 * environment, so `AGENCY_STATE_DIR` arrived as the live state directory —
 * the board, the journal, the books and the credential store — and the first
 * `rmSync` of the run took the office's working memory with it.
 *
 * So the harness no longer takes the directory it destroys from the
 * environment. It asks this file, and this file decides:
 *
 *   - a harness may only destroy scratch space, and scratch space is the
 *     system temporary directory;
 *   - a harness may never destroy the office's live state, wherever it
 *     lives — the site profile's state directory, the checkout's own
 *     `state/`, or the directory the service named in `AGENCY_STATE_DIR`;
 *   - the environment never chooses the directory a harness destroys. The
 *     harness's own default does, and the environment's directory is the
 *     office's live state and is protected from every harness;
 *   - when the environment names something unsafe, the harness falls back to
 *     its own scratch directory and says so, rather than failing the run.
 *
 * Two facts make that rule workable, and both are captured here, once:
 *
 *   - the directory the service named is captured when this file loads,
 *     before any harness has replaced the variable. That directory is the
 *     office's live state even when it lives under `/tmp`, which is where a
 *     deployment that keeps its book in scratch space puts it;
 *   - a directory this process declared through `useStateDir()` is the
 *     harness's own, and is the only thing that may override the harness's
 *     default.
 *
 * The guard lives here, next to the harnesses, because the harness is what
 * does the destroying. The service's environment is a fact the harness must
 * survive, not a promise it may rely on.
 *
 * The owner's credential has the same shape of problem, and the same answer.
 * A harness that *starts* an office must never write over the office's live
 * owner secret, so its own secret is written to scratch. A harness that
 * *talks to* the running office needs the credential the running office
 * holds, so it must read the office's own file. `prepareState` offers that
 * choice as `options.keepLiveOwnerSecret`, and it is the only place in the
 * office allowed to touch AGENCY_OWNER_SECRET_FILE, so the choice lives here
 * rather than in each harness.
 *
 * It deliberately does not require `site-paths.js`: that module resolves the
 * state directory once, at load time, and caches it. A harness that loaded it
 * before overriding `AGENCY_STATE_DIR` would hand the office's live state
 * path to every module it then required.
 */

const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const PROFILE_FILE = path.join(ROOT, 'site.json');

/**
 * The state directory the office's service named when this file loaded.
 *
 * This is captured here, once, before any harness has touched the
 * environment. A harness that runs inside the service's environment inherits
 * `AGENCY_STATE_DIR`, and that inherited value is the office's live book.
 *
 * It is live wherever it lives. The office may keep its book under `/tmp` —
 * a deployment that points `AGENCY_STATE_DIR` at scratch space does exactly
 * that — so a scratch path is no reason to treat it as disposable.
 */
const SERVICE_STATE_DIR = process.env.AGENCY_STATE_DIR
  ? path.resolve(process.env.AGENCY_STATE_DIR)
  : null;

/**
 * The directories this process owns, so that they are not the office's live
 * state: the ones a harness claimed through `useStateDir()`, and the ones
 * `prepareState()` handed out.
 *
 * A directory this process owns is the harness's own scratch space, and the
 * office's book is elsewhere — that is what withdraws it from the inherited
 * environment's authority.
 */
const claimedDirs = new Set();

/**
 * The file that marks a state directory as a harness's own scratch book.
 *
 * A harness starts an office of its own, and that office is this checkout's
 * `server.js` — the same program the live service runs, in the same working
 * directory. The only thing that tells the two apart is the book they keep:
 * the live service keeps the office's book, a harness's instance keeps a
 * scratch one.
 *
 * So the marker lives with the book and not in the environment: an instance a
 * harness started is recognised by the directory it points at, even when the
 * harness that started it is gone.
 */
const HARNESS_MARKER = '.harness-scratch';

/** Mark a directory as this harness's scratch book. */
function markHarnessDir(dir) {
  try {
    fs.writeFileSync(path.join(dir, HARNESS_MARKER), 'harness scratch state\n', { mode: 0o600 });
  } catch (e) {
    // A directory that cannot be marked is still the harness's own.
  }
}

/** Is this directory a harness's scratch book rather than a live one? */
function isHarnessDir(dir) {
  try {
    return fs.existsSync(path.join(dir, HARNESS_MARKER));
  } catch (e) {
    return false;
  }
}

/**
 * The directories a harness claimed explicitly, through `useStateDir()`.
 *
 * A claim is the harness saying "this is the directory I mean", and it is the
 * only thing that may override the harness's own default.
 *
 * A directory `prepareState()` handed out is not a claim of that kind. It is
 * that one call's directory: the harness asked for a state directory to be
 * prepared, and it may ask for a second one. Treating the first prepared
 * directory as a claim made the second preparation empty the first one, so two
 * harnesses that each prepared a state shared one book — and the second
 * office read the first office's counters.
 */
const explicitClaims = new Set();

/**
 * The state directories of the office services running on this host.
 *
 * The office's live book is wherever the service that is running keeps it,
 * and the service says so in its own environment. This reads that answer
 * from the running process, which is the only answer that cannot be stale:
 * a directory the service has stopped using is not live, and a directory it
 * has started using is live even when the harness's own environment does not
 * mention it.
 *
 * `/proc` is Linux. Where it is not there, this returns nothing and the
 * checkout's own `state/` remains protected.
 */
function runningOfficeStateDirs() {
  const dirs = [];
  let entries;
  try {
    entries = fs.readdirSync('/proc');
  } catch (e) {
    return dirs;
  }
  for (const entry of entries) {
    if (!/^\d+$/.test(entry)) continue;
    const procDir = path.join('/proc', entry);
    let cmdline;
    try {
      cmdline = fs.readFileSync(path.join(procDir, 'cmdline'), 'utf8');
    } catch (e) {
      continue;
    }
    const args = cmdline.split('\0').filter(Boolean);
    const script = args.find((a) => a.endsWith('server.js'));
    if (!script) continue;
    // Only this checkout's own office counts: another deployment on the same
    // host keeps its own book, and its directory is not ours to protect.
    let cwd;
    try {
      cwd = fs.readlinkSync(path.join(procDir, 'cwd'));
    } catch (e) {
      continue;
    }
    const scriptDir = path.dirname(path.resolve(cwd, script));
    if (scriptDir !== ROOT) continue;
    let environ;
    try {
      environ = fs.readFileSync(path.join(procDir, 'environ'), 'utf8');
    } catch (e) {
      continue;
    }
    const named = environ.split('\0').find((v) => v.startsWith('AGENCY_STATE_DIR='));
    const dir = named ? path.resolve(named.slice('AGENCY_STATE_DIR='.length)) : path.join(ROOT, 'state');
    // An office a harness started keeps its own scratch book, and a scratch
    // book is not the office's live state. A harness killed before its
    // cleanup leaves its instance running, and without this the next run
    // finds that dead harness's scratch directory in the live list and
    // refuses to use it — the harness fails against a book nobody is keeping.
    if (isHarnessDir(dir)) continue;
    dirs.push(dir);
  }
  return dirs;
}

/**
 * The roots under which scratch state may live.
 *
 * `os.tmpdir()` follows `TMPDIR`; the harness defaults are written as
 * `/tmp/...`, so both are accepted. A harness's own default must never be
 * refused, and this keeps that true whatever the environment says.
 */
function scratchRoots() {
  const roots = new Set([path.resolve(os.tmpdir()), path.resolve('/tmp')]);
  return [...roots];
}

/** True when `dir` is `parent` or lives inside it. */
function within(dir, parent) {
  const rel = path.relative(parent, dir);
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
}

/** True when `dir` is inside a scratch root (the root itself does not count). */
function isScratch(dir) {
  return scratchRoots().some((root) => within(dir, root) && dir !== root);
}

/**
 * The office's live state directories. A harness may not destroy any of them.
 *
 * The site profile names the directory a deployment keeps its book in, and a
 * checkout without a profile keeps it in `state/`. The service may also point
 * a deployment somewhere else entirely, and that directory is live wherever
 * it lives: a deployment that keeps its book in scratch space keeps it under
 * `/tmp`, and scratch space is not a reason to treat it as disposable.
 *
 * The directory the service named is captured when this file loads, before
 * any harness has replaced the environment, and it stays in this list for
 * the life of the process. A directory a harness claimed for itself through
 * `useStateDir()` is not the service's, so it is not in this list — unless it
 * is the service's directory as well, which `useStateDir()` refuses.
 */
function liveStateDirs(env) {
  const dirs = [path.join(ROOT, 'state')];
  try {
    const profile = JSON.parse(fs.readFileSync(PROFILE_FILE, 'utf8'));
    if (profile && typeof profile.stateDir === 'string' && profile.stateDir) {
      dirs.push(path.resolve(profile.stateDir));
    }
  } catch (e) {
    // No profile: the checkout's own state/ is the live state.
  }
  if (SERVICE_STATE_DIR) dirs.push(SERVICE_STATE_DIR);
  // The office may be running from somewhere this process's environment does
  // not name — a service started before the harness, or by another user.
  // The running process is the authority on where its book is.
  for (const dir of runningOfficeStateDirs()) {
    // A directory this harness claimed is the harness's own.
    if (!claimedDirs.has(path.resolve(dir))) dirs.push(dir);
  }
  const named = (env || process.env).AGENCY_STATE_DIR;
  if (named) {
    const resolved = path.resolve(named);
    // A claimed directory is the harness's own. The service's directory is
    // live either way.
    if (!claimedDirs.has(resolved) || resolved === SERVICE_STATE_DIR) {
      dirs.push(resolved);
    }
  }
  return [...new Set(dirs.map((d) => path.resolve(d)))];
}

/** True when `dir` and `live` are the same directory, or one holds the other. */
function conflicts(dir, live) {
  return within(dir, live) || within(live, dir);
}

/**
 * The directory this site actually keeps its state in.
 *
 * The site profile names it, the environment may point it elsewhere, and a
 * checkout without a profile keeps it in `state/`. This is the order
 * `site-paths.js` resolves it in, so the answer here is the answer the office
 * itself gives.
 *
 * A directory the harness claimed for itself is not the office's book: the
 * harness is looking at its own scratch state, and the office's book is
 * where the service keeps it.
 */
function effectiveStateDir(env = process.env) {
  const named = (env || {}).AGENCY_STATE_DIR;
  if (named && !claimedDirs.has(path.resolve(named))) return path.resolve(named);
  if (SERVICE_STATE_DIR) return SERVICE_STATE_DIR;
  try {
    const profile = JSON.parse(fs.readFileSync(PROFILE_FILE, 'utf8'));
    if (profile && typeof profile.stateDir === 'string' && profile.stateDir) {
      return path.resolve(profile.stateDir);
    }
  } catch (e) {
    // No profile: the checkout's own state/ is the live state.
  }
  return path.join(ROOT, 'state');
}

/**
 * The state directory this harness may destroy.
 *
 * Throws when the directory is not scratch space, or when it is the office's
 * live state. `liveDirs` is a parameter so the rule can be exercised against
 * a stand-in directory instead of the office's real one.
 */
function resolveStateDir(requested, liveDirs) {
  const live = (liveDirs || liveStateDirs()).map((d) => path.resolve(d));
  const dir = path.resolve(requested);
  for (const d of live) {
    if (conflicts(dir, d)) {
      throw new Error(`${dir} is the office's live state (${d}) — a harness may not destroy it`);
    }
  }
  if (!isScratch(dir)) {
    throw new Error(
      `${dir} is not scratch space (${scratchRoots().join(', ')}) — a harness may only destroy scratch state`
    );
  }
  return dir;
}

/**
 * What office-paths.js answers for the owner secret with the environment as
 * it is right now.
 *
 * The answer is read from a throwaway load of the module and the module
 * cache is put back as it was, so asking does not change what the office's
 * modules resolve when the harness requires them after the state directory
 * has moved.
 */
function ownerSecretFileNow() {
  const modulePath = require.resolve(path.join(__dirname, '..', 'office-paths'));
  const cached = require.cache[modulePath];
  delete require.cache[modulePath];
  try {
    return require(modulePath).OWNER_SECRET_FILE;
  } finally {
    if (cached) require.cache[modulePath] = cached;
    else delete require.cache[modulePath];
  }
}

/**
 * Prepare the harness's state directory and point the office's modules at it.
 *
 * The directory that gets emptied is the harness's own: the one it claimed
 * through `useStateDir()`, or the default it passed in. The environment never
 * chooses. `AGENCY_STATE_DIR` in the environment is the office's live book,
 * and a harness that inherits it must not empty it — that is the defect this
 * file exists to prevent.
 *
 * When the harness's own directory is not one it may empty — because it is
 * the office's live state, or because it is not scratch space — a private
 * scratch directory is created instead, and the substitution is reported.
 * Either way the directory that gets emptied is one a harness may empty, and
 * the run continues.
 *
 * Must run before any office module is required: the office's modules
 * resolve the state directory once, when they load.
 *
 * `options.keepLiveOwnerSecret` decides where the owner's credential is
 * read from, and it exists because two harnesses need opposite things:
 *
 *   - a harness that starts an office must never write over the office's
 *     live owner secret file, so the owner secret is pointed at scratch
 *     (the default);
 *   - a harness that talks to the running office must use the credential
 *     the running office holds, so AGENCY_OWNER_SECRET_FILE is left exactly
 *     as the environment has it — and when the environment has none, the
 *     office's own file is named here. It has to be named: the state
 *     directory is about to move, and office-paths.js answers the owner
 *     secret of an instance that keeps its book elsewhere from that book,
 *     not from the office's home.
 *
 * Nothing else changes either way: the state directory is still emptied and
 * recreated in scratch, and AGENCY_CREDENTIALS_FILE still points at scratch.
 */
function prepareState(defaultDir, liveDirs, options = {}) {
  const live = liveDirs || liveStateDirs();
  // Asked before the state directory moves, and asked without letting the
  // answer stay in the module cache: the office's modules must resolve the
  // moved paths when they load.
  const officeOwnerSecret = options.keepLiveOwnerSecret && !process.env.AGENCY_OWNER_SECRET_FILE
    ? ownerSecretFileNow()
    : null;
  // The harness's own directory is the only candidate: what it claimed
  // through `useStateDir()`, or what it passed in. The environment's
  // directory is never a candidate — that one is the office's live book, and
  // a harness that inherits it must not empty it. A directory an earlier
  // `prepareState()` handed out is not a candidate either: it was that one
  // call's directory, and this call named its own.
  const candidates = [];
  const claims = [...explicitClaims];
  if (claims.length) candidates.push(claims[claims.length - 1]);
  if (defaultDir) candidates.push(defaultDir);

  let dir = null;
  let firstError = null;
  for (const candidate of candidates) {
    try {
      dir = resolveStateDir(candidate, live);
      break;
    } catch (e) {
      if (!firstError) firstError = e;
      console.warn(`[test-state] ${e.message}`);
    }
  }
  if (!dir) {
    // Nothing the harness named may be emptied. Scratch space of its own
    // making always can be, and a run that continues is better than a run
    // that dies with the office's book still on disk.
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agency-harness-'));
    console.warn(`[test-state] ${firstError && firstError.message}; using ${dir} instead`);
  }
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  // The book is this harness's own, and the marker says so to every other
  // process on this host that looks for the office's live state.
  markHarnessDir(dir);
  // The office's modules read this at load time, so the harness and the
  // modules it exercises read the same book.
  process.env.AGENCY_STATE_DIR = dir;
  // The harness owns this directory now, so it is not the office's live
  // state for the rest of the process.
  claimedDirs.add(dir);
  // The credential store belongs to the state it guards. A harness that
  // starts an office must not let it write the office's real store.
  process.env.AGENCY_CREDENTIALS_FILE = path.join(dir, 'credentials.json');
  // The owner secret belongs to the same store. A harness that starts an
  // office on a first start writes a new owner secret there; pointing it at
  // scratch keeps that write out of the office's live secret file. A harness
  // that talks to the running office asks instead to keep the live secret
  // file, because the credential it needs is the one the office holds.
  if (!options.keepLiveOwnerSecret) {
    process.env.AGENCY_OWNER_SECRET_FILE = path.join(dir, 'owner.secret');
  } else if (officeOwnerSecret) {
    process.env.AGENCY_OWNER_SECRET_FILE = officeOwnerSecret;
  }
  return dir;
}

/**
 * A state directory and an environment for a tool that starts its own office.
 *
 * `prepareState` is for a harness that runs inside this process. A tool that
 * *spawns* an office needs the same decision without touching its own
 * environment: the office it starts must not share the live state directory,
 * and it must carry its own credentials so it can never rewrite the live
 * credential store or rotate the live owner secret.
 *
 * The live book is copied in, so the office the tool starts shows the same
 * board the live office shows, and the copy is what that office reads and
 * writes from then on. The credential store is not copied: the office makes
 * its own, and its own owner secret is the credential the caller then uses.
 *
 * The copy is optional. With `copyLiveState: false` the scratch directory is
 * created empty — mode 0700, nothing copied out of the live state directory —
 * and the office that starts there proves what it does alone: no inherited
 * board and no inherited journal to hide behind. Without the option, or with
 * it true, the copy happens as described above.
 */
function isolatedStateEnv(defaultDir, env = process.env, options = {}) {
  const live = liveStateDirs(env);
  let dir = null;
  let firstError = null;
  try {
    dir = resolveStateDir(defaultDir, live);
  } catch (e) {
    firstError = e;
  }
  if (!dir) {
    // The directory the caller named is not this harness's to empty: it is
    // the office's live book, or a stale instance still holding it. Scratch
    // space of the harness's own making always can be, and a run that
    // continues is better than a run that dies over a path.
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agency-harness-'));
    console.warn(`[test-state] ${firstError && firstError.message}; using ${dir} instead`);
  }
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  markHarnessDir(dir);
  const source = effectiveStateDir(env);
  if (options.copyLiveState !== false && source && fs.existsSync(source)) {
    for (const name of fs.readdirSync(source)) {
      // The credential store and the owner secret are deliberately left out:
      // the office that starts here makes its own, so it can never write the
      // live ones.
      if (name === 'credentials.json' || name === 'owner.secret') continue;
      fs.cpSync(path.join(source, name), path.join(dir, name), { recursive: true, force: true });
    }
  }
  return {
    dir,
    env: {
      ...env,
      AGENCY_STATE_DIR: dir,
      AGENCY_CREDENTIALS_FILE: path.join(dir, 'credentials.json'),
      AGENCY_OWNER_SECRET_FILE: path.join(dir, 'owner.secret'),
    },
  };
}

/**
 * Point the office's modules at a state directory of this harness's choosing.
 *
 * `prepareState` honours `AGENCY_STATE_DIR` when the environment names one,
 * because the service sets it to the office's own state. A harness that runs
 * inside the service's environment therefore has to say which directory it
 * means *before* it calls `prepareState`, or it prepares the office's state
 * instead of its own. That decision belongs here, where the environment
 * variable is already owned: no other module needs to read it.
 *
 * Must run before any office module loads — the modules resolve the state
 * directory once, when they load.
 */
function useStateDir(dir) {
  const resolved = path.resolve(dir);
  if (SERVICE_STATE_DIR && resolved === SERVICE_STATE_DIR) {
    throw new Error(
      `${resolved} is the office's live state — a harness may not claim it`
    );
  }
  claimedDirs.add(resolved);
  explicitClaims.add(resolved);
  // Only scratch space is marked as a harness book. The office's live state
  // may live under a scratch path — a deployment that points its state
  // directory at /tmp does exactly that — and marking it would tell every
  // other process on this host that the office's book is disposable.
  if (isScratch(resolved)) markHarnessDir(resolved);
  process.env.AGENCY_STATE_DIR = resolved;
  return process.env.AGENCY_STATE_DIR;
}

/**
 * Point the office's modules at a repository registry of this harness's choosing.
 *
 * The registry names the repositories a deliverable may live in, so it decides
 * what a deliverable may claim. A harness that exercises qualified refs must
 * not use the office's live registry: that one names real trees on this host,
 * and the harness's own assertions must not depend on what they contain. The
 * harness's registry therefore has to live in scratch space, and this function
 * refuses any other path.
 *
 * Must run before any office module loads — the modules resolve the registry
 * once, when they load.
 */
function useRepositoriesFile(file) {
  const resolved = path.resolve(file);
  if (!isScratch(resolved)) {
    throw new Error(
      `${resolved} is not scratch space (${scratchRoots().join(', ')}) — a harness may only name a scratch registry`
    );
  }
  process.env.AGENCY_REPOSITORIES_FILE = resolved;
  return resolved;
}

module.exports = {
  prepareState,
  useStateDir,
  useRepositoriesFile,
  resolveStateDir,
  liveStateDirs,
  isScratch,
  conflicts,
  effectiveStateDir,
  isolatedStateEnv,
};

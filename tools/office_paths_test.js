'use strict';
/**
 * office_paths_test.js — the office has one owner of its paths, and this is
 * the proof.
 *
 * The defect this guards: tools/agency_credentials.js resolved the credential
 * store as `<office root>/state/credentials.json` and ignored
 * AGENCY_STATE_DIR, while server.js resolved it as
 * `<state dir>/credentials.json`. A shell that set only AGENCY_STATE_DIR
 * therefore provisioned a credential into a file the running office never
 * read — the office answered 401 ("credential does not match") for a store
 * that had been written correctly.
 *
 * What is checked here:
 *   1. the default environment resolves <office root>/state/credentials.json
 *   2. AGENCY_STATE_DIR alone moves the store (the broken case)
 *   3. AGENCY_CREDENTIALS_FILE names the store outright
 *   4. the CLI writes to — and prints — the same store the office reads
 *   5. no office module other than office-paths.js turns those environment
 *      variables into a path
 *   6. the repository registry follows the office's own tree, not the
 *      deliverables tree of an instance, and AGENCY_REPOSITORIES_FILE names
 *      it outright
 *   7. the guard covers the office-root variable as well, and the model router
 *      takes the root from the owner while still reading the owner's policy
 *      in the root it is given
 *   8. the state directory has one owner: no module composes it by hand
 *   9. an instance given its own state directory reads its own channel
 *      credential, its own queue and its own autopilot session file
 *  *  10. the credential rule is enforced on the write path and on every read:
 *      the writer applies the mode instead of asking for it, writes through
 *      a name only it knows, leaves no plaintext behind when it fails, and
 *      the CLI refuses to read a store the office would refuse
 *  11. the owner secret follows the instance: the office keeps it in the home
 *      of the user it runs as, an instance with a state directory of its own
 *      keeps it beside its own book and never resolves the office's file
 *
 * office-paths.js reads the environment once, when it loads, so every
 * environment case is evaluated in a child process. Nothing here touches the
 * live office state: the scratch paths are under /tmp.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const OFFICE_ROOT = path.join(__dirname, '..');
const OFFICE_PATHS = path.join(OFFICE_ROOT, 'office-paths.js');
const CLI = path.join(__dirname, 'agency_credentials.js');
const SCRATCH = fs.mkdtempSync(path.join('/tmp', 'office-paths-test-'));

let pass = 0;
let fail = 0;
function check(label, cond, detail) {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`); }
}

/** The office's environment without any office path override. */
function baseEnv(overrides) {
  const env = { ...process.env };
  delete env.AGENCY_STATE_DIR;
  delete env.AGENCY_CREDENTIALS_FILE;
  delete env.AGENCY_OWNER_SECRET_FILE;
  delete env.AGENCY_ROOT;
  delete env.AGENCY_REPOSITORIES_FILE;
  delete env.OFFICE_MODEL_PREFERENCE;
  return { ...env, ...(overrides || {}) };
}

/** Ask office-paths.js for a path, in a child process with a given env. */
function resolveInChild(env, name) {
  const script = `const p = require(${JSON.stringify(OFFICE_PATHS)}); console.log(p.${name});`;
  const out = execFileSync(process.execPath, ['-e', script], { env, encoding: 'utf8' });
  return out.trim();
}

/** Comments do not read the environment; the code does. */
function stripComments(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .split('\n')
    .map((line) => (/^\s*(\/\/|\*)/.test(line) ? '' : line))
    .join('\n');
}

console.log('--- the resolution rule ---');
{
  const defaultStore = path.join(OFFICE_ROOT, 'state', 'credentials.json');

  const store = resolveInChild(baseEnv(), 'CREDENTIALS_FILE');
  check('the default environment resolves <office root>/state/credentials.json',
    store === defaultStore, store);

  const stateDir = resolveInChild(baseEnv(), 'STATE_DIR');
  check('the default state directory is <office root>/state',
    stateDir === path.join(OFFICE_ROOT, 'state'), stateDir);

  const officeRoot = resolveInChild(baseEnv(), 'OFFICE_ROOT');
  check('the default office root is the office itself',
    officeRoot === OFFICE_ROOT, officeRoot);

  // The broken case: only AGENCY_STATE_DIR is set.
  const moved = resolveInChild(baseEnv({ AGENCY_STATE_DIR: SCRATCH }), 'CREDENTIALS_FILE');
  check('AGENCY_STATE_DIR alone moves the credential store',
    moved === path.join(SCRATCH, 'credentials.json'), moved);

  const movedState = resolveInChild(baseEnv({ AGENCY_STATE_DIR: SCRATCH }), 'STATE_DIR');
  check('AGENCY_STATE_DIR alone moves the state directory',
    movedState === SCRATCH, movedState);

  // The store may also be named outright.
  const named = path.join(SCRATCH, 'named-credentials.json');
  const explicit = resolveInChild(baseEnv({ AGENCY_CREDENTIALS_FILE: named }), 'CREDENTIALS_FILE');
  check('AGENCY_CREDENTIALS_FILE names the credential store',
    explicit === named, explicit);

  const both = resolveInChild(
    baseEnv({ AGENCY_STATE_DIR: SCRATCH, AGENCY_CREDENTIALS_FILE: named }), 'CREDENTIALS_FILE');
  check('an explicit store wins over the state directory',
    both === named, both);

  // The repository registry sits with the office's own configuration, not with
  // the deliverables of an instance: a scratch instance must not inherit the
  // live registry, and the office must not lose it.
  const registry = resolveInChild(baseEnv(), 'REPOSITORIES_FILE');
  check('the default repository registry is <office root>/config/repositories.json',
    registry === path.join(OFFICE_ROOT, 'config', 'repositories.json'), registry);

  const scratchRoot = path.join(SCRATCH, 'instance');
  const registryElsewhere = resolveInChild(baseEnv({ AGENCY_ROOT: scratchRoot }), 'REPOSITORIES_FILE');
  check('the registry follows the office tree, not the instance deliverables tree',
    registryElsewhere === path.join(OFFICE_ROOT, 'config', 'repositories.json'), registryElsewhere);

  const namedRegistry = path.join(SCRATCH, 'named-repositories.json');
  const explicitRegistry = resolveInChild(
    baseEnv({ AGENCY_REPOSITORIES_FILE: namedRegistry }), 'REPOSITORIES_FILE');
  check('AGENCY_REPOSITORIES_FILE names the registry outright',
    explicitRegistry === namedRegistry, explicitRegistry);

  // The owner's plaintext credential. The office keeps it in the home of the
  // user it runs as; an instance that keeps its book somewhere else makes its
  // own credential on a first start, so its copy belongs beside its own book.
  // It used to write the office's file, which locked the owner out of the
  // running office on 2026-12-07.
  const homeSecret = path.join(os.homedir(), '.config', 'virtual-office', 'owner.secret');
  const officeSecret = resolveInChild(baseEnv(), 'OWNER_SECRET_FILE');
  check('the office keeps its owner secret in the home of the user it runs as',
    officeSecret === homeSecret, officeSecret);

  const scratchSecret = resolveInChild(baseEnv({ AGENCY_STATE_DIR: SCRATCH }), 'OWNER_SECRET_FILE');
  check('an instance with a state directory of its own keeps its own owner secret',
    scratchSecret === path.join(SCRATCH, 'owner.secret'), scratchSecret);
  check('a scratch instance never resolves the office\'s owner secret file',
    scratchSecret !== homeSecret, scratchSecret);

  const namedSecret = path.join(SCRATCH, 'named-owner.secret');
  const explicitSecret = resolveInChild(
    baseEnv({ AGENCY_STATE_DIR: SCRATCH, AGENCY_OWNER_SECRET_FILE: namedSecret }), 'OWNER_SECRET_FILE');
  check('AGENCY_OWNER_SECRET_FILE names the owner secret outright, instance or not',
    explicitSecret === namedSecret, explicitSecret);
}

console.log('--- the CLI writes to, and prints, the resolved store ---');
{
  const cliScratch = path.join(SCRATCH, 'cli');
  fs.mkdirSync(cliScratch, { recursive: true, mode: 0o700 });
  const env = baseEnv({
    AGENCY_STATE_DIR: cliScratch,
    AGENCY_OWNER_SECRET_FILE: path.join(cliScratch, 'owner.secret'),
  });

  let out = '';
  let ok = true;
  try {
    out = execFileSync(process.execPath, [CLI, 'provision', 'owner'], { env, encoding: 'utf8' });
  } catch (e) {
    ok = false;
    out = String((e && e.stdout) || '') + String((e && e.stderr) || '');
  }
  const expected = path.join(cliScratch, 'credentials.json');

  check('the CLI provisions a credential', ok, out.trim().split('\n').slice(0, 3).join(' | '));
  check('the CLI writes the store where the office reads it',
    fs.existsSync(expected), expected);
  check('the CLI prints the resolved store path on its own line',
    out.split('\n').includes(`  store: ${expected}`),
    out.split('\n').filter((l) => l.includes('store')).join(' | '));
  check('the printed store line is a path and nothing else',
    out.split('\n').filter((l) => l.trim().startsWith('store:'))
      .every((l) => /^ {2}store: \S+$/.test(l)),
    out.split('\n').filter((l) => l.includes('store')).join(' | '));
  check('the CLI prints no digest',
    !/digest/i.test(out), out.split('\n').filter((l) => /digest/i.test(l)).join(' | '));
  check('the owner secret stays in the scratch directory',
    fs.existsSync(path.join(cliScratch, 'owner.secret')));

  let listOut = '';
  try {
    listOut = execFileSync(process.execPath, [CLI, 'list'], { env, encoding: 'utf8' });
  } catch (e) {
    listOut = String((e && e.stdout) || '') + String((e && e.stderr) || '');
  }
  check('list keeps its own output and prints no store line',
    listOut.includes('id') && !/^\s*store:/m.test(listOut), listOut.trim().split('\n').join(' | '));
}

console.log('--- one owner of the office paths ---');
{
  // The variables that name a path may only be read by office-paths.js. The
  // exceptions are per variable, not per file: a module that is entitled to
  // one of them is not thereby entitled to the rest.
  //   - the harness guard points a scratch instance at a scratch store;
  //   - the harnesses that point a scratch instance at a scratch root;
  //   - the two interoffice bridge scripts keep their own state default (they
  //     are bridges to another office, not part of this one). This office's
  //     own credential is not theirs to resolve: they take it from the owner.
  const ALLOWED = new Map([
    ['tools/test-state.js', ['AGENCY_STATE_DIR', 'AGENCY_CREDENTIALS_FILE', 'AGENCY_OWNER_SECRET_FILE', 'AGENCY_REPOSITORIES_FILE']],
    ['tools/model_router_test.js', ['AGENCY_ROOT']],
    ['tools/deliverable_ref_check.js', ['AGENCY_ROOT', 'AGENCY_STATE_DIR']],
    ['tools/memory_store_test.js', ['AGENCY_STATE_DIR']],
    ['tools/comm_orchestrator_test.js', ['AGENCY_STATE_DIR']],
    ['tools/ecosystem_test.js', ['AGENCY_STATE_DIR']],
    ['tools/e2e_ecosystem_test.js', ['AGENCY_STATE_DIR']],
    ['tools/meetings_test.js', ['AGENCY_STATE_DIR']],
    ['tools/trello_sync_test.js', ['AGENCY_STATE_DIR']],
    ['foundry-inbox.js', ['AGENCY_STATE_DIR']],
    ['foundry-outbox.js', ['AGENCY_STATE_DIR']],
  ]);
  const VARIABLES = ['AGENCY_STATE_DIR', 'AGENCY_ROOT', 'AGENCY_CREDENTIALS_FILE', 'AGENCY_OWNER_SECRET_FILE', 'AGENCY_REPOSITORIES_FILE'];
  /** A module reads a variable when it names it after process.env. */
  const reads = (src, v) => new RegExp(
    `process\\.env(?:\\.|\\[)\\s*['"]?${v}['"]?`).test(src);

  const files = [];
  for (const name of fs.readdirSync(OFFICE_ROOT)) {
    if (name.endsWith('.js')) files.push(name);
  }
  for (const name of fs.readdirSync(__dirname)) {
    if (name.endsWith('.js')) files.push(path.join('tools', name));
  }

  const offenders = [];
  for (const rel of files) {
    if (rel === 'office-paths.js') continue;        // the owner
    if (rel === path.join('tools', 'office_paths_test.js')) continue; // this file
    const src = stripComments(fs.readFileSync(path.join(OFFICE_ROOT, rel), 'utf8'));
    const allowed = ALLOWED.get(rel) || [];
    for (const v of VARIABLES) {
      if (reads(src, v) && !allowed.includes(v)) offenders.push(`${rel}:${v}`);
    }
  }

  check('no office module turns the office path variables into a path',
    offenders.length === 0, offenders.join(', '));

  // The guard must see every variable the owner names, or it is not the guard
  // it claims to be: a module that read AGENCY_ROOT by itself would have
  // slipped through a list that left the office-root variable out.
  check('the guard covers the office-root variable',
    reads('const root = process.env.AGENCY_ROOT;', 'AGENCY_ROOT'),
    'AGENCY_ROOT is not among the guarded variables');

  // The entitlement is per variable, not per file: the bridge scripts keep
  // their own state default and are not entitled to this office's credential.
  check('the bridge scripts are entitled to their state default only',
    ALLOWED.get('foundry-inbox.js').join(',') === 'AGENCY_STATE_DIR'
      && ALLOWED.get('foundry-outbox.js').join(',') === 'AGENCY_STATE_DIR',
    `${ALLOWED.get('foundry-inbox.js')} / ${ALLOWED.get('foundry-outbox.js')}`);

  // The owner itself must keep reading them, or the guard above is vacuous.
  const ownerSrc = fs.readFileSync(OFFICE_PATHS, 'utf8');
  check('office-paths.js is the module that reads them',
    VARIABLES.every((v) => ownerSrc.includes(`process.env.${v}`)),
    VARIABLES.filter((v) => !ownerSrc.includes(`process.env.${v}`)).join(', '));
  // The six paths, and the one fact about the instance that the paths cannot
  // give: whether this is the office itself or a scratch copy of it. The
  // office's recurring self-work is allowed only in the office, and that
  // distinction is the paths' to answer.
  check('office-paths.js exports exactly the six office paths and the office itself',
    Object.keys(require(OFFICE_PATHS)).sort().join(',')
      === 'CREDENTIALS_FILE,IS_THE_OFFICE,OFFICE_ROOT,OWNER_SECRET_FILE,REPOSITORIES_FILE,ROOT,STATE_DIR',
    Object.keys(require(OFFICE_PATHS)).sort().join(','));
}

console.log('--- the bridge takes this office\'s credential from its owner ---');
{
  // The inbox calls this office's own board API as the owner, so the owner
  // secret is this office's credential and its path belongs to the owner of
  // the office's paths. The inbox used to keep a rule of its own: a hardcoded
  // /root path. A deployment that does not run as root would then read no
  // secret, and every inbound message from the other office would be dropped.
  const script = `console.log(require(${JSON.stringify(path.join(OFFICE_ROOT, 'foundry-inbox.js'))}).ownerSecretFile);`;
  const secretFile = path.join(SCRATCH, 'owner.secret');
  fs.writeFileSync(secretFile, 'scratch-secret\n');
  // The bridge module refuses to load without the interoffice secret, so the
  // child needs one; its value is irrelevant to the path under test.
  const bridgeEnv = (overrides) => baseEnv({ INTEROFFICE_BRIDGE_SECRET: 'test-only', ...(overrides || {}) });
  const named = execFileSync(process.execPath, ['-e', script], {
    env: bridgeEnv({ AGENCY_OWNER_SECRET_FILE: secretFile }), encoding: 'utf8' }).trim();
  check('the bridge takes the owner secret file the owner names',
    named === secretFile, named);

  // With nobody naming the file, the bridge follows the office's own default:
  // the home of the user the office runs as.
  const home = path.join(SCRATCH, 'home');
  fs.mkdirSync(home, { recursive: true });
  const homeDefault = execFileSync(process.execPath, ['-e', script], {
    env: bridgeEnv({ HOME: home }), encoding: 'utf8' }).trim();
  check('the bridge default follows the user the office runs as',
    homeDefault === path.join(home, '.config', 'virtual-office', 'owner.secret'),
    homeDefault);
}

console.log('--- the model router takes the root from the owner ---');
{
  // The router reads the owner's model policy from config/model-policy.json
  // under the office root. It used to resolve that root by its own rule — a
  // second owner of a rule office-paths.js owns. The behaviour must not
  // change: the root the office is given must still be the root the router
  // reads the policy in.
  const routerRoot = path.join(SCRATCH, 'router');
  fs.mkdirSync(path.join(routerRoot, 'config'), { recursive: true });
  fs.writeFileSync(
    path.join(routerRoot, 'config', 'model-policy.json'),
    JSON.stringify({ prefer: ['test-model/one'] }, null, 2),
  );
  const script = `const r = require(${JSON.stringify(path.join(OFFICE_ROOT, 'model-router.js'))});
const st = r.status();
console.log(JSON.stringify({ preferred: st.preferred }));`;
  let out = '';
  try {
    out = execFileSync(process.execPath, ['-e', script], {
      env: baseEnv({ AGENCY_ROOT: routerRoot }), encoding: 'utf8' });
  } catch (e) {
    out = String((e && e.stdout) || '') + String((e && e.stderr) || '');
  }
  let st = null;
  try { st = JSON.parse(out.trim().split('\n').pop()); } catch (_) { st = null; }
  check('the model router reads the policy in the root it is given',
    !!st && st.preferred.length === 1 && st.preferred[0] === 'test-model/one',
    out.trim().split('\n').join(' | '));
}

console.log('--- one owner of the credential rule ---');
{
  // Two surfaces write the credential store — the provisioning CLI and the
  // office itself — and the office authenticates against it. Each used to
  // keep its own copy of the rule: the digest spelling, the comparison, the
  // store reader and writer, the permission rule and the owner's local
  // plaintext copy. The copies agreed because they were identical, not
  // because anything tied them together.
  const owners = ['tools/agency_credentials.js', 'server.js'];
  const markers = [
    ["createHash('sha256')", 'the digest rule'],
    ['must be mode 0700', 'the permission rule'],
    ['has no principals object', 'the shape of a store'],
  ];
  for (const rel of owners) {
    const src = fs.readFileSync(path.join(OFFICE_ROOT, rel), 'utf8');
    for (const [marker, what] of markers) {
      check(`${rel} does not spell ${what} itself`,
        !src.includes(marker), marker);
    }
  }
  const ownerSrc = fs.readFileSync(path.join(OFFICE_ROOT, 'credential-store.js'), 'utf8');
  check('credential-store.js is the module that owns the credential rule',
    markers.every(([marker]) => ownerSrc.includes(marker)),
    markers.map(([m]) => m).join(' | '));
}

console.log('--- the credential rule is enforced on the write path and on every read ---');
{
  // The defect this guards: the writer *asked* for a mode instead of
  // applying one. `mkdirSync` with a mode leaves an existing directory's own
  // mode alone and `writeFileSync` with a mode leaves an existing file's own
  // mode alone, so a loose directory kept its 0755 and the credential inside
  // it was readable by everybody who could reach the directory. The read path
  // checked the mode; the write path did not.
  const credentialStore = require(path.join(OFFICE_ROOT, 'credential-store.js'));
  const rule = path.join(SCRATCH, 'rule');
  fs.mkdirSync(rule, { recursive: true, mode: 0o755 });
  fs.chmodSync(rule, 0o755);

  const storeFile = path.join(rule, 'credentials.json');
  credentialStore.writeStore(storeFile, { version: 1, createdAt: 1, principals: {} });
  const dirMode = fs.statSync(rule).mode & 0o777;
  const storeMode = fs.statSync(storeFile).mode & 0o777;
  check('the writer puts a loose directory right to 0700',
    dirMode === 0o700, '0' + dirMode.toString(8));
  check('the store the writer leaves behind is 0600',
    storeMode === 0o600, '0' + storeMode.toString(8));

  const ownerFile = path.join(rule, 'owner.secret');
  credentialStore.writeOwnerSecretFile(ownerFile, 'the-owner-plaintext');
  const ownerMode = fs.statSync(ownerFile).mode & 0o777;
  check("the owner's local copy is 0600", ownerMode === 0o600, '0' + ownerMode.toString(8));

  // A fixed temporary name is a name somebody else can create first, with a
  // mode of their choosing. The office writes through a name only it knows.
  const planted = path.join(rule, 'credentials.json.tmp');
  fs.writeFileSync(planted, 'planted by somebody else');
  fs.chmodSync(planted, 0o644);
  credentialStore.writeStore(storeFile, {
    version: 1, createdAt: 2, principals: { owner: { digest: 'x' } },
  });
  check('a planted temporary file is not overwritten by the writer',
    fs.readFileSync(planted, 'utf8') === 'planted by somebody else',
    fs.readFileSync(planted, 'utf8'));
  check('a planted temporary file keeps its own mode',
    (fs.statSync(planted).mode & 0o777) === 0o644,
    '0' + (fs.statSync(planted).mode & 0o777).toString(8));
  check('a planted temporary file is never given the credential',
    !fs.readFileSync(planted, 'utf8').includes('digest'));

  const leftovers = fs.readdirSync(rule)
    .filter((n) => n.endsWith('.tmp') && n !== 'credentials.json.tmp');
  check('the writer leaves no temporary file of its own behind',
    leftovers.length === 0, leftovers.join(', '));

  // A write that cannot finish must not leave the plaintext behind.
  const blocked = path.join(rule, 'target-is-a-directory');
  fs.mkdirSync(blocked, { recursive: true, mode: 0o700 });
  let refused = false;
  try {
    credentialStore.writeOwnerSecretFile(blocked, 'the-secret-that-must-not-survive');
  } catch (e) {
    refused = true;
  }
  check('a write that cannot finish is refused', refused, 'the write reported success');
  const copies = fs.readdirSync(rule).filter((n) => {
    const p = path.join(rule, n);
    try {
      return fs.statSync(p).isFile()
        && fs.readFileSync(p, 'utf8').includes('the-secret-that-must-not-survive');
    } catch (e) {
      return false;
    }
  });
  check('a failed write leaves no copy of the plaintext behind',
    copies.length === 0, copies.join(', '));

  // A corrupt store is a fact about the file, not about its content: the
  // content is a digest, and a digest in a log line is half a credential.
  const corrupt = path.join(rule, 'corrupt.json');
  const digest = 'a'.repeat(64);
  fs.writeFileSync(corrupt, `{"principals":{"owner":{"digest":"${digest}"`);
  let message = '';
  try {
    credentialStore.readStore(corrupt);
  } catch (e) {
    message = String(e.message || '');
  }
  check('a corrupt store is refused', message.length > 0, 'the corrupt store was read');
  check("the refusal does not quote the store's content",
    !message.includes(digest) && !message.includes('principals'), message);

  // The rule on the read path: a loose directory, a group- or other-readable
  // file and a file the owner cannot read are refused; a correct file and a
  // missing file are accepted.
  const loose = path.join(SCRATCH, 'loose');
  fs.mkdirSync(loose, { recursive: true, mode: 0o755 });
  fs.chmodSync(loose, 0o755);
  let looseError = '';
  try {
    credentialStore.assertPermissions(path.join(loose, 'credentials.json'));
  } catch (e) {
    looseError = String(e.message || '');
  }
  check('the rule refuses a loose directory',
    looseError.includes('must be mode 0700'), looseError);

  const groupReadable = path.join(rule, 'group-readable.json');
  fs.writeFileSync(groupReadable, '{}');
  fs.chmodSync(groupReadable, 0o640);
  let groupError = '';
  try {
    credentialStore.assertPermissions(groupReadable);
  } catch (e) {
    groupError = String(e.message || '');
  }
  check('the rule refuses a group-readable file',
    groupError.includes('must not be readable by group or other'), groupError);

  const ownerUnreadable = path.join(rule, 'owner-unreadable.json');
  fs.writeFileSync(ownerUnreadable, '{}');
  fs.chmodSync(ownerUnreadable, 0o000);
  let ownerError = '';
  try {
    credentialStore.assertPermissions(ownerUnreadable);
  } catch (e) {
    ownerError = String(e.message || '');
  }
  check('the rule refuses a file its owner cannot read',
    ownerError.includes('must be readable by its owner'), ownerError);

  let accepted = true;
  try {
    credentialStore.assertPermissions(storeFile);
  } catch (e) {
    accepted = false;
  }
  check('the rule accepts a 0600 file', accepted, 'a correct file was refused');

  let missingOk = true;
  try {
    credentialStore.assertPermissions(path.join(rule, 'not-there.json'));
  } catch (e) {
    missingOk = false;
  }
  check('the rule accepts a missing file', missingOk, 'a missing file was refused');

  // A read is a read: the CLI must not read a store the office would refuse.
  const cliLoose = path.join(SCRATCH, 'cli-loose');
  fs.mkdirSync(cliLoose, { recursive: true, mode: 0o755 });
  fs.chmodSync(cliLoose, 0o755);
  let cliOut = '';
  let cliCode = 0;
  try {
    cliOut = execFileSync(process.execPath, [CLI, 'list'], {
      env: baseEnv({ AGENCY_STATE_DIR: cliLoose }), encoding: 'utf8',
    });
  } catch (e) {
    cliCode = e.status === undefined ? -1 : e.status;
    cliOut = String((e && e.stdout) || '') + String((e && e.stderr) || '');
  }
  check('the CLI refuses to list a store under a loose directory',
    cliCode === 1 && cliOut.includes('must be mode 0700'),
    `exit ${cliCode} :: ${cliOut.trim().split('\n').join(' | ')}`);
}

console.log('--- the credential the CLI writes is the credential the office accepts ---');
{
  // The CLI provisions a credential and the office authenticates against the
  // store it wrote. The office's own authentication code is the judge, in a
  // child process that reads the scratch store and nothing else.
  const credScratch = path.join(SCRATCH, 'credential');
  fs.mkdirSync(credScratch, { recursive: true, mode: 0o700 });
  const env = baseEnv({
    AGENCY_STATE_DIR: credScratch,
    AGENCY_OWNER_SECRET_FILE: path.join(credScratch, 'owner.secret'),
  });

  let out = '';
  try {
    out = execFileSync(process.execPath, [CLI, 'provision', 'owner'], { env, encoding: 'utf8' });
  } catch (e) {
    out = String((e && e.stdout) || '') + String((e && e.stderr) || '');
  }
  const secretLine = out.split('\n').find((l) => l.trim().startsWith('secret:')) || '';
  const secret = secretLine.replace(/^\s*secret:\s*/, '').trim();
  check('the CLI provisions a credential and prints its secret once',
    secret.length > 0, out.trim().split('\n').slice(0, 4).join(' | '));

  const probe = `const s = require(${JSON.stringify(path.join(OFFICE_ROOT, 'server.js'))});
const r = s.authenticateToken('owner.' + process.env.PROBE_SECRET);
console.log(JSON.stringify({ ok: r.ok, id: r.caller && r.caller.id, code: r.code || null }));`;

  const verdict = (probeSecret) => {
    try {
      const raw = execFileSync(process.execPath, ['-e', probe], {
        env: { ...env, PROBE_SECRET: probeSecret }, encoding: 'utf8' });
      return JSON.parse(raw.trim().split('\n').pop());
    } catch (e) {
      return null;
    }
  };

  const accepted = verdict(secret);
  check('the office accepts the credential the CLI wrote',
    !!accepted && accepted.ok === true && accepted.id === 'owner',
    JSON.stringify(accepted));

  const refused = verdict(`${secret}-not-the-secret`);
  check('the office refuses a secret the CLI never wrote',
    !!refused && refused.ok === false, JSON.stringify(refused));
}

console.log('--- the state directory has one owner ---');
{
  // office-paths.js owns the state directory. Three modules kept a rule of
  // their own — `path.join(__dirname, 'state')` — so an instance that had
  // been given a state directory of its own still read the live office's
  // files: the owner's channel credential, the parked work and the autopilot
  // session file. The guard looks for a state path composed by hand.
  //
  // Its limit, stated: it sees the spelling, not every indirection. A module
  // that reached the state directory through a variable the owner did not
  // name is outside it — but a module that reads AGENCY_STATE_DIR at all is
  // already refused by the guard above.
  const EXEMPT = new Set([
    'office-paths.js',                            // the owner
    path.join('tools', 'test-state.js'),          // the harness that points an instance at a scratch state
    path.join('tools', 'office_paths_test.js'),    // this file
  ]);
  const COMPOSES_STATE = [
    /path\.(?:join|resolve)\(\s*(?:__dirname|OFFICE_ROOT|ROOT)(?:\s*,\s*['"`][^'"`]*['"`])*\s*,\s*['"`]state['"`]/,
    /(?:__dirname|OFFICE_ROOT|ROOT)\s*\+\s*['"`]\/state/,
  ];
  const composesState = (src) => COMPOSES_STATE.some((re) => re.test(src));

  // The guard must see the defect it claims to guard, or it is decoration.
  check('the guard sees the defect spelling',
    composesState("const STATE_DIR = path.join(__dirname, 'state');")
      && composesState("const MCP = path.join(__dirname, 'state', 'autopilot_session.json');")
      && composesState("const S = __dirname + '/state';"),
    'the pattern does not match the defect spelling');

  const files = [];
  for (const name of fs.readdirSync(OFFICE_ROOT)) {
    if (name.endsWith('.js')) files.push(name);
  }
  for (const name of fs.readdirSync(__dirname)) {
    if (name.endsWith('.js')) files.push(path.join('tools', name));
  }

  const offenders = [];
  for (const rel of files) {
    if (EXEMPT.has(rel)) continue;
    const src = stripComments(fs.readFileSync(path.join(OFFICE_ROOT, rel), 'utf8'));
    if (composesState(src)) offenders.push(rel);
  }
  check('no office module composes the state directory by hand',
    offenders.length === 0, offenders.join(', '));

  // The owner still composes it — otherwise the guard would be satisfied by
  // an office that never had a state directory to own.
  const ownerSrc = stripComments(fs.readFileSync(OFFICE_PATHS, 'utf8'));
  check('office-paths.js is the module that composes the state directory',
    composesState(ownerSrc), 'the owner no longer composes the state directory');
}

console.log('--- an instance reads its own state, not the live office\'s ---');
{
  // An office instance given its own state directory must read its own files:
  // its channel credential, its parked work, its autopilot session file. It
  // must not read the live office's — the live owner's channel credential
  // above all.
  const stateDir = path.join(SCRATCH, 'instance-state');
  fs.mkdirSync(stateDir, { recursive: true });
  fs.writeFileSync(path.join(stateDir, 'client.json'),
    JSON.stringify({ botToken: 'scratch-token' }));
  fs.writeFileSync(path.join(stateDir, 'work-queue.json'), JSON.stringify([
    { id: 'scratch-item', kind: 'probe', status: 'waiting', queuedAt: 1 },
  ]));
  fs.writeFileSync(path.join(stateDir, 'autopilot_session.json'),
    JSON.stringify({ sessionID: 'scratch-session' }));

  // The child records every path it touches and refuses to write outside the
  // scratch directory, so a regression cannot disturb the live office.
  const child = `
const fs = require('fs');
const touched = [];
const origExists = fs.existsSync.bind(fs);
fs.existsSync = (p) => { touched.push('exists ' + p); return origExists(p); };
const origRead = fs.readFileSync.bind(fs);
fs.readFileSync = (p, ...a) => { touched.push('read ' + p); return origRead(p, ...a); };
const origWrite = fs.writeFileSync.bind(fs);
fs.writeFileSync = (p, ...a) => {
  touched.push('write ' + p);
  if (!String(p).startsWith(${JSON.stringify(stateDir)})) return;
  return origWrite(p, ...a);
};
const ROOT = ${JSON.stringify(OFFICE_ROOT)};
const client = require(ROOT + '/client.js');
const cfg = client.loadConfig();
const queue = require(ROOT + '/work-queue.js');
const items = queue.all();
const savings = require(ROOT + '/token-savings.js');
savings.readMcpUsage().then((r) => {
  console.log(JSON.stringify({
    touched,
    token: cfg.botToken || null,
    queueIds: (items || []).map((i) => i.id),
    mcpSessions: r.sessions || [],
    mcpError: r.error || null,
  }));
}).catch((e) => { console.log(JSON.stringify({ touched, fatal: String(e && e.message) })); });
`;

  let report = null;
  try {
    const out = execFileSync(process.execPath, ['-e', child], {
      env: baseEnv({ AGENCY_STATE_DIR: stateDir }), encoding: 'utf8' });
    report = JSON.parse(out.trim().split('\n').pop());
  } catch (e) {
    report = { fatal: String((e && e.stdout) || '') + String((e && e.stderr) || '') };
  }

  // The detail never prints the credential it found: a failing guard must
  // not put the owner's token on the terminal.
  check('the instance reads its own channel credential',
    !!report && report.token === 'scratch-token',
    report && report.token ? 'read a credential that is not its own' : 'read no credential');
  check('the instance reads its own parked work',
    !!report && report.queueIds.indexOf('scratch-item') !== -1,
    `${(report && report.queueIds || []).length} item(s), none of them its own`);
  check('the instance reads its own autopilot session file',
    !!report && report.mcpSessions.length === 1 && report.mcpSessions[0] === 'scratch-session',
    JSON.stringify(report && report.mcpSessions));

  const liveState = path.join(OFFICE_ROOT, 'state');
  const liveReads = (report && report.touched || [])
    .map((t) => t.replace(/^(read|exists|write) /, ''))
    .filter((p) => p === liveState || p.startsWith(liveState + path.sep));
  check('the instance does not read the live office\'s state',
    liveReads.length === 0, liveReads.join(', '));

  // The session file that is not there must be named, so the owner can see
  // which file was looked for — and it must be the instance's own file.
  const bareDir = path.join(SCRATCH, 'bare-state');
  fs.mkdirSync(bareDir, { recursive: true });
  const bareChild = `
const savings = require(${JSON.stringify(path.join(OFFICE_ROOT, 'token-savings.js'))});
savings.readMcpUsage().then((r) => {
  console.log(JSON.stringify({ error: r.error || null }));
});`;
  let bare = null;
  try {
    const out = execFileSync(process.execPath, ['-e', bareChild], {
      env: baseEnv({ AGENCY_STATE_DIR: bareDir }), encoding: 'utf8' });
    bare = JSON.parse(out.trim().split('\n').pop());
  } catch (e) {
    bare = { error: String((e && e.stderr) || '') };
  }
  check('a missing session file is named, and it is the instance\'s own',
    !!bare && typeof bare.error === 'string'
      && bare.error.indexOf(path.join(bareDir, 'autopilot_session.json')) !== -1,
    JSON.stringify(bare && bare.error));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);

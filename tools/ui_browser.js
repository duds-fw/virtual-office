'use strict';
/**
 * ui_browser.js — the one place that knows how to drive a browser on this host.
 *
 * The office verifies client-visible changes in a real browser (AGENTS.md,
 * "Browser verification for client-visible changes"). This host is a headless
 * Linux server: there is no X11, no desktop environment and no virtual display,
 * and none may be installed. Everything here therefore runs Chromium headless
 * with the flags a container needs.
 *
 * Two things live here so that a test, a script and the MCP server cannot
 * drift apart:
 *
 *   - discovery of the Chromium binary and of the Playwright driver
 *   - opening the office console with an authenticated owner session
 *
 * Discovery is deliberately not hardcoded to /root. PLAYWRIGHT_BROWSERS_PATH
 * and PLAYWRIGHT_CORE_PATH win, then the per-user cache, then a system
 * Chromium. The binary is passed to Playwright explicitly, so any reasonably
 * recent driver can drive it and the browser revision the driver expects no
 * longer has to be the one that is installed.
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const { execFileSync } = require('child_process');

/** Chromium's flags on a container: no sandbox, no GPU, no /dev/shm games. */
const CHROMIUM_ARGS = [
  '--no-sandbox',
  '--disable-dev-shm-usage',
  '--disable-gpu',
];

const DEFAULT_VIEWPORT = { width: 1440, height: 900 };
const MOBILE_VIEWPORT = { width: 390, height: 844 };

// ---------------------------------------------------------------- discovery

/** The directory Playwright keeps its browsers in. */
function browsersRoot() {
  if (process.env.PLAYWRIGHT_BROWSERS_PATH) {
    return process.env.PLAYWRIGHT_BROWSERS_PATH;
  }
  return path.join(os.homedir(), '.cache', 'ms-playwright');
}

/**
 * The Chromium executable, or null when none is installed.
 *
 * Playwright lays a browser out as <root>/<name>-<rev>/<flavour>/<binary>.
 * Both the full chromium and the headless shell are accepted; the shell is
 * smaller and is what headless work wants, but the full build renders
 * identically and is the better fallback.
 */
function findChromium() {
  const root = browsersRoot();
  let dirs = [];
  try {
    dirs = fs.readdirSync(root).filter((d) => /^chromium(_headless_shell)?-\d+$/.test(d));
  } catch (e) {
    dirs = [];
  }
  // Newest revision first.
  dirs.sort().reverse();
  const layouts = [
    ['chrome-linux64', 'chrome'],
    ['chrome-linux', 'chrome'],
    ['chrome-linux64', 'headless_shell'],
    ['chrome-linux', 'headless_shell'],
  ];
  for (const dir of dirs) {
    for (const [flavour, binary] of layouts) {
      const p = path.join(root, dir, flavour, binary);
      if (fs.existsSync(p)) return p;
    }
  }
  // A Chromium installed by the system package manager is a fine last resort.
  for (const bin of ['chromium', 'chromium-browser', 'google-chrome', 'google-chrome-stable']) {
    const p = which(bin);
    if (p) return p;
  }
  return null;
}

/** The first executable named `name` on PATH. */
function which(name) {
  const dirs = (process.env.PATH || '').split(path.delimiter);
  for (const dir of dirs) {
    if (!dir) continue;
    const p = path.join(dir, name);
    try {
      fs.accessSync(p, fs.constants.X_OK);
      return p;
    } catch (e) { /* keep looking */ }
  }
  return null;
}

/**
 * The Playwright driver, or null when none is installed.
 *
 * The driver is normally not a dependency of this repository — the MCP server
 * pulls it in through npx. These caches are where that lands.
 */
function loadPlaywright() {
  for (const name of ['playwright-core', 'playwright']) {
    try { return require(name); } catch (e) { /* next */ }
  }
  if (process.env.PLAYWRIGHT_CORE_PATH) {
    try { return require(process.env.PLAYWRIGHT_CORE_PATH); } catch (e) { /* next */ }
  }
  const roots = [
    path.join(os.homedir(), '.npm', '_npx'),
    '/root/.npm/_npx',
  ];
  for (const root of roots) {
    let dirs = [];
    try { dirs = fs.readdirSync(root); } catch (e) { continue; }
    const found = [];
    for (const dir of dirs) {
      const p = path.join(root, dir, 'node_modules', 'playwright-core');
      if (fs.existsSync(p)) {
        try {
          const pw = require(p);
          found.push({ pw, version: versionOf(p) });
        } catch (e) { /* skip a broken copy */ }
      }
    }
    // The newest driver wins; an older driver can still drive our binary
    // because we pass an explicit executablePath.
    found.sort((a, b) => compareVersions(b.version, a.version));
    if (found.length) return found[0].pw;
  }
  return null;
}

/** The version field of a package, or '' when it cannot be read. */
function versionOf(dir) {
  try {
    return require(path.join(dir, 'package.json')).version || '';
  } catch (e) {
    return '';
  }
}

/** Compare two dotted version strings; unparsable parts sort last. */
function compareVersions(a, b) {
  const pa = String(a).split('.').map((n) => parseInt(n, 10) || 0);
  const pb = String(b).split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d) return d;
  }
  return 0;
}

/**
 * What this host has for browser work, and what is missing.
 *
 * A headless server has no display, so the browser needs its shared libraries
 * and its fonts present — Chromium starts without a display but draws nothing
 * legible without fonts, and fails to start at all without its libraries.
 */
function environment() {
  const chrome = findChromium();
  const missingLibs = [];
  if (chrome) {
    try {
      const out = execFileSync('ldd', [chrome], { encoding: 'utf8', timeout: 30000 });
      for (const line of out.split('\n')) {
        const m = line.match(/^\s*(\S+)\s*=>\s*not found/);
        if (m) missingLibs.push(m[1]);
      }
    } catch (e) { /* ldd unavailable: say nothing rather than guess */ }
  }
  let fontCount = 0;
  try {
    fontCount = execFileSync('fc-list', { encoding: 'utf8', timeout: 30000 })
      .split('\n').filter(Boolean).length;
  } catch (e) { /* fontconfig unavailable */ }
  return {
    playwright: Boolean(loadPlaywright()),
    chromium: chrome,
    missingLibs,
    fontCount,
    // A display is never needed: the browser is headless. It is reported
    // because a stray DISPLAY would otherwise flip the MCP server to headed.
    display: process.env.DISPLAY || null,
  };
}

/**
 * Mint a console session with the owner credential.
 *
 * The result is a short-lived bearer credential for the console: it dies with
 * the office and carries no more authority than the console itself. Handing
 * this to the MCP server instead of the owner credential keeps the permanent
 * credential out of transcripts.
 */
function mintConsoleSession(baseUrl, options = {}) {
  const token = options.token !== undefined ? options.token : ownerToken();
  if (!token) return Promise.resolve(null);
  const url = `${baseUrl.replace(/\/+$/, '')}/`;
  return new Promise((resolve) => {
    const req = http.get(url, { headers: { 'X-Agency-Token': token } }, (res) => {
      res.resume();
      const raw = res.headers['set-cookie'];
      const first = Array.isArray(raw) ? raw[0] : raw;
      const m = first ? /^\s*([^=]+)=([^;]*)/.exec(first) : null;
      resolve(m ? { name: m[1], value: m[2], url } : null);
    });
    req.on('error', () => resolve(null));
    req.setTimeout(5000, () => { req.destroy(); resolve(null); });
  });
}

// ------------------------------------------------------------------ session

/**
 * The credential file the live office reads.
 *
 * The office is started from deploy/virtual-office.service without
 * AGENCY_OWNER_SECRET_FILE, so it reads this path whatever the shell of
 * whoever runs a tool carries.
 */
const OFFICE_OWNER_SECRET_FILE = path.join(os.homedir(), '.config', 'virtual-office', 'owner.secret');

/**
 * The credential file the owner credential is read from.
 *
 * AGENCY_OWNER_SECRET_FILE in the environment moves it. That moves every
 * tool run from that shell and not the office already running, which is how
 * a tool ends up holding a credential the office does not accept.
 */
function ownerSecretFile() {
  return process.env.AGENCY_OWNER_SECRET_FILE
    ? path.resolve(process.env.AGENCY_OWNER_SECRET_FILE)
    : OFFICE_OWNER_SECRET_FILE;
}

/**
 * Ask the office whether it accepts the credential on hand.
 *
 * The office answers a board call with a bad credential 401 invalid_token
 * and with the right one 200. That answer is the only trustworthy check: a
 * file on disk can look right and still not be the credential the running
 * office holds.
 */
function checkOwnerCredential(baseUrl, options = {}) {
  const token = options.token !== undefined ? options.token : ownerToken();
  const url = `${String(baseUrl).replace(/\/+$/, '')}/api/agency/state`;
  return new Promise((resolve) => {
    const req = http.get(url, { headers: { 'X-Agency-Token': token } }, (res) => {
      res.resume();
      resolve({ status: res.statusCode, accepted: res.statusCode === 200 });
    });
    req.on('error', () => resolve({ status: 0, accepted: false }));
    req.setTimeout(5000, () => { req.destroy(); resolve({ status: 0, accepted: false }); });
  });
}

/**
 * The owner's plaintext credential, or '' when it is not available.
 *
 * The secret file holds the bare secret; the API wants the full token form
 * `<principalId>.<secret>`, which is what the console builds for itself
 * (public/index.html, normalizeOwnerToken).
 */
function ownerToken() {
  const file = ownerSecretFile();
  let secret = '';
  try {
    secret = fs.readFileSync(file, 'utf8').trim();
  } catch (e) {
    return '';
  }
  if (!secret) return '';
  return secret.indexOf('.') > 0 ? secret : `owner.${secret}`;
}

// ------------------------------------------------------------------- launch

/**
 * Launch one headless Chromium.
 *
 * The caller owns the browser and is expected to keep it: one instance serves
 * every screen of one verification run, which is both cheaper and closer to
 * how a person reads a console than a fresh browser per screen.
 */
async function launchBrowser(options = {}) {
  const pw = options.playwright || loadPlaywright();
  if (!pw) {
    throw new Error('no Playwright driver found — install it with: npx -y playwright@latest install --with-deps chromium');
  }
  const executablePath = options.executablePath || findChromium();
  if (!executablePath) {
    throw new Error('no Chromium found — install it with: npx -y playwright@latest install --with-deps chromium');
  }
  const browser = await pw.chromium.launch({
    executablePath,
    headless: true,
    args: CHROMIUM_ARGS,
  });
  return browser;
}

/**
 * Open the office console with owner authority.
 *
 * The console mints its session cookie from a GET of "/" that carries the owner
 * credential, and it keeps that credential in sessionStorage so it can re-mint
 * the session whenever the API says the session is gone (public/index.html).
 * Seeding sessionStorage reproduces exactly what a person does when they paste
 * the key into the console once, and lets the console drive its own session
 * logic.
 *
 * The credential is deliberately NOT sent as a header on every request. It
 * goes to the office and nowhere else: a blanket header would put the owner
 * credential on every cross-origin request the console makes.
 */
async function openConsole(browser, options = {}) {
  const baseUrl = (options.baseUrl || 'http://127.0.0.1:9012').replace(/\/+$/, '');
  const token = options.token !== undefined ? options.token : ownerToken();
  const context = await browser.newContext({
    viewport: options.viewport || DEFAULT_VIEWPORT,
    deviceScaleFactor: options.deviceScaleFactor || 1,
  });
  if (token) {
    // The credential goes to the office and nowhere else.
    await context.route((url) => url.toString().startsWith(`${baseUrl}/`), async (route, request) => {
      await route.continue({
        headers: { ...request.headers(), 'X-Agency-Token': token },
      });
    });
    await context.addInitScript((secret) => {
      try {
        sessionStorage.setItem('agency_owner_secret', secret);
      } catch (e) { /* storage refused; the console asks for the key instead */ }
    }, token);
  }
  const page = await context.newPage();
  const consoleErrors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text().slice(0, 300));
  });
  page.on('pageerror', (err) => consoleErrors.push(String(err).slice(0, 300)));
  if (options.onPage) await options.onPage(page);
  await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded', timeout: options.timeout || 30000 });
  return { context, page, consoleErrors, token, baseUrl };
}

/** Switch the console to one of its views and let it settle. */
async function showView(page, view, settleMs = 1500) {
  await page.evaluate((v) => {
    const btn = document.querySelector(`#viewNav .vnav-btn[data-view="${v}"]`);
    if (btn) btn.click();
  }, view).catch(() => {});
  await page.waitForTimeout(settleMs);
}

/**
 * A Playwright script that drives the office console with owner authority.
 *
 * The Playwright MCP server evaluates code in a sandbox with no filesystem
 * access, so a credential cannot be read from disk at call time. The script is
 * written out instead and handed to the MCP by path.
 *
 * What it carries is a console session, not the owner credential. The session
 * is a short-lived bearer credential for the console alone; the permanent
 * owner secret never leaves the disk. A session that has gone stale — the
 * office was restarted — shows up as the key gate and as a failed check, and
 * re-running ui_verify.js mints a new one.
 *
 * The script carries the same screen definition as the sweep, so both paths
 * judge a screen the same way.
 */
function mcpScript(options = {}) {
  const baseUrl = (options.baseUrl || 'http://127.0.0.1:9012').replace(/\/+$/, '');
  const session = options.session || null;
  const screens = require('./ui_screens.js');
  const screensJson = JSON.stringify(screens.SCREENS);
  return `// Generated by tools/ui_verify.js — do not edit, do not commit.
// Hands the Playwright MCP server an authenticated console browser.
// It carries a console session, not the owner credential.
async (page) => {
  const BASE = ${JSON.stringify(baseUrl)};
  const SESSION = ${JSON.stringify(session)};
  const SCREENS = ${screensJson};
  const collect = ${screens.collect.toString()};
  const enter = ${screens.enter.toString()};
  const judge = ${screens.judge.toString()};
  const readyOk = ${screens.readyOk.toString()};
  const scrollTo = ${screens.scrollTo.toString()};

  const out = { base: BASE, screens: {} };
  const errors = [];
  try {
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 300)); });
    page.on('pageerror', (e) => errors.push(String(e).slice(0, 300)));
    if (SESSION) {
      await page.context().addCookies([
        { name: SESSION.name, value: SESSION.value, url: BASE + '/' },
      ]);
    }
    await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(3000);

    for (const [name, screen] of Object.entries(SCREENS)) {
      const before = errors.length;
      for (const step of screen.enter) {
        await page.evaluate(enter, step).catch(() => {});
      }
      if (screen.ready && screen.ready.length) {
        await page.waitForFunction(readyOk, screen.ready, { timeout: 20000 }).catch(() => {});
      }
      await page.waitForTimeout(screen.settle || 800);
      const probe = await page.evaluate(collect, screen.measures);
      const failures = screen.checks.filter((c) => !judge(c, probe)).map((c) => c.label);
      const consoleErrors = errors.slice(before);
      out.screens[name] = {
        ok: failures.length === 0 && consoleErrors.length === 0,
        failures,
        consoleErrors,
        probe,
      };
      await page.screenshot({ path: '.playwright-mcp/ui/mcp-' + name + '.png', fullPage: true });
      for (const cap of screen.captures || []) {
        await page.evaluate(scrollTo, cap).catch(() => {});
        await page.waitForTimeout(250);
        await page.screenshot({ path: '.playwright-mcp/ui/mcp-' + name + '-' + cap.name + '.png', fullPage: true });
      }
    }
    out.step = 'done';
  } catch (e) {
    out.error = String(e && e.stack ? e.stack : e).slice(0, 600);
  }
  return JSON.stringify(out);
}
`;
}

/**
 * Write the MCP script out, readable by its owner only.
 *
 * The file goes in the gitignored .playwright-mcp/ directory: it carries a
 * bearer credential and must never reach version control.
 */
function writeMcpScript(target, options = {}) {
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, mcpScript(options), { mode: 0o600 });
  fs.chmodSync(target, 0o600);
  return target;
}

module.exports = {
  CHROMIUM_ARGS,
  DEFAULT_VIEWPORT,
  MOBILE_VIEWPORT,
  OFFICE_OWNER_SECRET_FILE,
  browsersRoot,
  checkOwnerCredential,
  environment,
  findChromium,
  loadPlaywright,
  mcpScript,
  mintConsoleSession,
  ownerSecretFile,
  ownerToken,
  launchBrowser,
  openConsole,
  showView,
  writeMcpScript,
};

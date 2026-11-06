'use strict';
/**
 * ui_verify.js — verify the office console in a real browser, headless.
 *
 * The office's rule is that a change a client can see is not accepted until it
 * has been looked at in a real browser. This host has no desktop environment,
 * no X11 and no virtual display, and none may be installed: Chromium runs
 * headless, which is enough for the console's SVG room.
 *
 *   node tools/ui_verify.js                  # every screen, desktop and phone
 *   node tools/ui_verify.js --view office    # one screen
 *   node tools/ui_verify.js --doctor         # can this host drive a browser?
 *   node tools/ui_verify.js --list           # the screens this file knows
 *
 * The office is started when it is not already running and stopped again at
 * the end of the run. One browser serves the whole run: it is launched once and
 * every screen is a page in it, which is cheaper than a browser per screen and
 * closer to how a person reads the console.
 *
 * Each screen is checked three ways: the DOM is inspected for the things that
 * screen must actually contain, a screenshot is taken, and the browser console
 * is watched for errors. A screen passes only when all three agree.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const { spawn } = require('child_process');

const ui = require('./ui_browser.js');
const screens = require('./ui_screens.js');

const ROOT = path.join(__dirname, '..');
const OUT_DIR = path.resolve(ROOT, process.env.AGENCY_UI_OUT || '.playwright-mcp/ui');
const MCP_SCRIPT = path.resolve(ROOT, '.playwright-mcp/owner-console.js');

// -------------------------------------------------------------------- server

/** GET a URL; resolves with the status code, or 0 when nothing answered. */
function probeHttp(url, timeoutMs = 2000) {
  return new Promise((resolve) => {
    const req = http.get(url, { timeout: timeoutMs }, (res) => {
      res.resume();
      resolve(res.statusCode);
    });
    req.on('error', () => resolve(0));
    req.on('timeout', () => { req.destroy(); resolve(0); });
  });
}

/** The host and port of a base URL. */
function endpointOf(baseUrl) {
  const u = new URL(baseUrl);
  return { host: u.hostname, port: u.port || (u.protocol === 'https:' ? '443' : '80') };
}

/**
 * The office, running.
 *
 * The office that is already serving is used as it is. When nothing answers,
 * one is started for the run and stopped again at the end — never a second
 * office against the same state directory.
 */
async function ensureOffice(baseUrl, allowStart) {
  const { host, port } = endpointOf(baseUrl);
  const url = `${baseUrl}/`;
  if ((await probeHttp(url)) > 0) return { started: false, stop: async () => {} };

  if (!allowStart) {
    throw new Error(`the office is not answering at ${baseUrl} (pass --start to start one)`);
  }
  const proc = spawn(process.execPath, [path.join(ROOT, 'server.js')], {
    cwd: ROOT,
    env: { ...process.env, HOST: host, PORT: port, NODE_ENV: process.env.NODE_ENV || 'production' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let log = '';
  proc.stdout.on('data', (d) => { log += d; });
  proc.stderr.on('data', (d) => { log += d; });

  const deadline = Date.now() + 30000;
  while (Date.now() < deadline) {
    if (proc.exitCode !== null) {
      throw new Error(`the office exited (code ${proc.exitCode}):\n${log.slice(-2000)}`);
    }
    if ((await probeHttp(url)) > 0) {
      return { started: true, stop: async () => { proc.kill('SIGTERM'); } };
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  proc.kill('SIGTERM');
  throw new Error(`the office did not start within 30s:\n${log.slice(-2000)}`);
}

// ---------------------------------------------------------------------- main

function parseArgs(argv) {
  const opts = {
    baseUrl: process.env.AGENCY_UI_URL || 'http://127.0.0.1:9012',
    out: OUT_DIR,
    views: [],
    mobile: true,
    start: true,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--base-url') opts.baseUrl = argv[++i];
    else if (a === '--out') opts.out = path.resolve(argv[++i]);
    else if (a === '--view') opts.views.push(argv[++i]);
    else if (a === '--no-mobile') opts.mobile = false;
    else if (a === '--no-start') opts.start = false;
    else if (a === '--doctor') opts.doctor = true;
    else if (a === '--list') opts.list = true;
    else if (a === '--help' || a === '-h') opts.help = true;
    else throw new Error(`unknown option: ${a}`);
  }
  opts.baseUrl = opts.baseUrl.replace(/\/+$/, '');
  return opts;
}

const USAGE = `ui_verify.js — verify the office console in a real browser (headless)

  --base-url <url>   office console (default http://127.0.0.1:9012)
  --out <dir>        where the screenshots go (default .playwright-mcp/ui)
  --view <name>      verify only this screen; repeatable
  --no-mobile        skip the phone viewport pass
  --no-start         never start the office; fail if it is not running
  --doctor           report whether this host can drive a browser, and exit
  --list             list the screens and exit
`;

/** Read one screen in the page and judge it. */
async function readScreen(page, name) {
  const screen = screens.SCREENS[name];
  // The console publishes its hooks when its module has loaded. A screen is
  // only put into its state once the console can answer for it.
  if (screens.appReady) {
    await page.waitForFunction(screens.appReady, {}, { timeout: 20000 }).catch(() => {});
  }
  for (const step of screen.enter) {
    await page.evaluate(screens.enter, step).catch(() => {});
  }
  // Wait for the screen's content to arrive rather than for a fixed pause:
  // the console fills its panels from the API, and a fixed pause makes the
  // check a race.
  if (screen.ready && screen.ready.length) {
    await page.waitForFunction(screens.readyOk, screen.ready, { timeout: 20000 }).catch(() => {});
  }
  await page.waitForTimeout(screen.settle || 800);
  const probe = await page.evaluate(screens.collect, screen.measures);
  const failures = screen.checks
    .filter((c) => !screens.judge(c, probe))
    .map((c) => c.label);
  return { probe, failures };
}

/**
 * Picture a screen.
 *
 * A screen may ask for more than one picture: a scrollable panel cannot be
 * shown whole in one, and the checks read parts of it.
 */
async function captureScreen(page, name, pass, out) {
  const screen = screens.SCREENS[name];
  const shots = [];
  const shot = path.join(out, `${pass}-${name}.png`);
  await page.screenshot({ path: shot, fullPage: true });
  shots.push(shot);
  for (const cap of screen.captures || []) {
    await page.evaluate(screens.scrollTo, cap).catch(() => {});
    await page.waitForTimeout(250);
    const capShot = path.join(out, `${pass}-${name}-${cap.name}.png`);
    await page.screenshot({ path: capShot, fullPage: true });
    shots.push(capShot);
  }
  return shots;
}

/**
 * The one line that says the sweep is about to use the wrong credential.
 *
 * A credential the office rejects fails every screen for a reason that has
 * nothing to do with the console, and the report reads like a regression
 * that is not one. The line names the file on hand, the file the live
 * office reads and the variable that moves the office's own reading,
 * because the difference between the two is invisible from the failures.
 */
function wrongCredentialMessage(baseUrl, status) {
  const used = ui.ownerSecretFile();
  const live = '~/.config/virtual-office/owner.secret';
  const subject = fs.existsSync(used)
    ? `the credential in ${used}`
    : `the missing credential file ${used}`;
  // office-paths.js owns the path: the file on hand differs from the live
  // one exactly when AGENCY_OWNER_SECRET_FILE moved it.
  if (used !== path.join(os.homedir(), '.config', 'virtual-office', 'owner.secret')) {
    return `wrong credential: the office at ${baseUrl} does not accept ${subject} (${status}) — the live office reads ${live}, and AGENCY_OWNER_SECRET_FILE=${used} in this environment overrides that path; unset it or point it at ${live} and run again`;
  }
  return `wrong credential: the office at ${baseUrl} does not accept ${subject} (${status}) — the live office reads ${live}; restore the credential the running office holds and run again`;
}

/** The office did not answer the credential check at all. */
function noAnswerMessage(baseUrl) {
  return `the office at ${baseUrl} did not answer the credential check — start the office and run again`;
}

(async () => {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) { process.stdout.write(USAGE); return; }
  if (opts.list) {
    for (const [name, screen] of Object.entries(screens.SCREENS)) {
      process.stdout.write(`  ${name.padEnd(12)} ${screen.label} — ${screen.checks.length} checks\n`);
    }
    return;
  }
  if (opts.doctor) {
    const env = ui.environment();
    const problems = [];
    if (!env.playwright) problems.push('no Playwright driver');
    if (!env.chromium) problems.push('no Chromium binary');
    if (env.missingLibs.length) problems.push(`missing libraries: ${env.missingLibs.join(', ')}`);
    if (!env.fontCount) problems.push('no fonts installed');
    process.stdout.write(`  playwright driver : ${env.playwright ? 'present' : 'MISSING'}\n`);
    process.stdout.write(`  chromium          : ${env.chromium || 'MISSING'}\n`);
    process.stdout.write(`  missing libraries : ${env.missingLibs.length ? env.missingLibs.join(', ') : 'none'}\n`);
    process.stdout.write(`  fonts             : ${env.fontCount}\n`);
    process.stdout.write(`  DISPLAY           : ${env.display || '(none — headless, as intended)'}\n`);
    if (problems.length) {
      process.stdout.write(`\n  not ready: ${problems.join('; ')}\n`);
      process.stdout.write('  fix with: npx -y playwright@latest install --with-deps chromium\n');
      process.exit(1);
    }
    process.stdout.write('\n  ready — this host can drive a headless browser\n');
    return;
  }

  const names = opts.views.length ? opts.views : Object.keys(screens.SCREENS);
  for (const name of names) {
    if (!screens.SCREENS[name]) throw new Error(`unknown screen: ${name}`);
  }

  fs.mkdirSync(opts.out, { recursive: true });

  const office = await ensureOffice(opts.baseUrl, opts.start);
  if (office.started) process.stdout.write('started the office for this run\n');

  // The credential is checked before the browser starts. A credential the
  // office rejects fails every screen for a reason that has nothing to do
  // with the console, and the sweep would report a regression that is not
  // one.
  const credential = await ui.checkOwnerCredential(opts.baseUrl);
  if (!credential.accepted) {
    await office.stop();
    process.stderr.write(
      (credential.status
        ? wrongCredentialMessage(opts.baseUrl, credential.status)
        : noAnswerMessage(opts.baseUrl)) + '\n'
    );
    process.exit(2);
  }

  // The MCP server evaluates code in a sandbox with no filesystem access, so
  // the credential for its browser is written to a file it is handed by path.
  // The file carries a console session, not the owner credential, and lives in
  // the gitignored .playwright-mcp/ directory.
  const session = await ui.mintConsoleSession(opts.baseUrl);
  ui.writeMcpScript(MCP_SCRIPT, { baseUrl: opts.baseUrl, session });
  if (!session) {
    process.stdout.write('no console session minted — the MCP script will not be authenticated\n');
  }

  let browser;
  const results = [];
  try {
    browser = await ui.launchBrowser();
    const passes = [
      { name: 'desktop', viewport: ui.DEFAULT_VIEWPORT },
      ...(opts.mobile ? [{ name: 'mobile', viewport: ui.MOBILE_VIEWPORT }] : []),
    ];

    for (const pass of passes) {
      // One browser, one context per viewport, one page for every screen.
      const { page, consoleErrors } = await ui.openConsole(browser, {
        baseUrl: opts.baseUrl,
        viewport: pass.viewport,
      });
      try {
        for (const name of names) {
          const before = consoleErrors.length;
          const { probe, failures } = await readScreen(page, name);
          const errors = consoleErrors.slice(before);
          const shots = await captureScreen(page, name, pass.name, opts.out);
          results.push({
            pass: pass.name,
            screen: name,
            ok: failures.length === 0 && errors.length === 0,
            failures,
            consoleErrors: errors,
            probe,
            screenshots: shots,
          });
          const status = results[results.length - 1].ok ? 'PASS' : 'FAIL';
          process.stdout.write(`  ${status}  ${pass.name}/${name}\n`);
          for (const f of failures) process.stdout.write(`          DOM:  ${f}\n`);
          for (const e of errors) process.stdout.write(`          JS:   ${e}\n`);
        }
      } finally {
        await page.context().close().catch(() => {});
      }
    }
  } finally {
    if (browser) await browser.close().catch(() => {});
    await office.stop();
  }

  const failed = results.filter((r) => !r.ok);
  fs.writeFileSync(
    path.join(opts.out, 'report.json'),
    JSON.stringify({ baseUrl: opts.baseUrl, results }, null, 2)
  );
  process.stdout.write(
    `\n${results.length - failed.length} passed, ${failed.length} failed — screenshots in ${opts.out}\n`
  );
  process.exit(failed.length ? 1 : 0);
})().catch((e) => {
  process.stderr.write(`ui_verify failed: ${e && e.message ? e.message : e}\n`);
  process.exit(2);
});

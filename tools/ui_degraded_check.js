'use strict';
/**
 * ui_degraded_check.js — the proof that the command centre survives a broken renderer.
 *
 * The command centre draws the office in a WebGL canvas, and three.js is
 * loaded from a public CDN. If WebGL is unavailable — a machine without a
 * GPU, a container without the right libraries, a headless browser with the
 * context blocked — the whole console used to go down with the renderer: the
 * panels, the roster and the HUD were built by the same module that created
 * the renderer, so one failed context took every panel with it.
 *
 * The fix is a degraded console: the renderer construction is wrapped, and
 * when it fails the office falls back to a DOM-only scene. This file proves
 * that promise in a real browser. It blocks the WebGL context before the
 * page loads, opens the office, and asserts that:
 *
 *   - the command centre is still mounted;
 *   - all five panels still have content (degraded, not empty);
 *   - the console says which renderer it has, and says "dom";
 *   - no frame was drawn, because nothing could draw one;
 *   - and nothing was logged as an error — the degraded path warns, it never
 *     errors.
 *
 * It does not start or stop the office: the office at http://127.0.0.1:9012
 * must already be running, and this script says so plainly when it is not.
 *
 * How to run it:
 *
 *   node tools/ui_degraded_check.js
 *
 * It exits non-zero when any assertion fails, so it can be used as a check.
 */

const http = require('http');
const { launchBrowser, openConsole } = require('./ui_browser.js');

const BASE_URL = (process.env.OFFICE_BASE_URL || 'http://127.0.0.1:9012').replace(/\/+$/, '');

/** The five panels the command centre fills. */
const PANELS = [
  ['operations', '#jvPanelOps-body'],
  ['pipeline', '#jvPanelPipeline-body'],
  ['network', '#jvPanelNetwork-body'],
  ['infrastructure', '#jvPanelInfra-body'],
  ['log', '#jvPanelLog-body'],
];

/** The results of the run, in the order they were checked. */
const results = [];

/** Record one assertion and print its line. */
function assert(label, ok, detail) {
  results.push({ label, ok: !!ok, detail: detail || '' });
  const line = `${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? ` — ${detail}` : ''}`;
  console.log(line);
  return !!ok;
}

/**
 * Is the office answering?
 *
 * A plain GET of the console's own root. The office is a running service and
 * this script neither starts nor stops it.
 */
function probeOffice(baseUrl) {
  return new Promise((resolve) => {
    const req = http.get(`${baseUrl}/`, { timeout: 5000 }, (res) => {
      res.resume();
      resolve({ reachable: res.statusCode < 500, status: res.statusCode });
    });
    req.on('error', (e) => resolve({ reachable: false, status: 0, error: e.code || e.message }));
    req.on('timeout', () => { req.destroy(); resolve({ reachable: false, status: 0, error: 'timeout' }); });
  });
}

async function main() {
  // Everything the page logs as an error, collected apart so the summary can
  // say which kind it was.
  const errors = [];
  let browser = null;
  try {
    const probe = await probeOffice(BASE_URL);
    if (!probe.reachable) {
      assert('the office is reachable', false,
        `${BASE_URL} did not answer (${probe.error || `HTTP ${probe.status}`}). Start the office first — this script does not start it.`);
      return 1;
    }
    assert('the office is reachable', true, `${BASE_URL} answered HTTP ${probe.status}`);

    browser = await launchBrowser();
    const { page } = await openConsole(browser, {
      baseUrl: BASE_URL,
      onPage: async (p) => {
        // Block the WebGL context before the page navigates: three.js cannot
        // create a renderer, so the console has to take its degraded path.
        // Every other context type still works, so the page is otherwise
        // ordinary.
        await p.addInitScript(() => {
          const original = HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext = function (type) {
            const t = String(type == null ? '' : type).toLowerCase();
            if (t === 'webgl' || t === 'webgl2' || t === 'experimental-webgl') return null;
            return original.apply(this, arguments);
          };
        });
        p.on('console', (msg) => {
          if (msg.type() !== 'error') return;
          const loc = typeof msg.location === 'function' ? (msg.location() || {}) : {};
          errors.push({ kind: 'console', text: String(msg.text() || '').slice(0, 300), url: loc.url || '' });
        });
        p.on('pageerror', (err) => {
          errors.push({ kind: 'page', text: String(err || '').slice(0, 300), url: '' });
        });
      },
    });

    // The console publishes its status surface only once its module has run.
    const published = await page
      .waitForFunction(() => typeof window.officeStatus === 'function', { timeout: 20000 })
      .then(() => true)
      .catch(() => false);
    assert('the console published its status surface', published,
      published ? 'window.officeStatus() is a function' : 'window.officeStatus never appeared');
    if (!published) return 1;

    // Open the office view.
    await page.evaluate(() => {
      const btn = document.querySelector('.vnav-btn[data-view="office"]');
      if (btn) btn.click();
    }).catch(() => {});
    await page.waitForFunction((panels) => {
      const scope = document.querySelector('.jv-scope');
      if (!scope) return false;
      return panels.every((sel) => {
        const el = document.querySelector(sel);
        return !!el && el.children.length > 0;
      });
    }, PANELS.map((p) => p[1]), { timeout: 20000 }).catch(() => {});

    // The command centre is mounted.
    const mounted = await page.evaluate(() => !!document.querySelector('.jv-scope')).catch(() => false);
    assert('the command centre is mounted without a WebGL context', mounted, '.jv-scope is present');

    // Every panel still has content: degraded, not empty.
    const panelState = await page.evaluate((panels) => panels.map((sel) => {
      const el = document.querySelector(sel);
      return { sel, children: el ? el.children.length : -1 };
    }), PANELS.map((p) => p[1])).catch(() => []);
    for (const panel of PANELS) {
      const row = (panelState || []).find((p) => p.sel === panel[1]);
      const kids = row ? row.children : -1;
      assert(`the ${panel[0]} panel still has content`, kids >= 1, `${panel[1]} holds ${kids} child element(s)`);
    }

    // What the console says about its own scene. The console settles on its
    // renderer once it has tried the 3D layer, so the check waits for that
    // moment instead of guessing how long it takes.
    await page.waitForFunction(() => {
      try {
        const s = window.officeStatus();
        return !!(s && s.scene && s.scene.renderer && s.scene.renderer !== 'pending');
      } catch (e) {
        return false;
      }
    }, { timeout: 20000 }).catch(() => {});

    const status = await page.evaluate(() => {
      try { return window.officeStatus(); } catch (e) { return null; }
    }).catch(() => null);
    const scene = (status && status.scene) || {};

    assert('the console reports the DOM renderer', scene.renderer === 'dom',
      `scene.renderer is ${JSON.stringify(scene.renderer)}`);
    assert('no frame was drawn', scene.frames === 0,
      `scene.frames is ${JSON.stringify(scene.frames)}`);

    // The degraded path warns; it must never error. A missing favicon is the
    // browser's own noise, not the console's, so it does not count.
    const real = errors.filter((e) => {
      if (e.kind === 'page') return true;
      if (/favicon\.ico(\?|$)/.test(e.url)) return false;
      return true;
    });
    assert('nothing was logged as an error', real.length === 0,
      real.length ? real.map((e) => `${e.kind}: ${e.text}`).join(' | ') : 'no console error, no page error');

    return results.every((r) => r.ok) ? 0 : 1;
  } catch (e) {
    assert('the degraded console could be opened', false, String(e && e.message ? e.message : e));
    return 1;
  } finally {
    if (browser) {
      try { await browser.close(); } catch (e) { /* the browser is gone either way */ }
    }
    const failed = results.filter((r) => !r.ok);
    console.log(`\n${results.length - failed.length}/${results.length} assertions passed` +
      (failed.length ? `, ${failed.length} failed` : ''));
  }
}

main().then((code) => {
  process.exitCode = code;
}).catch((e) => {
  console.log(`FAIL  the degraded check itself failed — ${e && e.message ? e.message : e}`);
  process.exitCode = 1;
});

'use strict';
/**
 * static_files_test.js — the console serves its own assets and nothing else.
 *
 * The defect this guards: the static handler joined the request path onto the
 * public directory and asked whether the result started with that directory.
 * That test is wrong in three ways at once — a path that does not decode
 * crashed the handler, a sibling directory whose name begins with the public
 * directory's name ("public-secret" next to "public") passed the prefix test,
 * and every file in the tree was served, dotfiles and source maps included.
 *
 * What is checked here:
 *   1. the console's own assets still resolve — the page, its script, an
 *      image below a directory, the web manifest
 *   2. dotfiles, source maps and unknown extensions are refused
 *   3. a '../' escape and its percent-encoded twin are refused
 *   4. a sibling directory whose name starts with the root's name is refused
 *   5. a symlink that points out of the public root is refused
 *   6. a file that is not there is refused
 *
 * The scratch tree lives under /tmp and is removed at the end. Nothing here
 * touches the office's own public/ directory or the running office.
 */
const fs = require('fs');
const path = require('path');

const { resolveStaticFile } = require('../static-files');

const SCRATCH = fs.mkdtempSync(path.join('/tmp', 'static-files-test-'));
// The sibling directory whose name starts with the scratch root's name: the
// case a string prefix test would let through.
const SIBLING = `${SCRATCH}-secret`;
const SIBLING_NAME = path.basename(SIBLING);
const OUTSIDE = path.join(SCRATCH, '..', `outside-${path.basename(SCRATCH)}.js`);

let pass = 0;
let fail = 0;
function check(label, cond, detail) {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}${detail ? ' :: ' + detail : ''}`); }
}

/** The scratch public root, with the console's own files in it. */
fs.mkdirSync(path.join(SCRATCH, 'assets'), { recursive: true });
fs.writeFileSync(path.join(SCRATCH, 'index.html'), '<!doctype html><title>scratch</title>');
fs.writeFileSync(path.join(SCRATCH, 'app.js'), '// scratch console script');
fs.writeFileSync(path.join(SCRATCH, 'app.js.map'), '{"version":3}');
fs.writeFileSync(path.join(SCRATCH, 'manifest.webmanifest'), '{"name":"scratch"}');
fs.writeFileSync(path.join(SCRATCH, '.env'), 'SECRET=scratch\n');
fs.writeFileSync(path.join(SCRATCH, 'assets', 'pic.png'), 'not really a png');
// A file outside the public root, and a symlink inside it that points there.
fs.writeFileSync(OUTSIDE, '// outside the public root');
fs.symlinkSync(OUTSIDE, path.join(SCRATCH, 'escape.js'));
// The sibling directory next to the public root.
fs.mkdirSync(SIBLING, { recursive: true });
fs.writeFileSync(path.join(SIBLING, 'secret.txt'), 'not the console');

console.log('--- the console\'s own assets resolve ---');
{
  check('"/" resolves to the console page',
    resolveStaticFile(SCRATCH, '/') === path.join(SCRATCH, 'index.html'),
    String(resolveStaticFile(SCRATCH, '/')));

  check('"/app.js" resolves to the console script',
    resolveStaticFile(SCRATCH, '/app.js') === path.join(SCRATCH, 'app.js'),
    String(resolveStaticFile(SCRATCH, '/app.js')));

  check('"/assets/pic.png" resolves to the image',
    resolveStaticFile(SCRATCH, '/assets/pic.png') === path.join(SCRATCH, 'assets', 'pic.png'),
    String(resolveStaticFile(SCRATCH, '/assets/pic.png')));

  check('"/manifest.webmanifest" resolves to the manifest',
    resolveStaticFile(SCRATCH, '/manifest.webmanifest') === path.join(SCRATCH, 'manifest.webmanifest'),
    String(resolveStaticFile(SCRATCH, '/manifest.webmanifest')));
}

console.log('--- a file that is not a console asset is refused ---');
{
  check('a dotfile is refused',
    resolveStaticFile(SCRATCH, '/.env') === null,
    String(resolveStaticFile(SCRATCH, '/.env')));

  check('a source map is refused',
    resolveStaticFile(SCRATCH, '/app.js.map') === null,
    String(resolveStaticFile(SCRATCH, '/app.js.map')));

  check('a file that is not there is refused',
    resolveStaticFile(SCRATCH, '/missing.html') === null,
    String(resolveStaticFile(SCRATCH, '/missing.html')));
}

console.log('--- a path that leaves the public root is refused ---');
{
  const escape = `/../${SIBLING_NAME}/secret.txt`;
  check('a "../" escape is refused',
    resolveStaticFile(SCRATCH, escape) === null,
    String(resolveStaticFile(SCRATCH, escape)));

  const encoded = `/%2e%2e%2f${SIBLING_NAME}%2fsecret.txt`;
  check('the percent-encoded twin of that escape is refused',
    resolveStaticFile(SCRATCH, encoded) === null,
    String(resolveStaticFile(SCRATCH, encoded)));

  check('a deep "../" escape is refused',
    resolveStaticFile(SCRATCH, '/../../etc/passwd') === null,
    String(resolveStaticFile(SCRATCH, '/../../etc/passwd')));

  check('a path that does not decode is refused',
    resolveStaticFile(SCRATCH, '/%E0%A4%A') === null,
    String(resolveStaticFile(SCRATCH, '/%E0%A4%A')));
}

console.log('--- a symlink out of the public root is refused ---');
{
  check('a symlink pointing outside the public root is refused',
    resolveStaticFile(SCRATCH, '/escape.js') === null,
    String(resolveStaticFile(SCRATCH, '/escape.js')));
}

fs.rmSync(SCRATCH, { recursive: true, force: true });
fs.rmSync(SIBLING, { recursive: true, force: true });
fs.rmSync(OUTSIDE, { force: true });

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);

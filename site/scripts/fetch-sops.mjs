#!/usr/bin/env node
// Local-dev equivalent of the CI checkout of AISDLC/AI-SDLC-SOPs at the pin
// (Addendum 2, A2.2). Writes into .sops-src/ (gitignored; never committed).
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE_ROOT = fileURLToPath(new URL('..', import.meta.url));
const REPO_ROOT = path.resolve(SITE_ROOT, '..');
const DEST = path.join(REPO_ROOT, '.sops-src');
const PIN = '36923892b4e6f514489d849a7fc0915fbfbfbc1f';
const REMOTE = 'https://github.com/AISDLC/AI-SDLC-SOPs.git';

function run(cmd, args, opts = {}) {
  execFileSync(cmd, args, { stdio: 'inherit', ...opts });
}

function currentHead() {
  try {
    return execFileSync('git', ['-C', DEST, 'rev-parse', 'HEAD'], {
      encoding: 'utf8',
    }).trim();
  } catch {
    return null;
  }
}

if (existsSync(DEST) && currentHead() === PIN) {
  const count = execFileSync(
    'bash',
    ['-lc', `ls "${DEST}/sops"/SOP-*.md 2>/dev/null | wc -l`],
    { encoding: 'utf8' },
  ).trim();
  console.log(`fetch-sops: already at ${PIN.slice(0, 7)} (${count} SOP-*.md)`);
  process.exit(0);
}

if (existsSync(DEST)) {
  console.log(`fetch-sops: replacing .sops-src (was ${currentHead()?.slice(0, 7) ?? 'unknown'})`);
  rmSync(DEST, { recursive: true, force: true });
}

mkdirSync(path.dirname(DEST), { recursive: true });
run('git', ['clone', '--filter=blob:none', '--no-checkout', REMOTE, DEST]);
run('git', ['-C', DEST, 'fetch', '--depth', '1', 'origin', PIN]);
run('git', ['-C', DEST, 'checkout', PIN]);

// Sparse-ish: we only need sops/ and LICENSE. Leave the rest on disk —
// the pin is small; the renderer reads only sops/ and LICENSE (A2.2).
const head = currentHead();
if (head !== PIN) {
  console.error(`fetch-sops: HEAD ${head} != pin ${PIN}`);
  process.exit(1);
}
const sopCount = execFileSync(
  'bash',
  ['-lc', `ls "${DEST}/sops"/SOP-*.md 2>/dev/null | wc -l`],
  { encoding: 'utf8' },
).trim();
if (!existsSync(path.join(DEST, 'LICENSE'))) {
  console.error('fetch-sops: LICENSE missing at pin — STOP per A2.2');
  process.exit(1);
}
// Record pin for humans peeking at the checkout.
writeFileSync(path.join(DEST, '.pin'), `${PIN}\n`);
console.log(`fetch-sops: checked out ${PIN.slice(0, 7)} — ${sopCount} SOP-*.md + LICENSE`);
// Touch so mtime-based tools notice.
readFileSync(path.join(DEST, 'LICENSE'), 'utf8').slice(0, 1);
